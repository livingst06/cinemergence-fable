import type { ReactNode } from "react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { MediaFrame } from "@/components/ui/MediaFrame";
import {
  FormationCardSessionsBanner,
  type SessionListAdmin,
} from "@/features/formations/FormationCardSessionsBanner";
import type { FormationData } from "@/lib/formation-types";
import type { CatalogSessionDate } from "@/lib/catalog-session-dates";
import {
  formationDureeCardLabel,
  formationLivrableLabel,
  formationPath,
} from "@/lib/formation-types";
import {
  FORMATION_TILE_CLASS,
  formationTileStyle,
} from "@/lib/formation-pastel";
import { resolveFormationCoverUrl } from "@/lib/site-media";
import { cn } from "@/lib/utils";

type FormationCardProps = {
  formation: FormationData;
  sessionDates?: CatalogSessionDate[];
  /** Présent seulement quand le mode admin est activé. */
  sessionAdmin?: SessionListAdmin;
  /** Conservé pour compat — toutes les cards ont désormais le même format. */
  featured?: boolean;
  priority?: boolean;
  /** Boutons admin, posés sur la même carte. */
  actions?: ReactNode;
};

export function FormationCard({
  formation,
  sessionDates = [],
  sessionAdmin,
  priority = false,
  actions,
  className,
}: FormationCardProps & { className?: string }) {
  const coverSrc = resolveFormationCoverUrl(formation.slug, formation.coverImageUrl);
  const href = formationPath(formation.slug);
  const dureeLabel = formationDureeCardLabel(formation);

  return (
    <article
      className={cn(
        "card-stage flex h-full min-w-0 w-full max-w-full flex-col overflow-hidden !rounded-2xl transition-shadow duration-500",
        "hover:plateau-glow",
        FORMATION_TILE_CLASS,
        className,
      )}
      style={formationTileStyle(formation.titre)}
    >
      {actions}
      <Link
        href={href}
        aria-label={`Voir la formation ${formation.titreCourt}`}
        className="group flex min-h-0 flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-or/50"
      >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden">
          <MediaFrame
            src={coverSrc}
            mimeType={formation.coverImageMimeType ?? "image/jpeg"}
            alt=""
            aspect="video"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1279px) 33vw, 25vw"
            className="h-full rounded-none border-0 border-b border-white/[0.06] !aspect-auto"
            priority={priority}
          />
          {formation.prioritaire && (
            <span className="absolute left-3 top-3 rounded-full bg-projector px-2.5 py-1 text-sm font-bold text-cream shadow-lg">
              À la une
            </span>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 p-5 md:gap-3.5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="w-fit shrink-0 border-or/25 bg-or/5 text-or-light">
              {formation.pole}
            </Badge>
            {dureeLabel ? (
              <Badge
                variant="outline"
                className="w-fit shrink-0 border-cream/20 bg-cream/[0.06] font-medium text-cream"
              >
                {dureeLabel}
              </Badge>
            ) : null}
          </div>
          <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug text-cream md:text-lg">
            {formation.titre}
          </h3>
          <p className="line-clamp-3 whitespace-pre-line text-base leading-relaxed text-muted-text">
            {formation.accroche}
          </p>
          <p className="line-clamp-2 border-t border-white/[0.06] pt-3 text-sm font-medium leading-relaxed text-or-light">
            Livrable · {formationLivrableLabel(formation)}
          </p>
          {formation.effectifMax != null && (
            <p className="text-sm font-medium text-muted-text">
              {formation.effectifMax} places max par session
            </p>
          )}
        </div>
      </Link>

      <FormationCardSessionsBanner dates={sessionDates} admin={sessionAdmin} />
    </article>
  );
}
