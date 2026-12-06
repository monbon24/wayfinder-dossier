"use client";

import { ExternalLink } from "lucide-react";
import type { CountryDossier } from "@/schemas/atlas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DOMAIN_LABELS: Record<string, string> = {
  culinary: "Culinary Arts",
  "metalwork-craft": "Forging & Craft",
  "engineering-robotics": "Engineering & Maker",
  "martial-arts-athletic": "Martial Arts & Athletics",
  "marine-diving-sailing": "Sailing & Diving",
  "fine-arts-heritage": "Fine Arts & Heritage",
};

export function MasteryTab({ country }: { country: CountryDossier }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {country.masteryPrograms.map((prog) => (
        <Card key={prog.id} className="flex flex-col justify-between">
          <div>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="champagne">
                  {DOMAIN_LABELS[prog.domain] ?? prog.domain}
                </Badge>
                <Badge variant="default" className="font-mono">
                  {prog.priceEstimateUsd}
                </Badge>
              </div>
              <CardTitle className="pt-1 text-lg">{prog.title}</CardTitle>
              <p className="text-xs text-slate-400">
                {prog.city} · Ages: {prog.ageSuitability} · {prog.languageNote}
              </p>
            </CardHeader>
            <CardContent className="text-sm text-slate-300">
              <p>{prog.factualOverview}</p>
            </CardContent>
          </div>

          <div className="p-5 pt-0">
            <a
              href={prog.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#0A0E14] px-4 py-2 text-xs font-medium text-[#E3C78F] transition-colors hover:border-[#C9A96E]"
            >
              <span>Official Program Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </Card>
      ))}
    </div>
  );
}
