"use client";

import {
  Compass,
  Hammer,
  Sparkles,
  Thermometer,
  Utensils,
  Wallet,
} from "lucide-react";
import { ALL_COUNTRIES, COUNTRY_BY_SLUG } from "@/data/countries";
import {
  MONTH_NAMES,
  evaluateRollingSchengen180,
  evaluateScenarioTelemetry,
  formatUsd,
} from "@/lib/telemetry";
import { type GlobeOverlay, useAtlasStore } from "@/store/use-atlas-store";
import { CountryDossierPanel } from "@/components/dossier/country-dossier";
import { MeridianGlobe } from "@/components/globe/meridian-globe";
import { FinancialSettingsModal } from "@/components/settings/financial-settings";
import { ScenarioDock } from "@/components/timeline/scenario-dock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const OVERLAY_OPTIONS: Array<{
  id: GlobeOverlay;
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

export function AtlasShell() {
  const {
    selectedCountrySlug,
    selectedMonth,
    activeOverlay,
    financialSettings,
    scenarios,
    activeScenarioId,
    setSelectedCountry,
    setSelectedMonth,
    setActiveOverlay,
    addStopToActiveScenario,
  } = useAtlasStore();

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
          {/* Left Column: 3D Discovery Globe + Overlays + Country Selector */}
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
                activeStops={activeScenario.stops}
                onSelectCountry={setSelectedCountry}
              />

              {/* 5 Toggleable Non-Restrictive Curiosity Overlays */}
              <div className="mt-4 space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Discovery Lenses (Non-Restrictive)
                </div>
                <div className="flex flex-wrap gap-2">
                  {OVERLAY_OPTIONS.map((opt) => {
                    const active = activeOverlay === opt.id;
                    return (
                      <Button
                        key={opt.id}
                        type="button"
                        size="sm"
                        variant={active ? "default" : "outline"}
                        onClick={() =>
                          setActiveOverlay(active ? "none" : opt.id)
                        }
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </Button>
                    );
                  })}
                </div>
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
              onSelectMonth={setSelectedMonth}
              onAddStop={(slug) =>
                addStopToActiveScenario(slug, selectedMonth)
              }
            />
          </div>
        </div>

        {/* Bottom Multi-Scenario Timeline Dock */}
        <ScenarioDock />
      </main>
    </div>
  );
}
