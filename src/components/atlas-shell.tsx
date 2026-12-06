"use client";

import { useMemo, useState } from "react";
import {
  Compass,
  Eye,
  Hammer,
  Plus,
  Sparkles,
  Star,
  Thermometer,
  Utensils,
  Wallet,
  X,
} from "lucide-react";
import { ALL_COUNTRIES, COUNTRY_BY_SLUG } from "@/data/countries";
import {
  type DiscoveryLens,
  type DiscoverySortKey,
  getIlluminatedLocations,
} from "@/lib/discovery";
import {
  MONTH_NAMES,
  evaluateRollingSchengen180,
  evaluateScenarioTelemetry,
  formatUsd,
} from "@/lib/telemetry";
import { useAtlasStore } from "@/store/use-atlas-store";
import { CountryDossierPanel } from "@/components/dossier/country-dossier";
import { MeridianGlobe } from "@/components/globe/meridian-globe";
import { FinancialSettingsModal } from "@/components/settings/financial-settings";
import { ScenarioDock } from "@/components/timeline/scenario-dock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const OVERLAY_OPTIONS: Array<{
  id: DiscoveryLens;
  label: string;
  icon: React.ReactNode;
}> = [
  {
    id: "mastery",
    label: "Workshops & Mastery",
    icon: <Hammer className="h-4 w-4 text-[#C9A96E]" />,
  },
  {
    id: "spas",
    label: "Thermal Spas & Wellness",
    icon: <Sparkles className="h-4 w-4 text-[#34D399]" />,
  },
  {
    id: "food",
    label: "Iconic Food Cities & Markets",
    icon: <Utensils className="h-4 w-4 text-[#F59E0B]" />,
  },
  {
    id: "climate",
    label: "Monthly Climate Lens",
    icon: <Thermometer className="h-4 w-4 text-sky-400" />,
  },
  {
    id: "cost",
    label: "Cost Tier Lens",
    icon: <Wallet className="h-4 w-4 text-emerald-400" />,
  },
];

const SORT_OPTIONS: Array<{ id: DiscoverySortKey; label: string }> = [
  { id: "cost", label: "Cost" },
  { id: "temp", label: "Temp" },
  { id: "region", label: "Region" },
];

export function AtlasShell() {
  const {
    selectedCountrySlug,
    selectedMonth,
    activeOverlay,
    activeLenses,
    globeFocusTick,
    shortlistSlugs,
    financialSettings,
    scenarios,
    activeScenarioId,
    setSelectedCountry,
    focusCountryOnGlobe,
    setSelectedMonth,
    toggleLens,
    clearLenses,
    toggleShortlist,
    addStopToActiveScenario,
  } = useAtlasStore();

  const [lensSortBy, setLensSortBy] = useState<DiscoverySortKey>("cost");

  const activeCountry =
    COUNTRY_BY_SLUG[selectedCountrySlug] ?? ALL_COUNTRIES[0];
  const activeScenario =
    scenarios.find((s) => s.id === activeScenarioId) ?? scenarios[0];

  const telemetry = evaluateScenarioTelemetry(
    activeScenario.stops,
    COUNTRY_BY_SLUG,
    financialSettings
  );
  const schengen = evaluateRollingSchengen180(
    activeScenario.stops,
    COUNTRY_BY_SLUG
  );

  const illuminatedLocations = useMemo(
    () =>
      getIlluminatedLocations(
        ALL_COUNTRIES,
        activeLenses,
        selectedMonth,
        financialSettings.targetMonthlySpendUsd,
        lensSortBy
      ),
    [
      activeLenses,
      selectedMonth,
      financialSettings.targetMonthlySpendUsd,
      lensSortBy,
    ]
  );

  const illuminatedSlugs = useMemo(
    () => illuminatedLocations.map((loc) => loc.country.slug),
    [illuminatedLocations]
  );

  const openDossierPanel = (slug: string) => {
    setSelectedCountry(slug);
    const el = document.getElementById("country-dossier-panel");
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E14] text-slate-100">
      {/* Top Telemetry Command Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0E14]/95 backdrop-blur">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A96E]/40 bg-[#121822]">
                  <Compass className="h-5 w-5 text-[#C9A96E]" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl tracking-tight text-slate-50">
                    The Meridian Atlas
                  </h1>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Reference &amp; Scenario Telemetry · 18 Countries
                  </p>
                </div>
              </div>
              <div className="lg:hidden">
                <FinancialSettingsModal />
              </div>
            </div>

            {/* Live Monospace KPI Telemetry */}
            <div className="grid grid-cols-2 gap-2 font-mono text-xs sm:grid-cols-4 lg:flex lg:items-center lg:gap-4">
              <div className="rounded-lg border border-white/10 bg-[#121822] px-3 py-1.5">
                <span className="block text-[10px] text-slate-400">
                  Income Ceiling
                </span>
                <span className="font-semibold text-slate-100">
                  {formatUsd(financialSettings.monthlyIncomeCeilingUsd)}/mo
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#121822] px-3 py-1.5">
                <span className="block text-[10px] text-slate-400">
                  Target Spend
                </span>
                <span className="font-semibold text-[#C9A96E]">
                  {formatUsd(financialSettings.targetMonthlySpendUsd)}/mo
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#121822] px-3 py-1.5">
                <span className="block text-[10px] text-slate-400">
                  Scenario Avg
                </span>
                <span
                  className={
                    telemetry.targetSpendDeltaUsd <= 0
                      ? "font-semibold text-[#34D399]"
                      : "font-semibold text-[#F59E0B]"
                  }
                >
                  {formatUsd(telemetry.blendedMonthlySpendUsd)}/mo
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#121822] px-3 py-1.5">
                <span className="block text-[10px] text-slate-400">
                  Schengen Peak
                </span>
                <span
                  className={
                    schengen.isOverLimit
                      ? "font-semibold text-red-400"
                      : "font-semibold text-[#34D399]"
                  }
                >
                  {schengen.peakSchengenDaysIn180}/90d
                </span>
              </div>
              <div className="hidden lg:block">
                <FinancialSettingsModal />
              </div>
            </div>
          </div>

          {/* Global Inspection Month Bar */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="mr-1 shrink-0 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Inspect Month:
            </span>
            {MONTH_NAMES.map((label, idx) => {
              const monthNum = idx + 1;
              const isSelected = monthNum === selectedMonth;
              return (
                <Button
                  key={label}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => setSelectedMonth(monthNum)}
                  className="font-mono"
                >
                  {label}
                </Button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Workspace: 1-col Mobile → Split Cartography + Dossier Desktop */}
      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Left Column: 3D Discovery Globe + Overlays + Illuminated List */}
          <div className="space-y-4 xl:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#121822] p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-serif text-xl text-slate-50">
                  3D Discovery Globe
                </h2>
                <Badge variant="champagne" className="font-mono text-[11px]">
                  {activeScenario.stops.length} Arcs Active
                </Badge>
              </div>

              <MeridianGlobe
                countries={ALL_COUNTRIES}
                selectedCountrySlug={activeCountry.slug}
                selectedMonth={selectedMonth}
                activeOverlay={activeOverlay}
                activeLenses={activeLenses}
                illuminatedSlugs={illuminatedSlugs}
                focusTick={globeFocusTick}
                shortlistSlugs={shortlistSlugs}
                activeStops={activeScenario.stops}
                onSelectCountry={focusCountryOnGlobe}
                onAddStop={(slug) => addStopToActiveScenario(slug)}
                onToggleShortlist={toggleShortlist}
                onOpenDossier={openDossierPanel}
              />

              {/* Toggleable Non-Restrictive Discovery Lenses + Illuminated Locations */}
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Discovery Lenses (Non-Restrictive)
                  </div>
                  {activeLenses.length > 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={clearLenses}
                      className="font-mono text-xs text-slate-300"
                    >
                      <X className="h-3.5 w-3.5" />
                      Clear ({activeLenses.length})
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {OVERLAY_OPTIONS.map((opt) => {
                    const active = activeLenses.includes(opt.id);
                    return (
                      <Button
                        key={opt.id}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        aria-pressed={active}
                        onClick={() => toggleLens(opt.id)}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>

                {/* Illuminated Locations List */}
                {activeLenses.length > 0 && (
                  <div
                    aria-label="Illuminated Locations Panel"
                    className="space-y-2.5 rounded-xl border border-[#C9A96E]/30 bg-[#0A0E14] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#E3C78F]">
                          Illuminated Locations ({illuminatedLocations.length})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1">
                        <span className="mr-1 font-mono text-[10px] uppercase text-slate-400">
                          Sort:
                        </span>
                        {SORT_OPTIONS.map((s) => (
                          <Button
                            key={s.id}
                            type="button"
                            size="sm"
                            variant={lensSortBy === s.id ? "default" : "ghost"}
                            aria-label={`Sort illuminated locations by ${s.label}`}
                            onClick={() => setLensSortBy(s.id)}
                            className="px-2.5 font-mono text-xs"
                          >
                            {s.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {illuminatedLocations.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-white/10 p-4 text-center font-mono text-xs text-slate-400">
                        0 destinations satisfy all active lenses in{" "}
                        {MONTH_NAMES[selectedMonth - 1]}. Toggle off one lens or
                        adjust Target Spend.
                      </div>
                    ) : (
                      <div className="atlas-scrollbar max-h-[320px] space-y-2 overflow-y-auto pr-1">
                        {illuminatedLocations.map((item) => {
                          const isSelected =
                            item.country.slug === activeCountry.slug;
                          const isSaved = shortlistSlugs.includes(
                            item.country.slug
                          );

                          return (
                            <div
                              key={item.country.slug}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  "application/x-meridian-country",
                                  item.country.slug
                                );
                                e.dataTransfer.effectAllowed = "copy";
                              }}
                              className={`flex flex-col gap-2 rounded-lg border p-2.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                                isSelected
                                  ? "border-[#C9A96E] bg-[#121822]"
                                  : "border-white/10 bg-[#121822]/70 hover:border-white/25"
                              }`}
                            >
                              <button
                                type="button"
                                aria-label={`Center globe on ${item.country.name} (${item.country.isoCode})`}
                                onClick={() =>
                                  focusCountryOnGlobe(item.country.slug)
                                }
                                className="min-h-[44px] flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A96E]"
                              >
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm">{item.flag}</span>
                                  <span className="font-serif text-base text-slate-50">
                                    {item.country.name}
                                  </span>
                                  <Badge
                                    variant="champagne"
                                    className="font-mono text-[10px]"
                                  >
                                    {item.country.isoCode} ·{" "}
                                    {item.country.region.toUpperCase()}
                                  </Badge>
                                </div>

                                <div className="mt-0.5 truncate text-xs text-slate-400">
                                  {item.primaryCity}
                                </div>

                                <div className="mt-1.5 space-y-1">
                                  {item.matchedSignals.map((sig) => (
                                    <div
                                      key={sig.lens}
                                      className="text-xs leading-snug text-slate-300"
                                    >
                                      <span className="font-mono text-[10px] uppercase text-[#E3C78F]">
                                        {sig.label}:{" "}
                                      </span>
                                      <span>{sig.text}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                                  <Badge variant="emerald">
                                    {formatUsd(item.monthlySpendUsd)}/mo
                                  </Badge>
                                  <Badge variant="default">
                                    {MONTH_NAMES[selectedMonth - 1]}:{" "}
                                    {item.climateHighF}°/{item.climateLowF}°F ·{" "}
                                    {item.rainfallDays}d rain
                                  </Badge>
                                </div>
                              </button>

                              <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant={isSaved ? "default" : "outline"}
                                  aria-label={`Shortlist ${item.country.name}`}
                                  onClick={() =>
                                    toggleShortlist(item.country.slug)
                                  }
                                >
                                  <Star className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="outline"
                                  aria-label={`Open dossier for ${item.country.name}`}
                                  onClick={() =>
                                    openDossierPanel(item.country.slug)
                                  }
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  aria-label={`Add ${item.country.name} to scenario`}
                                  onClick={() =>
                                    addStopToActiveScenario(item.country.slug)
                                  }
                                >
                                  <Plus className="h-4 w-4" />
                                  Add
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Direct Country Quick-Jump Grid */}
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  All 18 Destinations
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_COUNTRIES.map((c) => (
                    <Button
                      key={c.slug}
                      type="button"
                      size="sm"
                      variant={
                        c.slug === activeCountry.slug ? "default" : "outline"
                      }
                      onClick={() => setSelectedCountry(c.slug)}
                    >
                      {c.name}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Country + Month Deep Dossier */}
          <div className="xl:col-span-7">
            <CountryDossierPanel
              country={activeCountry}
              selectedMonth={selectedMonth}
              targetSpendUsd={financialSettings.targetMonthlySpendUsd}
              isShortlisted={shortlistSlugs.includes(activeCountry.slug)}
              onSelectMonth={setSelectedMonth}
              onAddStop={(slug) => addStopToActiveScenario(slug)}
              onToggleShortlist={toggleShortlist}
            />
          </div>
        </div>

        {/* Bottom Multi-Scenario Timeline Dock */}
        <ScenarioDock />
      </main>
    </div>
  );
}
