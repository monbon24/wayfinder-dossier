"use client";

import { ExternalLink } from "lucide-react";
import type { CountryDossier } from "@/schemas/atlas";
import { VerifiedPhotoFrame } from "./verified-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DiningWellnessTab({ country }: { country: CountryDossier }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {country.diningSpasExcursions.map((item) => (
        <Card key={item.id} className="flex flex-col justify-between">
          <div>
            <div className="p-4 pb-0">
              <VerifiedPhotoFrame photo={item.photo} />
            </div>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    item.kind === "thermal-spa"
                      ? "emerald"
                      : item.kind === "dining"
                        ? "champagne"
                        : "default"
                  }
                >
                  {item.subCategory}
                </Badge>
                <Badge variant="default" className="font-mono">
                  {item.priceBandUsd}
                </Badge>
              </div>
              <CardTitle className="pt-1 text-lg">{item.name}</CardTitle>
              <p className="text-xs text-slate-400">{item.city}</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-300">
              <p>{item.factualBrief}</p>
              <div className="rounded-lg border border-white/10 bg-[#0A0E14] p-2.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Menu &amp; Price Highlights
                </div>
                <ul className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-200">
                  {item.menuHighlights.map((line) => (
                    <li key={line} className="leading-snug">
                      · {line}
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </div>

          <div className="p-5 pt-0">
            <a
              href={item.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0E14] px-4 py-2 text-xs font-medium text-[#E3C78F] transition-colors hover:border-[#C9A96E]"
            >
              <span>Official Venue Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Card>
      ))}
    </div>
  );
}
