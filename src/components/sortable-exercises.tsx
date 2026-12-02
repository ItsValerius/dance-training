"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X } from "lucide-react";
import Link from "next/link";
import { startTransition, useId, useOptimistic } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type SortableExercise = { id: string; slug: string; title: string; categories: { id: string; name: string }[] };

/**
 * A plan's exercises, reordered by dragging the grip (mouse, touch, or Space + arrow keys).
 * The new order shows at once and the server's refresh confirms it; a failed save shows the error page.
 */
export function SortableExercises({
  items,
  reorder,
  remove,
}: {
  items: SortableExercise[];
  reorder: (ids: string[]) => Promise<void>;
  remove: (exerciseId: string) => Promise<void>;
}) {
  const [shown, setShown] = useOptimistic(items);
  const id = useId(); // dnd-kit's own counter ids differ between server and client render
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const title = (itemId: unknown) => shown.find((e) => e.id === itemId)?.title ?? "Übung";
  const place = (itemId: unknown) => `Platz ${shown.findIndex((e) => e.id === itemId) + 1} von ${shown.length}`;

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const next = arrayMove(shown, shown.findIndex((e) => e.id === active.id), shown.findIndex((e) => e.id === over.id));
    startTransition(async () => {
      setShown(next);
      await reorder(next.map((e) => e.id));
    });
  };

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: { draggable: "Leertaste zum Aufnehmen, Pfeiltasten zum Verschieben, Leertaste zum Ablegen, Escape zum Abbrechen." },
        announcements: {
          onDragStart: ({ active }) => `${title(active.id)} aufgenommen, ${place(active.id)}.`,
          onDragOver: ({ active, over }) => (over ? `${title(active.id)} auf ${place(over.id)}.` : undefined),
          onDragEnd: ({ active, over }) => (over ? `${title(active.id)} abgelegt auf ${place(over.id)}.` : `${title(active.id)} abgelegt.`),
          onDragCancel: ({ active }) => `Verschieben abgebrochen, ${title(active.id)} bleibt an seinem Platz.`,
        },
      }}
    >
      <SortableContext items={shown} strategy={verticalListSortingStrategy}>
        <ul className="surface divide-y overflow-hidden">
          {shown.map((e) => (
            <Row key={e.id} exercise={e} remove={remove} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function Row({ exercise: e, remove }: { exercise: SortableExercise; remove: (exerciseId: string) => Promise<void> }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: e.id });
  return (
    <li
      ref={setNodeRef}
      // vertical only: the list never reorders sideways
      style={{ transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }}
      className={cn("relative flex min-h-14 items-center gap-x-3 bg-card py-1.5 pr-2 pl-1", isDragging && "z-10 shadow-lg")}
    >
      <Button
        ref={setActivatorNodeRef}
        type="button"
        variant="ghost"
        size="icon"
        className="cursor-grab touch-none active:cursor-grabbing"
        aria-label={`${e.title} verschieben`}
        {...attributes}
        {...listeners}
      >
        <GripVertical aria-hidden />
      </Button>
      {/* only title and badges wrap, so grip and remove stay on the row's line on phones */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <Link href={`/trainer/uebungen/${e.slug}`} className="-my-2.5 inline-block min-w-11 py-2.5 font-semibold break-words underline-offset-4 hover:underline">
          {e.title}
        </Link>
        {e.categories.map((c) => (
          <Badge key={c.id} variant="secondary">{c.name}</Badge>
        ))}
      </div>
      <form action={remove.bind(null, e.id)}>
        <Button type="submit" variant="ghost" size="icon" aria-label={`${e.title} aus dem Plan entfernen`}>
          <X aria-hidden />
        </Button>
      </form>
    </li>
  );
}
