"use client";

import { useRef, useState } from "react";
import { setAvatar } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

const SIZE = 256; // px; webp at this size is ~10-20 KB, small enough to live in the user row

/** Crops the picked photo to a centred square and shrinks it in the browser. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  canvas.getContext("2d")!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  bitmap.close();
  const webp = canvas.toDataURL("image/webp", 0.8);
  // Safari can't encode webp and silently returns a (much bigger) png
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
}

/** Profile picture with "choose photo" / "remove"; saves right away, no extra submit button. */
export function AvatarPicker({ name, image }: { name: string; image: string | null }) {
  const [preview, setPreview] = useState(image);
  const [error, setError] = useState<string | null>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const submit = (value: string) => {
    hidden.current!.value = value;
    setPreview(value || null);
    hidden.current!.form!.requestSubmit();
  };

  return (
    <ActionForm action={setAvatar} resetOnSuccess={false} className="flex flex-wrap items-center gap-4">
      <Avatar name={name} image={preview} className="size-20 text-2xl" />
      <input ref={hidden} type="hidden" name="image" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => file.current!.click()}>Foto wählen</Button>
        {preview && <Button type="button" variant="ghost" onClick={() => submit("")}>Entfernen</Button>}
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const picked = e.target.files?.[0];
            e.target.value = "";
            if (!picked) return;
            setError(null);
            try {
              submit(await shrink(picked));
            } catch {
              setError("Dieses Bild lässt sich nicht öffnen. Versuch es mit einem JPG oder PNG.");
            }
          }}
        />
      </div>
      {error && <p role="alert" className="w-full text-sm text-destructive">{error}</p>}
    </ActionForm>
  );
}
