"use client";

import type { ComponentType } from "react";
import SpaceLeanPreview from "./SpaceLeanPreview";
import SpaceAIPreview from "./SpaceAIPreview";
import SpaceSignPreview from "./SpaceSignPreview";
import VoiceSearchPreview from "./VoiceSearchPreview";
import OdooPreview from "./OdooPreview";
import type { PreviewKey } from "@/data/projects";

const previews: Record<PreviewKey, ComponentType> = {
  lean: SpaceLeanPreview,
  ai: SpaceAIPreview,
  sign: SpaceSignPreview,
  voice: VoiceSearchPreview,
  odoo: OdooPreview,
};

interface Props {
  name: string;
  preview: PreviewKey;
  imageUrl?: string;
}

export default function ProjectMedia({ name, preview, imageUrl }: Props) {
  const FallbackPreview = previews[preview] ?? SpaceAIPreview;

  if (imageUrl) {
    return (
      <div className="group overflow-hidden rounded-[3px] border border-fg/70 bg-bg2">
        <img
          src={imageUrl}
          alt={`${name} screenshot`}
          loading="lazy"
          decoding="async"
          className="max-h-[460px] w-full object-cover grayscale contrast-105 transition-all duration-500 ease-out group-hover:scale-[1.01] group-hover:grayscale-0"
        />
      </div>
    );
  }

  return (
    <div className="transition-transform duration-500 hover:-translate-y-1">
      <FallbackPreview />
    </div>
  );
}
