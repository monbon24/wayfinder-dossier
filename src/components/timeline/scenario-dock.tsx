"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  GripVertical,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ALL_COUNTRIES, COUNTRY_BY_SLUG } from "@/data/countries";
import { isoCodeToFlag } from "@/lib/discovery";
import {
  MONTH_NAMES,
  evaluateRollingSchengen180,
  evaluateScenarioTelemetry,
  formatUsd,
  getBaselineMonthlySpend,
  getSmartInsertSuggestions,
} from "@/lib/telemetry";
import { useAtlasStore } from "@/store/use-atlas-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ScenarioDock() {
  const {
    scenarios,
    activeScenarioId,
    selectedMonth,
    shortlistSlugs,
    financialSettings,
    setActiveScenario,
    createScenario,
    duplicateScenario,
    renameScenario,
    deleteScenario,
    setActiveScenarioStart,
    insertStopInActiveScenario,
    stepStopDuration,
    updateStopInActiveScenario,
    removeStopFromActiveScenario,
    reorderActiveStops,
    toggleShortlist,
    clearShortlist,
    setSelectedCountry,
    exportStateJson,
    importStateJson,
  } = useAtlasStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [shortlistOpen, setShortlistOpen] = useState(true);
  const [insertPickerIndex, setInsertPickerIndex] = useState<number | null>(
    null
  );
  const [manualInsertSlug, setManualInsertSlug] = useState<string>(
    ALL_COUNTRIES[0].slug
  );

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

  const smartInsert = useMemo(() => {
    if (insertPickerIndex === null) return null;
    return getSmartInsertSuggestions(
      activeScenario.stops,
      insertPickerIndex,
      COUNTRY_BY_SLUG,
      shortlistSlugs,
      selectedMonth
    );
  }, [insertPickerIndex, activeScenario.stops, shortlistSlugs, selectedMonth]);

  const startMonth = activeScenario.stops[0]?.arrivalMonth ?? selectedMonth;
  const startYear = activeScenario.stops[0]?.arrivalYear ?? 2030;

  const handleExport = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wayfinder-dossier-scenarios.json";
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

  const handleSlotDrop = (
    e: React.DragEvent,
    targetInsertIndex: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const countrySlug = e.dataTransfer.getData("application/x-meridian-country");
    if (countrySlug) {
      insertStopInActiveScenario(countrySlug, targetInsertIndex);
      setDragIndex(null);
      return;
    }
    const stopIdxRaw = e.dataTransfer.getData("application/x-meridian-stop-index");
    const parsedFrom =
      stopIdxRaw !== "" ? Number(stopIdxRaw) : dragIndex;
    if (parsedFrom !== null && !Number.isNaN(parsedFrom)) {
      const adjustedTarget =
        parsedFrom < targetInsertIndex
          ? targetInsertIndex - 1
          : targetInsertIndex;
      reorderActiveStops(parsedFrom, adjustedTarget);
    }
    setDragIndex(null);
  };

  return (
    <section
      aria-label="Multi-Scenario Timeline Builder"
      className="rounded-2xl border border-white/10 bg-[#121822] p-5 shadow-xl"
    >
      {/* Header & Scenario Switcher */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-slate-50">
            Multi-Scenario Timeline Builder
          </h2>
          <p className="text-xs text-slate-400">
            Drag destinations or stop cards, step durations inline, and use +
            nodes for visa-reset hops. All dates, climate, and Schengen counters
            cascade automatically.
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

      {/* Scenario Selector Pills & Scenario Start Anchor */}
      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {scenarios.map((sc) => {
            const isActive = sc.id === activeScenario.id;
            return (
              <Button
                key={sc.id}
                type="button"
                variant={isActive ? "default" : "outline"}
                onClick={() => {
                  setEditingName(null);
                  setInsertPickerIndex(null);
                  setActiveScenario(sc.id);
                }}
              >
                {sc.name}
              </Button>
            );
          })}
        </div>

        {/* Cascading Scenario Start Month / Year */}
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0A0E14] px-3 py-1.5">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Start:
          </span>
          <select
            aria-label="Scenario Start Month"
            value={startMonth}
            onChange={(e) =>
              setActiveScenarioStart(Number(e.target.value), startYear)
            }
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#121822] px-2.5 font-mono text-xs text-slate-100"
          >
            {MONTH_NAMES.map((mName, mIdx) => (
              <option key={mName} value={mIdx + 1}>
                {mName}
              </option>
            ))}
          </select>
          <select
            aria-label="Scenario Start Year"
            value={startYear}
            onChange={(e) =>
              setActiveScenarioStart(startMonth, Number(e.target.value))
            }
            className="min-h-[44px] rounded-lg border border-white/15 bg-[#121822] px-2.5 font-mono text-xs text-slate-100"
          >
            {Array.from({ length: 12 }, (_, idx) => 2026 + idx).map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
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

      {/* Collapsible Shortlist Tray */}
      <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0E14] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={shortlistOpen}
            onClick={() => setShortlistOpen((prev) => !prev)}
            className="font-mono text-xs text-[#E3C78F]"
          >
            <Star className="h-4 w-4" />
            <span>Shortlist Tray ({shortlistSlugs.length})</span>
            {shortlistOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </Button>

          {shortlistSlugs.length > 0 && shortlistOpen && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearShortlist}
              className="font-mono text-xs text-slate-400"
            >
              Clear Tray
            </Button>
          )}
        </div>

        {shortlistOpen && (
          <div className="mt-2">
            {shortlistSlugs.length === 0 ? (
              <p className="font-mono text-xs text-slate-400">
                Star destinations in Discovery Lenses, Globe Pin Popover, or a
                Country Dossier to park contenders here and drop them into any
                scenario.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {shortlistSlugs.map((slug) => {
                  const c = COUNTRY_BY_SLUG[slug];
                  if (!c) return null;
                  const climate =
                    c.climateByMonth.find((m) => m.month === selectedMonth) ??
                    c.climateByMonth[0];
                  return (
                    <div
                      key={slug}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          "application/x-meridian-country",
                          slug
                        );
                        e.dataTransfer.effectAllowed = "copy";
                      }}
                      className="flex items-center gap-1 rounded-lg border border-[#C9A96E]/35 bg-[#121822] pl-2.5 pr-1"
                    >
                      <button
                        type="button"
                        aria-label={`Inspect shortlisted ${c.name}`}
                        onClick={() => setSelectedCountry(slug)}
                        className="min-h-[44px] py-1 text-left"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-100">
                          <span>{isoCodeToFlag(c.isoCode)}</span>
                          <span>{c.name}</span>
                          <span className="font-mono text-[10px] text-[#E3C78F]">
                            {c.isoCode}
                          </span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {formatUsd(getBaselineMonthlySpend(c))}/mo ·{" "}
                          {climate.avgHighF}°F
                        </div>
                      </button>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={`Append shortlisted ${c.name} to scenario`}
                        onClick={() => insertStopInActiveScenario(slug)}
                        className="px-2 font-mono text-xs text-[#34D399]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Remove ${c.name} from shortlist`}
                        onClick={() => toggleShortlist(slug)}
                      >
                        <X className="h-3.5 w-3.5 text-slate-400" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Horizontal / Stacked Cascading Timeline Track (Drop Target) */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          const countrySlug = e.dataTransfer.getData(
            "application/x-meridian-country"
          );
          if (countrySlug) {
            e.preventDefault();
            insertStopInActiveScenario(countrySlug);
          }
        }}
        className="mt-5"
      >
        {activeScenario.stops.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-slate-400">
            <div>
              No stops in this scenario yet. Drag a destination here, click{" "}
              <strong className="text-[#E3C78F]">+ Add Stop</strong>, or use the
              Smart Insert node below.
            </div>
            <Button
              type="button"
              variant="outline"
              aria-label="Insert stop at position 1"
              onClick={() => setInsertPickerIndex(0)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleSlotDrop(e, 0)}
            >
              <Plus className="h-4 w-4 text-[#C9A96E]" />
              Smart Insert First Stop
            </Button>
          </div>
        ) : (
          <div className="atlas-scrollbar flex flex-col gap-3 lg:flex-row lg:items-stretch lg:overflow-x-auto lg:pb-3">
            {activeScenario.stops.map((stop, idx) => {
              const stopMetrics = telemetry.stops[idx];
              const country = COUNTRY_BY_SLUG[stop.countrySlug];
              if (!country || !stopMetrics) return null;

              const isExceeding = schengen.exceedingStopIds.includes(stop.id);
              const nextInsertIndex = idx + 1;
              const isPickerAfterOpen = insertPickerIndex === nextInsertIndex;

              return (
                <div
                  key={stop.id}
                  className="flex flex-col gap-2 lg:flex-row lg:items-stretch"
                >
                  <motion.div
                    layout
                    transition={{ duration: 0.18 }}
                    draggable
                    onDragStart={(e) => {
                      setDragIndex(idx);
                      const dt = (e as unknown as React.DragEvent).dataTransfer;
                      if (dt) {
                        dt.setData(
                          "application/x-meridian-stop-index",
                          String(idx)
                        );
                        dt.effectAllowed = "move";
                      }
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const extSlug = e.dataTransfer.getData(
                        "application/x-meridian-country"
                      );
                      if (extSlug) {
                        e.preventDefault();
                        e.stopPropagation();
                        insertStopInActiveScenario(extSlug, idx);
                        setDragIndex(null);
                        return;
                      }
                      const fromRaw = e.dataTransfer.getData(
                        "application/x-meridian-stop-index"
                      );
                      const fromIdx =
                        fromRaw !== "" ? Number(fromRaw) : dragIndex;
                      if (
                        fromIdx !== null &&
                        !Number.isNaN(fromIdx) &&
                        fromIdx !== idx
                      ) {
                        e.preventDefault();
                        e.stopPropagation();
                        reorderActiveStops(fromIdx, idx);
                      }
                      setDragIndex(null);
                    }}
                    className={`flex flex-col justify-between rounded-xl border bg-[#0A0E14] p-4 shadow-md transition-colors lg:w-[330px] lg:shrink-0 ${
                      isExceeding
                        ? "border-red-400/60"
                        : "border-white/10 hover:border-[#C9A96E]/40"
                    }`}
                  >
                    <div>
                      {/* Stop Header Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <GripVertical
                            className="h-4 w-4 cursor-grab text-slate-500"
                            aria-hidden="true"
                          />
                          <Badge variant="champagne" className="font-mono">
                            #{idx + 1} · {MONTH_NAMES[stop.arrivalMonth - 1]}{" "}
                            {stop.arrivalYear}
                          </Badge>
                          <Badge
                            variant={
                              country.visa.isSchengen
                                ? stopMetrics.runningSchengenDaysIn180 > 90
                                  ? "coral"
                                  : "amber"
                                : "emerald"
                            }
                            className="font-mono text-[10px]"
                          >
                            {country.visa.isSchengen
                              ? `Schengen (${stopMetrics.runningSchengenDaysIn180}/90d)`
                              : "Non-Schengen"}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-0.5">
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
                            onClick={() =>
                              removeStopFromActiveScenario(stop.id)
                            }
                          >
                            <Trash2 className="h-4 w-4 text-red-400" />
                          </Button>
                        </div>
                      </div>

                      {/* Destination Heading & Live Cascaded Climate Pill */}
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCountry(country.slug)}
                          className="min-h-[44px] text-left font-serif text-xl text-slate-50 hover:text-[#C9A96E]"
                        >
                          {isoCodeToFlag(country.isoCode)} {country.name}
                        </button>
                        <Badge
                          variant="default"
                          className="shrink-0 font-mono text-[10px]"
                        >
                          {stopMetrics.climateHighF}°/
                          {stopMetrics.climateLowF}°F ·{" "}
                          {stopMetrics.climateRainDays}d
                        </Badge>
                      </div>

                      {/* Inline Duration Stepper Bar */}
                      <div className="mt-3 rounded-lg border border-white/10 bg-[#121822]/70 p-2">
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                          <span className="uppercase text-slate-400">
                            Stay Duration
                          </span>
                          <span className="font-semibold text-[#E3C78F]">
                            {stop.durationValue}{" "}
                            {stop.durationUnit === "months" ? "mo" : "wk"} ·{" "}
                            {stopMetrics.durationDays}d
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Decrease ${country.name} stay by 1 month`}
                            onClick={() =>
                              stepStopDuration(stop.id, -1, "months")
                            }
                            className="px-1.5 font-mono text-xs"
                          >
                            -1m
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Decrease ${country.name} stay by 2 weeks`}
                            onClick={() =>
                              stepStopDuration(stop.id, -2, "weeks")
                            }
                            className="px-1.5 font-mono text-xs"
                          >
                            -2w
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Increase ${country.name} stay by 2 weeks`}
                            onClick={() =>
                              stepStopDuration(stop.id, 2, "weeks")
                            }
                            className="px-1.5 font-mono text-xs"
                          >
                            +2w
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            aria-label={`Increase ${country.name} stay by 1 month`}
                            onClick={() =>
                              stepStopDuration(stop.id, 1, "months")
                            }
                            className="px-1.5 font-mono text-xs"
                          >
                            +1m
                          </Button>
                        </div>
                      </div>

                      {/* Repositioning Flight Cost */}
                      <div className="mt-2">
                        <label className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[10px] uppercase text-slate-400">
                            Flight USD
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
                            className="w-28 font-mono text-right"
                          />
                        </label>
                      </div>
                    </div>

                    {/* 4-Category Monthly Cost Breakdown */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg border border-white/10 bg-[#121822]/50 p-2.5 font-mono text-[11px] text-slate-300">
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
                  </motion.div>

                  {/* Smart "+" Insertion Connector Node (between & at end of stops) */}
                  <div className="flex items-center justify-center">
                    <Button
                      type="button"
                      size="icon"
                      variant={isPickerAfterOpen ? "default" : "outline"}
                      aria-label={`Insert stop at position ${nextInsertIndex + 1}`}
                      onClick={() =>
                        setInsertPickerIndex(
                          isPickerAfterOpen ? null : nextInsertIndex
                        )
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleSlotDrop(e, nextInsertIndex)}
                      className="rounded-full border-dashed border-[#C9A96E]/45"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Smart "+" Quick-Insert Panel */}
      {smartInsert && insertPickerIndex !== null && (
        <div
          role="region"
          aria-label={`Quick insert suggestions for slot ${insertPickerIndex + 1}`}
          className="mt-4 space-y-3 rounded-xl border border-[#C9A96E]/45 bg-[#0A0E14] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[#E3C78F]">
                Insert at Position #{insertPickerIndex + 1} ·{" "}
                {MONTH_NAMES[smartInsert.slotArrivalMonth - 1]}{" "}
                {smartInsert.slotArrivalYear}
              </span>
              <Badge
                variant={smartInsert.needsSchengenReset ? "amber" : "emerald"}
                className="font-mono text-[11px]"
              >
                Trailing Schengen: {smartInsert.precedingSchengenDays}/90d
              </Badge>
              {smartInsert.needsSchengenReset && (
                <Badge variant="amber" className="font-mono text-[11px]">
                  Non-Schengen Visa Reset Suggested
                </Badge>
              )}
            </div>

            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Close smart insert picker"
              onClick={() => setInsertPickerIndex(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {smartInsert.shortlisted.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#E3C78F]">
                From Shortlist Tray
              </div>
              <div className="flex flex-wrap gap-2">
                {smartInsert.shortlisted.map((opt) => (
                  <Button
                    key={`sl-${opt.country.slug}`}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      insertStopInActiveScenario(
                        opt.country.slug,
                        insertPickerIndex
                      );
                      setInsertPickerIndex(null);
                    }}
                    className="h-auto flex-col items-start gap-0.5 py-2 text-left"
                  >
                    <span className="font-medium text-slate-100">
                      {isoCodeToFlag(opt.country.isoCode)} {opt.country.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {formatUsd(opt.monthlySpendUsd)}/mo · +
                      {formatUsd(opt.estimatedFlightUsd)} flight ·{" "}
                      {opt.climateHighF}°F
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#34D399]">
                {smartInsert.needsSchengenReset
                  ? "Recommended Visa-Reset Hubs (Non-Schengen)"
                  : "Non-Schengen Buffer Options"}
              </div>
              <div className="flex flex-wrap gap-2">
                {smartInsert.visaReset.map((opt) => (
                  <Button
                    key={`vr-${opt.country.slug}`}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      insertStopInActiveScenario(
                        opt.country.slug,
                        insertPickerIndex
                      );
                      setInsertPickerIndex(null);
                    }}
                    className="h-auto flex-col items-start gap-0.5 border-[#34D399]/30 py-2 text-left"
                  >
                    <span className="font-medium text-slate-100">
                      {isoCodeToFlag(opt.country.isoCode)} {opt.country.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {opt.reason} · {formatUsd(opt.monthlySpendUsd)}/mo · +
                      {formatUsd(opt.estimatedFlightUsd)}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Nearby Regional Hops &amp; Quick Add
              </div>
              <div className="flex flex-wrap gap-2">
                {smartInsert.nearby.map((opt) => (
                  <Button
                    key={`nb-${opt.country.slug}`}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      insertStopInActiveScenario(
                        opt.country.slug,
                        insertPickerIndex
                      );
                      setInsertPickerIndex(null);
                    }}
                    className="h-auto flex-col items-start gap-0.5 py-2 text-left"
                  >
                    <span className="font-medium text-slate-100">
                      {isoCodeToFlag(opt.country.isoCode)} {opt.country.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {opt.reason} · {formatUsd(opt.monthlySpendUsd)}/mo · +
                      {formatUsd(opt.estimatedFlightUsd)}
                    </span>
                  </Button>
                ))}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2 pt-1">
                <select
                  aria-label="Choose any country to insert"
                  value={manualInsertSlug}
                  onChange={(e) => setManualInsertSlug(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-white/15 bg-[#121822] px-2.5 font-mono text-xs text-slate-100"
                >
                  {ALL_COUNTRIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name} ({c.isoCode})
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    insertStopInActiveScenario(
                      manualInsertSlug,
                      insertPickerIndex
                    );
                    setInsertPickerIndex(null);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Insert Selected
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
