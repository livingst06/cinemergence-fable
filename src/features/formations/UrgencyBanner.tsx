"use client";

import { useEffect, useState } from "react";

import "@/features/formations/urgency-banner.css";
import {
  sessionCountdown,
  type SessionCountdown,
} from "@/lib/session-countdown";

export function useSessionCountdown(nowIso: string, startIso: string) {
  const [countdown, setCountdown] = useState(() =>
    sessionCountdown(new Date(nowIso), startIso),
  );

  useEffect(() => {
    const tick = () => setCountdown(sessionCountdown(new Date(), startIso));
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [startIso]);

  return countdown;
}

function DebutBannerCopy({ countdown }: { countdown: SessionCountdown }) {
  if (countdown.started || countdown.short == null) return null;
  if (countdown.short === "aujourd'hui") {
    return (
      <>
        {" "}
        · Début <b>aujourd&apos;hui</b>
      </>
    );
  }
  return (
    <>
      {" "}
      · Début dans <b>{countdown.short}</b>
    </>
  );
}

export function UrgencyBanner({
  nowIso,
  startIso,
  lead,
  extra,
  soldOut = false,
  ctaHref,
  ctaLabel,
}: {
  nowIso: string;
  startIso: string;
  lead: string;
  extra?: string | null;
  soldOut?: boolean;
  ctaHref: string;
  ctaLabel: string;
}) {
  const countdown = useSessionCountdown(nowIso, startIso);

  return (
    <div className="urgency urgency-banner">
      <div className="wrap urgency-banner-inner">
        <span className="dot urgency-banner-dot" aria-hidden="true" />
        <span>
          <b>{lead}</b>
          {soldOut ? " · Complet" : null}
          <DebutBannerCopy countdown={countdown} />
          {extra ? <span className="u-more"> · {extra}</span> : null}
        </span>
        <a href={ctaHref}>{ctaLabel}</a>
      </div>
    </div>
  );
}
