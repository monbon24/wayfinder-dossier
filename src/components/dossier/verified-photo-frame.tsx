"use client";

import { useState } from "react";
import type { VerifiedPhoto } from "@/schemas/atlas";

export function VerifiedPhotoFrame({
  photo,
  aspectClass = "aspect-[16/10]",
}: {
  photo: VerifiedPhoto;
  aspectClass?: string;
}) {
  const [errored, setErrored] = useState(false);

  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-[#0A0E14]">
      <div className={`relative w-full overflow-hidden ${aspectClass}`}>
        {!errored ? (
          <img
            src={photo.url}
            alt={photo.caption}
            loading="lazy"
            onError={() => setErrored(true)}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#121822] p-4 text-center font-mono text-xs text-slate-400">
            {photo.caption}
          </div>
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-1.5 text-[11px] text-slate-400">
        <span className="truncate">{photo.caption}</span>
        <span className="shrink-0 font-mono text-[10px] text-slate-500">
          {photo.license}
        </span>
      </figcaption>
    </figure>
  );
}
