"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, X } from "lucide-react";
import { toast } from "sonner";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { useAdminUi } from "@/features/admin/AdminUiContext";
import { AdminAddSessionCard } from "@/features/formations/AdminAddSessionCard";
import { AdminDeleteConfirmDialog } from "@/features/formations/AdminDeleteConfirmDialog";
import { AdminSessionDialog } from "@/features/formations/AdminSessionDialog";
import { SessionCompletBadge } from "@/features/formations/SessionCompletBadge";
import {
  deleteFormationSession,
  listStaffUsersForSessionSelect,
  readSessionEditorGroup,
} from "@/features/formations/session-actions";
import { DemandeInscriptionButton } from "@/features/inscriptions/DemandeInscriptionButton";
import {
  FORMATION_TILE_CLASS,
  formationTileStyle,
} from "@/lib/formation-pastel";
import {
  formatFormationSessionLabel,
  isGeneratedSessionLabel,
} from "@/lib/inscription-status";
import type { AdminSessionGroup, SessionStaffOption } from "@/lib/admin-session-types";
import { isOpenFormationSession, openFormationSessions } from "@/lib/open-formation-sessions";
import type { FormationSessionView } from "@/lib/places";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

type FormationSessionsSectionProps = {
  formationId?: number | string;
  formationSlug: string;
  formationTitre: string;
  tarifEuros?: number | null;
  tarif?: string | null;
  paymentEnabled: boolean;
  sessions: FormationSessionView[];
};

export function FormationSessionsSection({
  formationId,
  formationSlug,
  formationTitre,
  tarifEuros,
  tarif,
  paymentEnabled,
  sessions,
}: FormationSessionsSectionProps) {
  const { isAdminMode } = useAdminUi();
  const router = useRouter();
  const canAdmin = isAdminMode && formationId != null;
  const activeSessions = openFormationSessions(sessions);
  const listed = canAdmin ? sessions : activeSessions;
  const [staffUsers, setStaffUsers] = useState<SessionStaffOption[]>([]);
  const [editing, setEditing] = useState<AdminSessionGroup | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [sessionDelete, setSessionDelete] = useState<{ id: string; label: string } | null>(null);
  const [deletePending, startDelete] = useTransition();

  const ensureStaff = async () => {
    if (staffUsers.length > 0) return;
    setStaffUsers(await listStaffUsersForSessionSelect());
  };

  const openCreate = async () => {
    if (formationId == null) return;
    await ensureStaff();
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = async (sessionId: number | string) => {
    await ensureStaff();
    const result = await readSessionEditorGroup(sessionId);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setEditing(result.session);
    setEditorOpen(true);
  };

  const confirmDelete = () => {
    if (!sessionDelete) return;
    const id = sessionDelete.id;
    startDelete(async () => {
      const result = await deleteFormationSession(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      setSessionDelete(null);
      router.refresh();
    });
  };

  return (
    <section>
      <div className="max-w-3xl">
        <h2 className="section-title text-cream">Toutes les sessions</h2>
      </div>

      <div className="mt-8 w-full max-w-3xl space-y-3">
      {listed.length === 0 ? (
        <p className="text-sm text-muted-text">
          {canAdmin ? "Aucune session." : "Aucune session ouverte pour le moment."}
        </p>
      ) : (
        <Accordion className="w-full space-y-3">
          {listed.map((session) => {
            const open = isOpenFormationSession(session);
            const sessionLabel = formatFormationSessionLabel(
              session.dateDebut,
              session.dateFin,
              { month: "long" },
            );
            const value = `session-${session.id}`;
            const canPay = paymentEnabled || session.tarifEuros != null;
            const full =
              session.placesRestantes != null && session.placesRestantes <= 0;

            return (
              <AccordionItem
                key={value}
                value={value}
                className={cn(
                  "overflow-hidden rounded-2xl border border-white/[0.08] last:border-b-0",
                  FORMATION_TILE_CLASS,
                )}
                style={formationTileStyle(formationTitre)}
              >
                <div className="px-4 pt-4 sm:px-5 sm:pt-5">
                  <AccordionTrigger
                    className={cn(
                      "items-center gap-4 py-0 hover:no-underline",
                      "rounded-none border-0 focus-visible:ring-offset-0",
                      "**:data-[slot=accordion-trigger-icon]:hidden",
                    )}
                  >
                    <div className="min-w-0 flex-1 text-left">
                      {session.label && !isGeneratedSessionLabel(session.label) ? (
                        <p className="text-sm font-medium text-or-light">
                          {session.label}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-xl leading-snug text-cream sm:text-2xl">
                          {sessionLabel ?? "Session — dates à confirmer"}
                        </p>
                        {full ? <SessionCompletBadge tone="public" /> : null}
                        {canAdmin && !open ? (
                          <span className="text-sm text-muted-text">Fermée</span>
                        ) : null}
                      </div>
                      {!full ? (
                        <p
                          className={
                            session.placesRestantes != null &&
                            session.placesRestantes > 0
                              ? "mt-1 text-sm font-semibold text-emerald-800 dark:text-emerald-300"
                              : "mt-1 text-sm font-semibold text-muted-text"
                          }
                        >
                          {session.placesRestantes == null
                            ? "Places à confirmer"
                            : `Il reste ${session.placesRestantes} place${session.placesRestantes > 1 ? "s" : ""}`}
                        </p>
                      ) : null}
                    </div>
                    <span
                      aria-hidden
                      className={cn(
                        "btn-outline-warm inline-flex size-12 shrink-0 items-center justify-center rounded-xl",
                        "text-cream transition-colors",
                        "group-aria-expanded/accordion-trigger:border-or/45 group-aria-expanded/accordion-trigger:bg-or/15 group-aria-expanded/accordion-trigger:text-or-light",
                      )}
                    >
                      <ChevronDown className="size-6 group-aria-expanded/accordion-trigger:hidden" />
                      <ChevronUp className="hidden size-6 group-aria-expanded/accordion-trigger:inline" />
                    </span>
                  </AccordionTrigger>

                  <div className="mt-4 flex flex-wrap items-center gap-2 pb-5">
                    {open ? (
                      <DemandeInscriptionButton
                        sessionId={session.id}
                        formationSlug={formationSlug}
                        placesRestantes={session.placesRestantes}
                        alreadyRequested={session.alreadyEnrolled}
                        checkoutPending={session.checkoutPending}
                        pendingInscriptionId={session.pendingInscriptionId}
                        paymentEnabled={canPay}
                        className="min-w-[12rem] px-6"
                        size="default"
                      />
                    ) : null}
                    {canAdmin ? (
                      <>
                        <button
                          type="button"
                          aria-label={`Modifier ${sessionLabel ?? "la session"}`}
                          onClick={() => void openEdit(session.id)}
                          className="inline-flex size-9 items-center justify-center rounded-full border border-orange-600/40 bg-orange-500 text-white hover:bg-orange-400"
                        >
                          <Pencil className="size-4" aria-hidden strokeWidth={2.2} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Supprimer ${sessionLabel ?? "la session"}`}
                          onClick={() =>
                            setSessionDelete({
                              id: String(session.id),
                              label: sessionLabel ?? "Session",
                            })
                          }
                          className="inline-flex size-9 items-center justify-center rounded-full border border-red-600/50 bg-red-500 text-white hover:bg-red-600"
                        >
                          <X className="size-4" aria-hidden strokeWidth={2.2} />
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>

                <AccordionContent className="border-t border-border/60 px-5 pb-4 pt-3 text-muted-text">
                  <p className="text-sm">
                    Capacité {session.placesOffertes} place
                    {session.placesOffertes !== 1 ? "s" : ""}.
                    {session.tarifEuros != null
                      ? ` Tarif : ${session.tarifEuros.toLocaleString("fr-FR")} €.`
                      : null}
                  </p>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}

      {canAdmin ? <AdminAddSessionCard onAdd={() => void openCreate()} /> : null}
      </div>

      {editorOpen && formationId != null ? (
        <AdminSessionDialog
          open
          formations={[
            {
              id: formationId,
              titre: formationTitre,
              slug: formationSlug,
              tarifEuros: typeof tarifEuros === "number" && tarifEuros > 0 ? tarifEuros : null,
              tarif: tarif ?? null,
            },
          ]}
          staffUsers={staffUsers}
          editing={editing}
          onClose={() => setEditorOpen(false)}
        />
      ) : null}

      <AdminDeleteConfirmDialog
        open={Boolean(sessionDelete)}
        title={sessionDelete?.label ?? ""}
        entityLabel="session"
        pending={deletePending}
        onCancel={() => setSessionDelete(null)}
        onConfirm={confirmDelete}
      />

      <div className="mt-8 flex flex-col items-start gap-3">
        <ButtonLink
          href={`/contact?formation=${formationSlug}&type=inscription`}
          variant="link"
          size="sm"
          className="h-auto px-0 text-sm font-medium text-muted-text hover:text-or-light"
        >
          Je pose une question
        </ButtonLink>
        <ButtonLink
          href="/financement"
          variant="link"
          size="sm"
          className="h-auto px-0 text-sm font-medium text-muted-text hover:text-or-light"
        >
          Je vérifie mon financement
        </ButtonLink>
      </div>
    </section>
  );
}
