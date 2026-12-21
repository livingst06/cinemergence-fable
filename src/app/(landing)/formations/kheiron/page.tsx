import type { Metadata } from "next";

import { KheironLanding } from "@/features/kheiron/KheironLanding";
import { defaultSite } from "@/lib/defaults";
import { getFormationBySlug } from "@/lib/data";
import { formatFormationSessionLabel } from "@/lib/inscription-status";
import { getKheironOffer } from "@/lib/kheiron-checkout";
import { openFormationSessions } from "@/lib/open-formation-sessions";
import { listSessionsForFormation } from "@/lib/places";
import { kheironShareImage, socialMetadata } from "@/lib/share-metadata";

export const dynamic = "force-dynamic";

const title = "Masterclass Stand-Up avec Kheiron — Cinémergence";
const description =
  "Formation stand-up de 4 jours à Paris : joue ton sketch devant Kheiron au Théâtre Apollo, réécris-le avec nos formateurs et termine par une scène ouverte filmée dans un café-théâtre. 28–29 novembre & 5–6 décembre 2026.";

const social = socialMetadata({
  title,
  description,
  url: `${defaultSite.url}/formations/kheiron`,
  image: kheironShareImage,
});

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${defaultSite.url}/formations/kheiron` },
  openGraph: social.openGraph,
  twitter: social.twitter,
};

export default async function KheironPage() {
  const [offer, formation] = await Promise.all([
    getKheironOffer(),
    getFormationBySlug("kheiron"),
  ]);

  let openSessions: { id: string; label: string }[] = [];
  if (formation?.id != null) {
    try {
      openSessions = openFormationSessions(
        await listSessionsForFormation(formation.id),
      ).map((session) => ({
        id: String(session.id),
        label:
          formatFormationSessionLabel(session.dateDebut, session.dateFin, {
            month: "long",
          }) ?? "Session — dates à confirmer",
      }));
    } catch {
      openSessions = [];
    }
  }

  // Le compteur (Stripe + places hors process) fixe le complet et le bandeau de la 6e place.
  return (
    <KheironLanding
      offer={{
        phase: offer.phase,
        paymentLink: offer.paymentLink,
        paidCount: offer.paidCount,
      }}
      nowIso={new Date().toISOString()}
      openSessions={openSessions}
    />
  );
}
