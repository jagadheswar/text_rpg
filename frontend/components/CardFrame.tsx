"use client";

import { Gem } from "lucide-react";

import { RARITY_LABELS, type Rarity } from "@/lib/rarity";

export function CardOrnaments() {
  return (
    <div className="frame-ornaments" aria-hidden="true">
      <span className="ornament ornament-tl" />
      <span className="ornament ornament-tr" />
      <span className="ornament ornament-bl" />
      <span className="ornament ornament-br" />
      <span className="frame-gem frame-gem-top" />
      <span className="frame-gem frame-gem-bottom" />
    </div>
  );
}

export function RarityBadge({
  rarity,
  label,
}: {
  rarity: Rarity;
  label?: string;
}) {
  return (
    <span className="rarity-badge" data-rarity={rarity}>
      <Gem size={12} />
      {label ?? RARITY_LABELS[rarity]}
    </span>
  );
}
