"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Pencil, Plus, X } from "lucide-react";

import type { CatalogSessionDate } from "@/lib/catalog-session-dates";
import { cn } from "@/lib/utils";

/** Grand écran avec souris : la liste s'ouvre au survol. En dessous, au toucher. */
const DESKTOP_HOVER = "(min-width: 1280px) and (hover: hover) and (pointer: fine)";

function isDesktopHover() {
  return window.matchMedia(DESKTOP_HOVER).matches;
}

export type SessionListAdmin = {
  onCreate: () => void;
  onEdit: (sessionId: string) => void;
  onDelete: (sessionId: string, label: string) => void;
};

type FormationCardSessionsBannerProps = {
  dates: CatalogSessionDate[];
  admin?: SessionListAdmin;
  className?: string;
};

/** Bandeau en bas de carte. Pas un lien vers la fiche. */
export function FormationCardSessionsBanner({
  dates,
  admin,
  className,
}: FormationCardSessionsBannerProps) {
  const openDates = dates.filter((date) => date.open);
  const visible = admin ? dates : openDates;
  const hasOpen = openDates.length > 0;
  const canOpen = hasOpen || Boolean(admin);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const label = hasOpen ? "Voir les prochaines sessions" : "Aucune session ouverte";

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("group/sessions relative mt-auto shrink-0", className)}>
      {canOpen ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={(event) => {
            if (isDesktopHover() && event.detail !== 0) return;
            setOpen((current) => !current);
          }}
          className="w-full bg-convert px-4 py-2.5 text-center text-sm font-semibold text-white touch-manipulation"
        >
          {label}
        </button>
      ) : (
        <p className="bg-convert px-4 py-2.5 text-center text-sm font-semibold text-white">
          {label}
        </p>
      )}
      {canOpen ? (
      <div
        id={listId}
        className={cn(
          "pointer-events-none absolute inset-x-3 bottom-[calc(100%-0.25rem)] z-20",
          "rounded-xl border border-white/10 bg-noir px-4 py-3",
          "opacity-0 transition-opacity duration-150",
          "[@media(min-width:1280px)_and_(hover:hover)_and_(pointer:fine)]:group-hover/sessions:pointer-events-auto",
          "[@media(min-width:1280px)_and_(hover:hover)_and_(pointer:fine)]:group-hover/sessions:opacity-100",
          open && "pointer-events-auto opacity-100",
        )}
      >
        {visible.length === 0 ? (
          <p className="text-left text-sm text-muted-text">
            {admin ? "Aucune session." : "Aucune session ouverte."}
          </p>
        ) : (
          <ul className="max-h-52 space-y-2 overflow-y-auto">
            {visible.map((date) => (
              <li
                key={date.id}
                className="flex items-start justify-between gap-2 text-left text-sm leading-snug text-cream"
              >
                <span className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-convert" aria-hidden />
                  <span>
                    {date.label}
                    {admin && !date.open ? (
                      <span className="text-muted-text"> · fermée</span>
                    ) : null}
                  </span>
                </span>
                {admin ? (
                  <span className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      aria-label={`Modifier la session du ${date.label}`}
                      onClick={() => admin.onEdit(date.id)}
                      className="inline-flex size-7 items-center justify-center rounded-full border border-orange-600/40 bg-orange-500 text-white hover:bg-orange-400"
                    >
                      <Pencil className="size-3.5" aria-hidden strokeWidth={2.2} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Supprimer la session du ${date.label}`}
                      onClick={() => admin.onDelete(date.id, date.label)}
                      className="inline-flex size-7 items-center justify-center rounded-full border border-red-600/50 bg-red-500 text-white hover:bg-red-600"
                    >
                      <X className="size-3.5" aria-hidden strokeWidth={2.2} />
                    </button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {admin ? (
          <button
            type="button"
            onClick={admin.onCreate}
            className="mt-3 inline-flex items-center gap-1.5 text-left text-sm font-medium text-convert hover:text-convert-light"
          >
            <Plus className="size-3.5" aria-hidden strokeWidth={2.2} />
            Ajouter une session
          </button>
        ) : null}
      </div>
      ) : null}
    </div>
  );
}
