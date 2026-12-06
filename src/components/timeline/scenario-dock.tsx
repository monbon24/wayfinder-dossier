"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import {
  MONTH_NAMES,
  evaluateRollingSchengen180,
  evaluateScenarioTelemetry,
  formatUsd,
} from "@/lib/telemetry";
import { useAtlasStore } from "@/store/use-atlas-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function ScenarioDock() {
  const {
    scenarios,
    activeScenarioId,
    financialSettings,
    setActiveScenario,
    createScenario,
    duplicateScenario,
    renameScenario,
    deleteScenario,
    updateStopInActiveScenario,
    removeStopFromActiveScenario,
    reorderActiveStops,
    setSelectedCountry,
    exportStateJson,
    importStateJson,
  } = useAtlasStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);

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

  const handleExport = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meridian-atlas-scenarios.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importStateJson(text);
    setImportFeedback(
      res.ok ? "Scenarios imported." : res.error || "Import failed."
    );
    e.target.value = "";
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#121822] p-5 shadow-xl">
      {/* Header & Scenario Switcher */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-slate-50">
            Multi-Scenario Timeline Builder
          </h2>
          <p className="text-xs text-slate-400">
            Compare unlimited timeline branches; drag stops or use arrow buttons
            to reorder. High-spend hubs never block edits.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              createScenario(`Scenario ${scenarios.length + 1}`)
            }
          >
            <Plus className="h-4 w-4" />
            New Scenario
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => duplicateScenario(activeScenario.id)}
          >
            <Copy className="h-4 w-4" />
            Duplicate
          </Button>
          <Button type="button" variant="outline" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Import JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Import scenarios JSON file"
          />
        </div>
      </div>

      {importFeedback && (
        <div className="mt-3 rounded-lg border border-white/10 bg-[#0A0E14] px-3 py-2 font-mono text-xs text-[#E3C78F]">
          {importFeedback}
        </div>
      )}

      {/* Scenario Selector Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {scenarios.map((sc) => {
          const isActive = sc.id === activeScenario.id;
          return (
            <Button
              key={sc.id}
              type="button"
              variant={isActive ? "default" : "outline"}
              onClick={() => {
                setEditingName(null);
                setActiveScenario(sc.id);
              }}
            >
              {sc.name}
            </Button>
          );
        })}
      </div>

      {/* Rename / Delete Active Scenario */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {editingName !== null ? (
            <>
              <Input
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                aria-label="Scenario name"
                className="max-w-md"
              />
              <Button
                type="button"
                onClick={() => {
                  renameScenario(activeScenario.id, editingName);
                  setEditingName(null);
                }}
              >
                Save Name
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditingName(activeScenario.name)}
              className="text-xs text-slate-300"
            >
              Rename &ldquo;{activeScenario.name}&rdquo;
            </Button>
          )}
        </div>

        {scenarios.length > 1 && (
          <Button
            type="button"
            variant="destructive"
            onClick={() => deleteScenario(activeScenario.id)}
          >
            <Trash2 className="h-4 w-4" />
            Delete Scenario
          </Button>
        )}
      </div>

      {/* Scenario Telemetry Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#0A0E14] p-3">
          <div className="font-mono text-[11px] uppercase text-slate-400">
            Running Blended Avg
          </div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-slate-100">
            {formatUsd(telemetry.blendedMonthlySpendUsd)}/mo
          </div>
          <div
            className={`font-mono text-xs ${
              telemetry.targetSpendDeltaUsd <= 0
                ? "text-[#34D399]"
                : "text-[#F59E0B]"
            }`}
          >
            {telemetry.targetSpendDeltaUsd <= 0
              ? `${formatUsd(Math.abs(telemetry.targetSpendDeltaUsd))} under ${formatUsd(financialSettings.targetMonthlySpendUsd)} target`
              : `+${formatUsd(telemetry.targetSpendDeltaUsd)} over ${formatUsd(financialSettings.targetMonthlySpendUsd)} target`}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0A0E14] p-3">
          <div className="font-mono text-[11px] uppercase text-slate-400">
            Cumulative Banked Surplus
          </div>
          <div
            className={`mt-0.5 font-mono text-xl font-semibold ${
              telemetry.cumulativeBankedSurplusUsd >= 0
                ? "text-[#34D399]"
                : "text-red-400"
            }`}
          >
            {telemetry.cumulativeBankedSurplusUsd >= 0 ? "+" : ""}
            {formatUsd(telemetry.cumulativeBankedSurplusUsd)}
          </div>
          <div className="font-mono text-xs text-slate-400">
            Across {telemetry.totalMonths} mo ({telemetry.totalDays}d) vs.{" "}
            {formatUsd(financialSettings.monthlyIncomeCeilingUsd)}/mo
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0A0E14] p-3">
          <div className="font-mono text-[11px] uppercase text-slate-400">
            Total Flights + Living
          </div>
          <div className="mt-0.5 font-mono text-xl font-semibold text-slate-100">
            {formatUsd(telemetry.totalSpendWithFlightsUsd)}
          </div>
          <div className="font-mono text-xs text-slate-400">
            Flights: {formatUsd(telemetry.totalFlightSpendUsd)}
          </div>
        </div>

        <div
          className={`rounded-xl border p-3 ${
            schengen.isOverLimit
              ? "border-red-400/50 bg-red-500/10"
              : "border-white/10 bg-[#0A0E14]"
          }`}
        >
          <div className="font-mono text-[11px] uppercase text-slate-400">
            Rolling 180-Day Schengen Peak
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono text-xl font-semibold text-slate-100">
            <span>{schengen.peakSchengenDaysIn180} / 90d</span>
            {schengen.isOverLimit ? (
              <AlertTriangle className="h-4 w-4 text-red-400" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
            )}
          </div>
          <div className="font-mono text-xs text-slate-400">
            {schengen.isOverLimit
              ? `Non-Schengen hubs: ${schengen.suggestedNonSchengenHubs.join(", ")}`
              : `${schengen.totalNonSchengenDays}d non-Schengen buffer`}
          </div>
        </div>
      </div>

      {/* Stop Cards */}
      {activeScenario.stops.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
          No stops in this scenario yet. Select any country above and click{" "}
          <strong className="text-[#E3C78F]">+ Add Stop to Scenario</strong>.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {activeScenario.stops.map((stop, idx) => {
            const stopMetrics = telemetry.stops[idx];
            const country = COUNTRY_BY_SLUG[stop.countrySlug];
            if (!country || !stopMetrics) return null;

            const isExceeding = schengen.exceedingStopIds.includes(stop.id);

            return (
              <Card
                key={stop.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) {
                    reorderActiveStops(dragIndex, idx);
                  }
                  setDragIndex(null);
                }}
                className={`p-4 transition-colors ${
                  isExceeding ? "border-red-400/50" : "border-white/10"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="champagne" className="font-mono">
                        Stop #{idx + 1}
                      </Badge>
                      <Badge
                        variant={
                          country.visa.isSchengen ? "amber" : "emerald"
                        }
                        className="font-mono"
                      >
                        {country.visa.isSchengen ? "Schengen" : "Non-Schengen"}
                      </Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCountry(country.slug)}
                      className="mt-1.5 min-h-[44px] text-left font-serif text-xl text-slate-50 hover:text-[#C9A96E]"
                    >
                      {country.name}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${country.name} earlier`}
                      disabled={idx === 0}
                      onClick={() => reorderActiveStops(idx, idx - 1)}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${country.name} later`}
                      disabled={idx === activeScenario.stops.length - 1}
                      onClick={() => reorderActiveStops(idx, idx + 1)}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${country.name}`}
                      onClick={() => removeStopFromActiveScenario(stop.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>

                {/* Editable Month, Duration & Repositioning Flight */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase text-slate-400">
                      Arrival Month
                    </span>
                    <select
                      aria-label={`Arrival month for ${country.name}`}
                      value={stop.arrivalMonth}
                      onChange={(e) =>
                        updateStopInActiveScenario(stop.id, {
                          arrivalMonth: Number(e.target.value),
                        })
                      }
                      className="min-h-[44px] w-full rounded-lg border border-white/15 bg-[#0A0E14] px-2.5 text-slate-100"
                    >
                      {MONTH_NAMES.map((mName, mIdx) => (
                        <option key={mName} value={mIdx + 1}>
                          {mName} {stop.arrivalYear}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-mono text-[10px] uppercase text-slate-400">
                      Duration ({stop.durationUnit})
                    </span>
                    <div className="flex gap-1">
                      <Input
                        type="number"
                        min={1}
                        max={24}
                        aria-label={`Duration value for ${country.name}`}
                        value={stop.durationValue}
                        onChange={(e) =>
                          updateStopInActiveScenario(stop.id, {
                            durationValue: Math.max(
                              1,
                              Number(e.target.value) || 1
                            ),
                          })
                        }
                        className="font-mono"
                      />
                      <select
                        aria-label={`Duration unit for ${country.name}`}
                        value={stop.durationUnit}
                        onChange={(e) =>
                          updateStopInActiveScenario(stop.id, {
                            durationUnit: e.target.value as "weeks" | "months",
                          })
                        }
                        className="min-h-[44px] rounded-lg border border-white/15 bg-[#0A0E14] px-2 text-xs text-slate-200"
                      >
                        <option value="months">mo</option>
                        <option value="weeks">wk</option>
                      </select>
                    </div>
                  </label>
                </div>

                <div className="mt-2">
                  <label className="space-y-1 text-xs">
                    <span className="font-mono text-[10px] uppercase text-slate-400">
                      Repositioning Flight USD
                    </span>
                    <Input
                      type="number"
                      min={0}
                      step={50}
                      aria-label={`Flight cost for ${country.name}`}
                      value={stop.repositioningFlightUsd}
                      onChange={(e) =>
                        updateStopInActiveScenario(stop.id, {
                          repositioningFlightUsd: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        })
                      }
                      className="font-mono"
                    />
                  </label>
                </div>

                {/* 4-Category Monthly Cost Breakdown */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg border border-white/10 bg-[#0A0E14] p-2.5 font-mono text-[11px] text-slate-300">
                  <div>Lodging: {formatUsd(stopMetrics.lodgingUsd)}</div>
                  <div>Dining: {formatUsd(stopMetrics.foodUsd)}</div>
                  <div>Spas: {formatUsd(stopMetrics.spasUsd)}</div>
                  <div>Workshops: {formatUsd(stopMetrics.workshopsUsd)}</div>
                  <div className="col-span-2 mt-1 flex items-center justify-between border-t border-white/10 pt-1.5">
                    <span className="text-slate-400">
                      Monthly ({stopMetrics.durationDays}d):
                    </span>
                    <span
                      className={
                        stopMetrics.isAboveTargetSpend
                          ? "font-semibold text-[#F59E0B]"
                          : "font-semibold text-[#34D399]"
                      }
                    >
                      {formatUsd(stopMetrics.monthlySpendUsd)}/mo
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
