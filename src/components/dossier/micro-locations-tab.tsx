"use client";

import { Wifi } from "lucide-react";
import { formatUsd } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";
import { VerifiedPhotoFrame } from "./verified-photo-frame";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function MicroLocationsTab({ country }: { country: CountryDossier }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {country.microLocations.map((loc) => (
        <Card key={loc.id} className="overflow-hidden">
          <div className="p-4 pb-0">
            <VerifiedPhotoFrame photo={loc.photo} />
          </div>
          <CardHeader className="pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-xl">{loc.name}</CardTitle>
              <Badge variant="champagne" className="font-mono">
                {formatUsd(loc.monthlyTotalEstimateUsd)}/mo est.
              </Badge>
            </div>
            <div className="font-mono text-[11px] text-slate-500">
              {loc.lat.toFixed(4)}°, {loc.lng.toFixed(4)}°
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <p>{loc.profile}</p>
            <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#0A0E14] p-3 text-xs text-slate-400">
              <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-[#34D399]" />
              <span>{loc.transitAndFiberNote}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
