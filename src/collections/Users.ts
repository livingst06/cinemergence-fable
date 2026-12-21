import type { CollectionConfig } from "payload";

import { clerkStrategy } from "@/lib/clerk-strategy";

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    // `disableLocalStrategy: true` (booléen) supprime aussi les champs de base
    // (email, password, etc.) du schéma — on utilise la forme objet pour
    // désactiver uniquement la stratégie de connexion locale tout en
    // conservant le champ `email` (utilisé par clerkStrategy pour lier les
    // comptes existants) et les colonnes historiques déjà en base.
    disableLocalStrategy: { enableFields: true },
    strategies: [clerkStrategy],
  },
  access: {
    admin: ({ req }) => req.user?.role === "admin",
  },
  admin: {
    useAsTitle: "email",
  },
  fields: [
    {
      name: "name",
      type: "text",
    },
    {
      name: "phone",
      type: "text",
      label: "Téléphone",
    },
    {
      name: "clerkId",
      type: "text",
      unique: true,
      index: true,
      admin: {
        readOnly: true,
      },
    },
    {
      name: "role",
      type: "select",
      defaultValue: "eleve",
      required: true,
      admin: {
        description:
          "Élève par défaut. Ambassadeur / formateur / intervenant depuis Les utilisateurs. Admin uniquement via ADMIN_LIST.",
      },
      options: [
        { label: "Admin", value: "admin" },
        { label: "Formateur", value: "formateur" },
        { label: "Intervenant", value: "intervenant" },
        { label: "Élève", value: "eleve" },
        { label: "Ambassadeur", value: "ambassadeur" },
      ],
    },
    {
      name: "avatarKey",
      type: "text",
      label: "Avatar",
      admin: {
        description: "Clé parmi la palette (01–30). Choisi par l’élève sur Mon profil.",
      },
    },
  ],
};
