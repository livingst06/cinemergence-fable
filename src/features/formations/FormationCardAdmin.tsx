"use client";

import { AdminMutationButtons } from "@/features/admin/AdminMutationButtons";
import { FormationCard } from "@/features/formations/FormationCard";
import type { SessionListAdmin } from "@/features/formations/FormationCardSessionsBanner";
import type { FormationData } from "@/lib/defaults";
import type { CatalogSessionDate } from "@/lib/catalog-session-dates";

type FormationCardAdminProps = {
  formation: FormationData;
  sessionDates?: CatalogSessionDate[];
  sessionAdmin?: SessionListAdmin;
  priority?: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

export function FormationCardAdmin({
  formation,
  sessionDates,
  sessionAdmin,
  priority,
  onEdit,
  onDelete,
}: FormationCardAdminProps) {
  return (
    <FormationCard
      formation={formation}
      sessionDates={sessionDates}
      sessionAdmin={sessionAdmin}
      priority={priority}
      actions={
        <AdminMutationButtons
          className="absolute top-3 right-3 z-30"
          editLabel={`Modifier ${formation.titreCourt}`}
          deleteLabel={`Supprimer ${formation.titreCourt}`}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      }
    />
  );
}
