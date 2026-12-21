"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { Input } from "@/components/ui/input";
import {
  formatFrenchDate,
  formatFrenchDateTime,
  frenchDatePickerMonth,
  maskFrenchDate,
  maskFrenchDateTime,
  parseFrenchDate,
  parseFrenchDateTime,
} from "@/lib/french-date";
import { cn } from "@/lib/utils";

type FrenchDateInputProps = {
  id: string;
  value: string;
  onChange: (iso: string) => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function monthFromIso(iso: string): { year: number; monthIndex: number } {
  const match = iso.slice(0, 10).match(/^(\d{4})-(\d{2})/);
  if (match) {
    return { year: Number(match[1]), monthIndex: Number(match[2]) - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), monthIndex: now.getMonth() };
}

function FrenchCalendarPopover({
  anchor,
  selectedIso,
  labelledBy,
  onSelect,
  onClear,
  onClose,
}: {
  anchor: HTMLElement;
  selectedIso: string;
  labelledBy: string;
  onSelect: (iso: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const initial = monthFromIso(selectedIso);
  const [year, setYear] = useState(initial.year);
  const [monthIndex, setMonthIndex] = useState(initial.monthIndex);
  const panelRef = useRef<HTMLDivElement>(null);
  const month = frenchDatePickerMonth(year, monthIndex);
  const today = todayIso();
  const rect = anchor.getBoundingClientRect();
  const top = Math.min(rect.bottom + 6, window.innerHeight - 320);
  const left = Math.min(rect.left, window.innerWidth - 280);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || anchor.contains(target)) return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [anchor, onClose]);

  const shiftMonth = (delta: number) => {
    const next = new Date(year, monthIndex + delta, 1);
    setYear(next.getFullYear());
    setMonthIndex(next.getMonth());
  };

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={labelledBy}
      className="fixed z-[100001] w-[17.5rem] rounded-xl border border-border bg-noir-secondary p-3 shadow-2xl"
      style={{ top: Math.max(8, top), left: Math.max(8, left) }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <p id={labelledBy} className="text-sm font-medium text-cream">
          {month.label}
        </p>
        <div className="flex gap-1">
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-lg text-cream hover:bg-noir-tertiary"
            aria-label="Mois précédent"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className="inline-flex size-8 items-center justify-center rounded-lg text-cream hover:bg-noir-tertiary"
            aria-label="Mois suivant"
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center text-xs text-muted-text">
        {month.weekdays.map((letter, index) => (
          <span key={`${letter}-${index}`} className="py-1">
            {letter}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {month.days.map((cell) => {
          const selected = cell.iso === selectedIso.slice(0, 10);
          const isToday = cell.iso === today;
          return (
            <button
              key={cell.iso}
              type="button"
              className={cn(
                "h-8 rounded-md text-sm",
                cell.inMonth ? "text-cream" : "text-muted-text/50",
                selected && "bg-or text-white",
                !selected && isToday && "border border-or/50",
                !selected && "hover:bg-noir-tertiary",
              )}
              onClick={() => onSelect(cell.iso)}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between">
        <button
          type="button"
          className="text-sm text-or hover:underline"
          onClick={onClear}
        >
          Effacer
        </button>
        <button
          type="button"
          className="text-sm text-or hover:underline"
          onClick={() => onSelect(today)}
        >
          Aujourd’hui
        </button>
      </div>
    </div>,
    document.body,
  );
}

function PickerShell({
  children,
  open,
  disabled,
  selectedIso,
  onSelect,
  onClear,
  onOpenChange,
}: {
  children: ReactNode;
  open: boolean;
  disabled?: boolean;
  selectedIso: string;
  onSelect: (iso: string) => void;
  onClear: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  return (
    <div ref={rootRef} className="relative">
      {children}
      <button
        type="button"
        disabled={disabled}
        aria-label="Ouvrir le calendrier"
        aria-expanded={open}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-text disabled:cursor-not-allowed"
        onClick={() => onOpenChange(!open)}
      >
        <Calendar className="size-4" aria-hidden />
      </button>
      {open && rootRef.current ? (
        <FrenchCalendarPopover
          anchor={rootRef.current}
          selectedIso={selectedIso}
          labelledBy={labelId}
          onSelect={onSelect}
          onClear={onClear}
          onClose={() => onOpenChange(false)}
        />
      ) : null}
    </div>
  );
}

export function FrenchDateInput({
  id,
  value,
  onChange,
  required,
  disabled,
  className,
}: FrenchDateInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const display = draft ?? formatFrenchDate(value);

  return (
    <PickerShell
      open={open}
      disabled={disabled}
      selectedIso={value}
      onOpenChange={setOpen}
      onClear={() => {
        setDraft(null);
        onChange("");
        setOpen(false);
      }}
      onSelect={(iso) => {
        setDraft(null);
        onChange(iso);
        setOpen(false);
      }}
    >
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="jj/mm/aaaa"
        required={required}
        disabled={disabled}
        className={cn("pr-10", className)}
        value={display}
        onChange={(event) => {
          const next = maskFrenchDate(event.target.value);
          setDraft(next);
          if (!next) {
            onChange("");
            return;
          }
          const parsed = parseFrenchDate(next);
          if (parsed) onChange(parsed);
        }}
        onBlur={() => {
          if (draft == null) return;
          if (!draft) {
            onChange("");
            setDraft(null);
            return;
          }
          const parsed = parseFrenchDate(draft);
          if (parsed) onChange(parsed);
          setDraft(null);
        }}
      />
    </PickerShell>
  );
}

export function FrenchDateTimeInput({
  id,
  value,
  onChange,
  required,
  disabled,
  className,
}: FrenchDateInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const display = draft ?? formatFrenchDateTime(value);
  const time = value.match(/T(\d{2}:\d{2})/)?.[1] ?? "00:00";

  return (
    <PickerShell
      open={open}
      disabled={disabled}
      selectedIso={value}
      onOpenChange={setOpen}
      onClear={() => {
        setDraft(null);
        onChange("");
        setOpen(false);
      }}
      onSelect={(iso) => {
        setDraft(null);
        onChange(`${iso}T${time}`);
        setOpen(false);
      }}
    >
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="jj/mm/aaaa hh:mm"
        required={required}
        disabled={disabled}
        className={cn("pr-10", className)}
        value={display}
        onChange={(event) => {
          const next = maskFrenchDateTime(event.target.value);
          setDraft(next);
          if (!next) {
            onChange("");
            return;
          }
          const parsed = parseFrenchDateTime(next);
          if (parsed) onChange(parsed);
        }}
        onBlur={() => {
          if (draft == null) return;
          if (!draft) {
            onChange("");
            setDraft(null);
            return;
          }
          const parsed = parseFrenchDateTime(draft);
          if (parsed) onChange(parsed);
          setDraft(null);
        }}
      />
    </PickerShell>
  );
}
