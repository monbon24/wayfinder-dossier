"use client";

import { motion } from "framer-motion";
import { Plus, Star } from "lucide-react";
import { FULL_MONTH_NAMES, formatUsd, getBaselineMonthlySpend } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";
import { ClimateEntryTab } from "./climate-entry-tab";
import { MicroLocationsTab } from "./micro-locations-tab";
import { StaysTab } from "./stays-tab";
import { MasteryTab } from "./mastery-tab";
import { DiningWellnessTab } from "./dining-wellness-tab";
import { CalendarTab } from "./calendar-tab";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function CountryDossierPanel({
  country,
  selectedMonth,
  targetSpendUsd,
  isShortlisted = false,
  onSelectMonth,
  onAddStop,
  onToggleShortlist,
}: {
  country: CountryDossier;
  selectedMonth: number;
  targetSpendUsd: number;
  isShortlisted?: boolean;
  onSelectMonth: (month: number) => void;
  onAddStop: (countrySlug: string) => void;
  onToggleShortlist?: (countrySlug: string) => void;
}) {
  const baselineMonthly = getBaselineMonthlySpend(country);
  const vsTarget = baselineMonthly - targetSpendUsd;

  return (
    <motion.section
      id="country-dossier-panel"
      key={country.slug}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl border border-white/10 bg-[#121822] p-5 shadow-xl"
    >
      {/* Dossier Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="champagne" className="font-mono">
              {country.isoCode} · {country.region.toUpperCase()}
            </Badge>
            <Badge
              variant={country.visa.isSchengen ? "amber" : "emerald"}
              className="font-mono"
            >
              {country.visa.isSchengen
                ? "Schengen 90/180"
                : `${country.visa.usTouristMaxDays}d Non-Schengen`}
            </Badge>
            <Badge variant="default" className="font-mono text-[11px]">
              Verified {country.lastVerified}
            </Badge>
            {country.researchDepth === "deep" && (
              <Badge variant="emerald" className="font-mono text-[11px]">
                Deep Verified
              </Badge>
            )}
          </div>

          <h2 className="font-serif text-3xl font-normal tracking-tight text-slate-50 sm:text-4xl">
            {country.name}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
            {country.executiveBrief}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="rounded-xl border border-white/10 bg-[#0A0E14] px-4 py-2.5 text-left sm:text-right">
            <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Family Baseline ({FULL_MONTH_NAMES[selectedMonth - 1]})
            </div>
            <div className="font-mono text-xl font-semibold text-slate-100">
              {formatUsd(baselineMonthly)}/mo
            </div>
            <div
              className={`font-mono text-xs ${
                vsTarget <= 0 ? "text-[#34D399]" : "text-[#F59E0B]"
              }`}
            >
              {vsTarget <= 0
                ? `${formatUsd(Math.abs(vsTarget))} below target`
                : `+${formatUsd(vsTarget)} above target`}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {onToggleShortlist && (
              <Button
                type="button"
                variant={isShortlisted ? "default" : "outline"}
                onClick={() => onToggleShortlist(country.slug)}
                aria-label={`${isShortlisted ? "Remove" : "Bookmark"} ${country.name} shortlist`}
                className="flex-1 sm:flex-initial"
              >
                <Star className="h-4 w-4" />
                {isShortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
            )}
            <Button
              type="button"
              onClick={() => onAddStop(country.slug)}
              className="flex-1 sm:w-auto sm:flex-initial"
            >
              <Plus className="h-4 w-4" />
              + Add Stop to Scenario
            </Button>
          </div>
        </div>
      </div>

      {/* 6 Inspection Tabs */}
      <Tabs defaultValue="climate" className="mt-5 w-full">
        <TabsList aria-label="Country Dossier Sections">
          <TabsTrigger value="climate">Climate &amp; Entry</TabsTrigger>
          <TabsTrigger value="micro">Micro-Locations</TabsTrigger>
          <TabsTrigger value="stays">Vetted Stays</TabsTrigger>
          <TabsTrigger value="mastery">Mastery &amp; Training</TabsTrigger>
          <TabsTrigger value="dining">Dining, Spas &amp; Excursions</TabsTrigger>
          <TabsTrigger value="calendar">Events Calendar</TabsTrigger>
        </TabsList>

        <TabsContent value="climate">
          <ClimateEntryTab
            country={country}
            selectedMonth={selectedMonth}
            onSelectMonth={onSelectMonth}
          />
        </TabsContent>

        <TabsContent value="micro">
          <MicroLocationsTab country={country} />
        </TabsContent>

        <TabsContent value="stays">
          <StaysTab country={country} />
        </TabsContent>

        <TabsContent value="mastery">
          <MasteryTab country={country} />
        </TabsContent>

        <TabsContent value="dining">
          <DiningWellnessTab country={country} />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarTab country={country} selectedMonth={selectedMonth} />
        </TabsContent>
      </Tabs>
    </motion.section>
  );
}
