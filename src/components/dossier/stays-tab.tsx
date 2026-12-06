"use client";

import { Building2, ExternalLink } from "lucide-react";
import { formatUsd } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";
import { VerifiedPhotoFrame } from "./verified-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StaysTab({ country }: { country: CountryDossier }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {country.vettedStays.map((stay) => (
        <Card key={stay.id} className="flex flex-col justify-between">
          <div>
            <div className="p-4 pb-0">
              <VerifiedPhotoFrame photo={stay.photos[0]} />
            </div>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="champagne">{stay.stayType}</Badge>
                <Badge variant="default" className="font-mono">
                  {stay.bedrooms}
                </Badge>
                <Badge variant="emerald" className="font-mono">
                  {formatUsd(stay.monthlyRangeUsd[0])}–
                  {formatUsd(stay.monthlyRangeUsd[1])}/mo
                </Badge>
              </div>
              <CardTitle className="pt-1 text-lg">{stay.name}</CardTitle>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <Building2 className="h-3.5 w-3.5 text-[#C9A96E]" />
                {stay.city} · {stay.neighborhood}
              </p>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              <p>{stay.amenitiesNote}</p>
            </CardContent>
          </div>

          <div className="p-5 pt-0">
            <a
              href={stay.referenceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0E14] px-4 py-2 text-xs font-medium text-[#E3C78F] transition-colors hover:border-[#C9A96E]"
            >
              <span>Reference Portal</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Card>
      ))}
    </div>
  );
}
