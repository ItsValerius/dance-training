// Click-through of the account menu and profile page in a real browser.
// Needs: `pnpm seed` (local.db), `pnpm dev` on :3000, once `npx playwright install chromium-headless-shell`.
// Run: pnpm e2e. Changes Ella's name, password and theme and puts them back.
import { chromium } from "playwright";
import assert from "node:assert/strict";

const BASE = "http://localhost:3000"; // the only origin the local login accepts (BETTER_AUTH_URL)
const browser = await chromium.launch();
const errors = [];

function watch(page, label) {
  page.on("pageerror", (e) => errors.push(`${label}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${label} console: ${m.text().slice(0, 200)}`));
}

async function login(page, email) {
  await page.goto(BASE + "/anmelden");
  await page.getByLabel("E-Mail").fill(email);
  await page.getByLabel("Passwort", { exact: true }).fill("password123");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/anmelden"));
}

try {
  // desktop
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(page, "desktop");
  await login(page, "ella@example.com");

  // the menu must close on navigation, or its overlay blocks the page
  await page.getByRole("button", { name: "Konto von Ella" }).click();
  await page.getByRole("menuitem", { name: "Profil" }).click();
  await page.waitForURL("**/profil");
  await page.getByRole("menu").waitFor({ state: "hidden" });
  console.log("ok  menu → Profil, menu closed");

  const name = page.getByRole("textbox", { name: "Name" });
  await name.fill("Ella Test");
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.getByText("Gespeichert.").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Speichern", "focus not back on the button after saving");
  await page.getByRole("button", { name: "Konto von Ella Test" }).waitFor();
  await name.pressSequentially("x");
  await page.getByText("Gespeichert.").waitFor({ state: "hidden" });
  await name.fill("Ella");
  await page.getByRole("button", { name: "Speichern" }).click();
  await page.getByRole("button", { name: "Konto von Ella" }).waitFor();
  console.log("ok  name saved, nav updated, note hides on edit");

  const changePassword = async (current, next) => {
    await page.getByLabel("Aktuelles Passwort").fill(current);
    await page.getByLabel("Neues Passwort").fill(next);
    await page.getByLabel("Noch einmal").fill(next);
    await page.getByRole("button", { name: "Passwort ändern" }).click();
  };
  await changePassword("falsch123", "newpass123");
  await page.getByText("Das aktuelle Passwort stimmt nicht.").waitFor();
  const current = page.getByLabel("Aktuelles Passwort");
  assert.equal(await current.getAttribute("aria-invalid"), "true", "wrong field not marked");
  // the message sits under its field (before the next label), not under the button
  assert.ok(await current.evaluate((el) => { const alert = document.querySelector('[role="alert"]'); return !!alert && (el.compareDocumentPosition(alert) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(alert.compareDocumentPosition(document.getElementById("newPassword")) & Node.DOCUMENT_POSITION_FOLLOWING); }), "error not under its field");
  assert.ok((await current.getAttribute("aria-describedby"))?.length, "error not linked to field");
  assert.ok(await current.evaluate((el) => el === document.activeElement), "wrong field not focused");
  await current.pressSequentially("x");
  await page.getByText("Das aktuelle Passwort stimmt nicht.").waitFor({ state: "hidden" });
  assert.equal(await current.getAttribute("aria-invalid"), null, "mark not cleared on edit");
  const other = await browser.newPage();
  await login(other, "ella@example.com");
  await changePassword("password123", "newpass123");
  await page.getByText("Dein Passwort ist geändert.").waitFor();
  await page.reload();
  await page.getByRole("heading", { name: "Profil" }).waitFor(); // still logged in here
  await other.goto(BASE + "/profil");
  await other.waitForURL("**/anmelden"); // signed out there
  await other.close();
  await changePassword("newpass123", "password123");
  await page.getByText("Dein Passwort ist geändert.").waitFor();
  console.log("ok  password: wrong one marked at its field, change keeps this device, signs out the other");

  await page.getByRole("link", { name: "Vergessen?" }).click();
  await page.waitForURL("**/passwort-vergessen**");
  await page.waitForFunction(() => (document.getElementById("email"))?.value === "ella@example.com");
  await page.getByRole("link", { name: "Zurück zum Profil" }).click();
  await page.waitForURL("**/profil");
  console.log("ok  forgot link: email filled in, way back to Profil");

  await page.getByRole("button", { name: "Konto von Ella" }).click();
  await page.getByRole("menuitemradio", { name: "Dunkel" }).click();
  await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await page.getByRole("menuitemradio", { name: "Hell" }).click();
  await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
  await page.getByRole("menuitemradio", { name: "Auto" }).click();
  console.log("ok  theme icons");
  await page.getByRole("menuitem", { name: "Abmelden" }).click();
  await page.waitForURL("**/anmelden");
  console.log("ok  Abmelden");
  await page.close();

  // a playing video must stop when you leave the page (Next keeps the page alive, hidden)
  const video = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(video, "video");
  await login(video, "ella@example.com");
  await video.goto(BASE + "/");
  await video.getByRole("button", { name: /^Video „.*“ abspielen$/ }).first().click();
  await video.locator('iframe[src*="youtube-nocookie.com"]').waitFor();
  await video.getByRole("link", { name: "Frühere Pläne" }).click();
  await video.waitForURL("**/verlauf");
  await video.waitForFunction(() => !document.querySelector('iframe[src*="youtube-nocookie.com"]'));
  await video.goBack();
  await video.getByRole("button", { name: /^Video „.*“ abspielen$/ }).first().waitFor();
  console.log("ok  video stops on navigation, poster back on return");
  await video.close();

  // trainer: a plan gets its due date from the app's calendar (not the browser's date input)
  const trainer = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  watch(trainer, "trainer");
  await login(trainer, "coach@example.com");
  await trainer.waitForURL("**/trainer/plaene");
  await trainer.getByRole("button", { name: /Neuer Plan/ }).first().click();
  const dialog = trainer.getByRole("dialog");
  await dialog.getByLabel("Titel").fill("E2E Kalender");
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const dueInput = dialog.locator('input[name="dueDate"]');
  assert.equal(await dueInput.inputValue(), inDays(7), "new plan should default to today + 7");
  // keyboard: arrow keys move between days (they lost focus before), Enter picks
  await dialog.locator("[data-selected-single=true]").focus();
  await trainer.keyboard.press("ArrowRight");
  await trainer.keyboard.press("Enter");
  assert.equal(await dueInput.inputValue(), inDays(8), "arrow right + Enter should pick the next day");
  // no past due dates for a new plan (the calendar opens on the month of the default date)
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  if (new Date(inDays(8)).getMonth() !== new Date().getMonth()) await dialog.getByRole("button", { name: "Zum vorherigen Monat" }).click();
  if (yesterday.getMonth() === new Date().getMonth()) {
    const label = yesterday.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    assert.ok(await dialog.getByRole("button", { name: label }).isDisabled(), "yesterday must not be pickable");
  }
  await dialog.getByRole("button", { name: "Zum nächsten Monat" }).click(); // a date that is surely in the future
  await dialog.getByRole("grid").getByRole("button", { name: /\b15\./ }).first().click();
  const due = await dialog.locator('input[name="dueDate"]').inputValue();
  await dialog.getByRole("group", { name: "Fällig am" }).getByText(/15\. /).waitFor(); // the picked day is spelled out
  assert.match(due, /^\d{4}-\d{2}-15$/);
  await dialog.getByRole("button", { name: "Anlegen" }).click();
  await trainer.waitForURL(/\/trainer\/plaene\/[^/]+$/);
  await trainer.getByText(new Date(`${due}T12:00:00Z`).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/^\d+\. /, "15. ")).first().waitFor();
  // duplicating defaults to a week after the original's due date
  const planUrl = trainer.url();
  await trainer.goto(BASE + "/trainer/plaene");
  await trainer.getByRole("button", { name: "„E2E Kalender“ duplizieren" }).click();
  const weekLater = new Date(`${due}T12:00:00`); weekLater.setDate(weekLater.getDate() + 7);
  assert.equal(await trainer.getByRole("dialog").locator('input[name="dueDate"]').inputValue(), iso(weekLater), "copy should default to a week after the original");
  await trainer.keyboard.press("Escape");
  await trainer.goto(planUrl);
  // exercise order: drag with the mouse, then back with the keyboard; each save must survive a reload
  await trainer.getByRole("button", { name: "Übungen hinzufügen" }).click();
  for (const name of ["Pirouetten-Grundlagen", "Tägliches Dehnen"]) await trainer.getByRole("dialog").getByText(name, { exact: true }).click();
  await trainer.getByRole("button", { name: "2 Übungen hinzufügen" }).click();
  await trainer.getByRole("dialog").waitFor({ state: "hidden" });
  const titles = () => trainer.locator("main ul > li a").allTextContents();
  const saved = () => trainer.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/trainer/plaene/"));
  const before = await titles();
  assert.deepEqual(before, ["Pirouetten-Grundlagen", "Tägliches Dehnen"], "added exercises go to the end, in title order");
  const grip = await trainer.getByRole("button", { name: `${before[0]} verschieben` }).boundingBox();
  const second = await trainer.locator("main ul > li").nth(1).boundingBox();
  let save = saved();
  await trainer.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
  await trainer.mouse.down();
  await trainer.mouse.move(grip.x + 20, second.y + second.height * 0.8, { steps: 15 });
  await trainer.mouse.up();
  await save;
  await trainer.reload();
  assert.deepEqual(await titles(), [...before].reverse(), "mouse drag should save the new order");
  save = saved();
  await trainer.getByRole("button", { name: `${before[0]} verschieben` }).focus();
  for (const key of ["Space", "ArrowUp", "Space"]) {
    await trainer.keyboard.press(key);
    await trainer.waitForTimeout(150); // dnd-kit animates each keyboard step
  }
  await save;
  await trainer.reload();
  assert.deepEqual(await titles(), before, "keyboard move should restore the order");
  console.log("ok  plan exercises: mouse drag and keyboard move both saved");
  await trainer.getByRole("button", { name: "Löschen" }).click();
  await trainer.getByRole("alertdialog").getByRole("button", { name: "Löschen" }).click();
  await trainer.waitForURL("**/trainer/plaene");
  console.log(`ok  plan: defaults to +7 days, keyboard picks, no past days, created with ${due}, copy defaults to +7 from it, deleted`);

  await trainer.close();

  // phone: profile, theme and sign-out are plain rows in the menu sheet
  const phone = await browser.newPage({ viewport: { width: 390, height: 800 } });
  watch(phone, "phone");
  await login(phone, "ella@example.com");
  await phone.getByRole("button", { name: "Menü öffnen" }).click();
  await phone.getByRole("radio", { name: "Dunkel" }).click();
  await phone.waitForFunction(() => document.documentElement.classList.contains("dark"));
  await phone.getByRole("radio", { name: "Auto" }).click();
  await phone.getByRole("link", { name: /Ella\s*Profil/ }).click();
  await phone.waitForURL("**/profil");
  await phone.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, "horizontal scroll on phone");
  console.log("ok  phone: theme rows, sheet → Profil, sheet closed");

  assert.deepEqual(errors, []);
  console.log("all ok");
} finally {
  await browser.close();
}
