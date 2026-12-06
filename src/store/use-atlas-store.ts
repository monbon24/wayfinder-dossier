import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import { STARTER_SCENARIOS } from "@/data/presets";
import type { DiscoveryLens } from "@/lib/discovery";
import {
  DEFAULT_FINANCIAL_SETTINGS,
  cascadeScenarioStops,
  estimateRepositioningFlightUsd,
  stepDurationValue,
} from "@/lib/telemetry";
import {
  ExportPayloadSchema,
  type FinancialSettings,
  type ScenarioStop,
  type TravelScenario,
} from "@/schemas/atlas";

export type GlobeOverlay = "none" | DiscoveryLens;

interface AtlasState {
  selectedCountrySlug: string;
  selectedMonth: number;
  activeOverlay: GlobeOverlay;
  activeLenses: DiscoveryLens[];
  globeFocusTick: number;
  shortlistSlugs: string[];
  financialSettings: FinancialSettings;
  scenarios: TravelScenario[];
  activeScenarioId: string;

  setSelectedCountry: (slug: string) => void;
  focusCountryOnGlobe: (slug: string) => void;
  setSelectedMonth: (month: number) => void;
  setActiveOverlay: (overlay: GlobeOverlay) => void;
  toggleLens: (lens: DiscoveryLens) => void;
  clearLenses: () => void;
  toggleShortlist: (countrySlug: string) => void;
  clearShortlist: () => void;
  updateFinancialSettings: (settings: FinancialSettings) => void;

  setActiveScenario: (scenarioId: string) => void;
  createScenario: (name: string) => string;
  duplicateScenario: (sourceId: string, newName?: string) => string | null;
  renameScenario: (scenarioId: string, name: string) => void;
  deleteScenario: (scenarioId: string) => void;

  setActiveScenarioStart: (month: number, year: number) => void;
  addStopToActiveScenario: (countrySlug: string, month?: number) => void;
  insertStopInActiveScenario: (
    countrySlug: string,
    insertIndex?: number,
    startMonthOverride?: number
  ) => void;
  stepStopDuration: (
    stopId: string,
    delta: number,
    unit: "weeks" | "months"
  ) => void;
  updateStopInActiveScenario: (
    stopId: string,
    patch: Partial<ScenarioStop>
  ) => void;
  removeStopFromActiveScenario: (stopId: string) => void;
  reorderActiveStops: (fromIndex: number, toIndex: number) => void;

  exportStateJson: () => string;
  importStateJson: (raw: string) => { ok: boolean; error?: string };
  resetToDefaults: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

function cloneStarterScenarios(): TravelScenario[] {
  return STARTER_SCENARIOS.map((s) => ({
    ...s,
    stops: s.stops.map((st) => ({ ...st })),
  }));
}

export const useAtlasStore = create<AtlasState>()(
  persist(
    (set, get) => ({
      selectedCountrySlug: "portugal",
      selectedMonth: 3,
      activeOverlay: "none",
      activeLenses: [],
      globeFocusTick: 0,
      shortlistSlugs: [],
      financialSettings: { ...DEFAULT_FINANCIAL_SETTINGS },
      scenarios: cloneStarterScenarios(),
      activeScenarioId: STARTER_SCENARIOS[0].id,

      setSelectedCountry: (slug) => {
        if (COUNTRY_BY_SLUG[slug]) {
          set((state) => ({
            selectedCountrySlug: slug,
            globeFocusTick: state.globeFocusTick + 1,
          }));
        }
      },

      focusCountryOnGlobe: (slug) => {
        if (COUNTRY_BY_SLUG[slug]) {
          set((state) => ({
            selectedCountrySlug: slug,
            globeFocusTick: state.globeFocusTick + 1,
          }));
        }
      },

      setSelectedMonth: (month) => {
        const clamped = Math.min(12, Math.max(1, Math.round(month)));
        set({ selectedMonth: clamped });
      },

      setActiveOverlay: (overlay) =>
        set({
          activeOverlay: overlay,
          activeLenses: overlay === "none" ? [] : [overlay],
        }),

      toggleLens: (lens) =>
        set((state) => {
          const exists = state.activeLenses.includes(lens);
          const next = exists
            ? state.activeLenses.filter((l) => l !== lens)
            : [...state.activeLenses, lens];
          return {
            activeLenses: next,
            activeOverlay: next.length > 0 ? next[next.length - 1] : "none",
          };
        }),

      clearLenses: () => set({ activeLenses: [], activeOverlay: "none" }),

      toggleShortlist: (countrySlug) => {
        if (!COUNTRY_BY_SLUG[countrySlug]) return;
        set((state) => {
          const exists = state.shortlistSlugs.includes(countrySlug);
          return {
            shortlistSlugs: exists
              ? state.shortlistSlugs.filter((s) => s !== countrySlug)
              : [...state.shortlistSlugs, countrySlug],
          };
        });
      },

      clearShortlist: () => set({ shortlistSlugs: [] }),

      updateFinancialSettings: (settings) =>
        set({
          financialSettings: {
            monthlyIncomeCeilingUsd: Math.max(
              500,
              Math.round(settings.monthlyIncomeCeilingUsd)
            ),
            targetMonthlySpendUsd: Math.max(
              500,
              Math.round(settings.targetMonthlySpendUsd)
            ),
          },
        }),

      setActiveScenario: (scenarioId) => set({ activeScenarioId: scenarioId }),

      createScenario: (name) => {
        const id = makeId("scenario");
        const now = new Date().toISOString();
        const newScenario: TravelScenario = {
          id,
          name: name.trim() || "Untitled Scenario",
          stops: [],
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          scenarios: [...state.scenarios, newScenario],
          activeScenarioId: id,
        }));
        return id;
      },

      duplicateScenario: (sourceId, newName) => {
        const source = get().scenarios.find((s) => s.id === sourceId);
        if (!source) return null;
        const id = makeId("scenario");
        const now = new Date().toISOString();
        const copy: TravelScenario = {
          ...source,
          id,
          name: newName?.trim() || `${source.name} (Copy)`,
          stops: source.stops.map((st) => ({ ...st, id: makeId("stop") })),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          scenarios: [...state.scenarios, copy],
          activeScenarioId: id,
        }));
        return id;
      },

      renameScenario: (scenarioId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === scenarioId
              ? { ...s, name: trimmed, updatedAt: new Date().toISOString() }
              : s
          ),
        }));
      },

      deleteScenario: (scenarioId) => {
        set((state) => {
          if (state.scenarios.length <= 1) return state;
          const remaining = state.scenarios.filter((s) => s.id !== scenarioId);
          const nextActive =
            state.activeScenarioId === scenarioId
              ? remaining[0].id
              : state.activeScenarioId;
          return { scenarios: remaining, activeScenarioId: nextActive };
        });
      },

      setActiveScenarioStart: (month, year) => {
        const clampedMonth = Math.min(12, Math.max(1, Math.round(month)));
        const clampedYear = Math.min(2045, Math.max(2026, Math.round(year)));
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  stops: cascadeScenarioStops(s.stops, {
                    month: clampedMonth,
                    year: clampedYear,
                  }),
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
      },

      addStopToActiveScenario: (countrySlug, month) => {
        get().insertStopInActiveScenario(countrySlug, undefined, month);
      },

      insertStopInActiveScenario: (
        countrySlug,
        insertIndex,
        startMonthOverride
      ) => {
        const country = COUNTRY_BY_SLUG[countrySlug];
        if (!country) return;
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active) return state;

          const clampedIdx =
            insertIndex === undefined
              ? active.stops.length
              : Math.max(0, Math.min(insertIndex, active.stops.length));

          const anchor =
            active.stops.length > 0
              ? {
                  month: active.stops[0].arrivalMonth,
                  year: active.stops[0].arrivalYear,
                }
              : {
                  month: startMonthOverride ?? state.selectedMonth,
                  year: 2030,
                };

          const prevStop = clampedIdx > 0 ? active.stops[clampedIdx - 1] : null;
          const estimatedFlight = estimateRepositioningFlightUsd(
            prevStop?.countrySlug ?? null,
            countrySlug,
            COUNTRY_BY_SLUG
          );

          const newStop: ScenarioStop = {
            id: makeId("stop"),
            countrySlug,
            microLocationId: country.microLocations[0]?.id,
            arrivalMonth: anchor.month,
            arrivalYear: anchor.year,
            durationUnit: "months",
            durationValue: 1,
            repositioningFlightUsd: estimatedFlight,
          };

          const nextRaw = [...active.stops];
          nextRaw.splice(clampedIdx, 0, newStop);
          const cascaded = cascadeScenarioStops(nextRaw, anchor);

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? {
                    ...s,
                    stops: cascaded,
                    updatedAt: new Date().toISOString(),
                  }
                : s
            ),
          };
        });
      },

      stepStopDuration: (stopId, delta, unit) => {
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active || active.stops.length === 0) return state;

          const updated = active.stops.map((st) => {
            if (st.id !== stopId) return st;
            const stepped = stepDurationValue(st, delta, unit);
            return { ...st, ...stepped };
          });
          const anchor = {
            month: updated[0].arrivalMonth,
            year: updated[0].arrivalYear,
          };
          const cascaded = cascadeScenarioStops(updated, anchor);

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? {
                    ...s,
                    stops: cascaded,
                    updatedAt: new Date().toISOString(),
                  }
                : s
            ),
          };
        });
      },

      updateStopInActiveScenario: (stopId, patch) => {
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active) return state;

          const stopIdx = active.stops.findIndex((st) => st.id === stopId);
          if (stopIdx === -1) return state;

          const rawUpdated = active.stops.map((st) =>
            st.id === stopId ? { ...st, ...patch } : st
          );

          const affectsTiming =
            patch.arrivalMonth !== undefined ||
            patch.arrivalYear !== undefined ||
            patch.durationValue !== undefined ||
            patch.durationUnit !== undefined;

          let finalStops = rawUpdated;
          if (affectsTiming && rawUpdated.length > 0) {
            if (
              stopIdx > 0 &&
              (patch.arrivalMonth !== undefined ||
                patch.arrivalYear !== undefined)
            ) {
              const tail = cascadeScenarioStops(rawUpdated.slice(stopIdx), {
                month: rawUpdated[stopIdx].arrivalMonth,
                year: rawUpdated[stopIdx].arrivalYear,
              });
              finalStops = [...rawUpdated.slice(0, stopIdx), ...tail];
            } else {
              finalStops = cascadeScenarioStops(rawUpdated, {
                month: rawUpdated[0].arrivalMonth,
                year: rawUpdated[0].arrivalYear,
              });
            }
          }

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? {
                    ...s,
                    stops: finalStops,
                    updatedAt: new Date().toISOString(),
                  }
                : s
            ),
          };
        });
      },

      removeStopFromActiveScenario: (stopId) => {
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active) return state;

          const anchor =
            active.stops.length > 0
              ? {
                  month: active.stops[0].arrivalMonth,
                  year: active.stops[0].arrivalYear,
                }
              : undefined;
          const remaining = active.stops.filter((st) => st.id !== stopId);
          const cascaded = cascadeScenarioStops(remaining, anchor);

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? {
                    ...s,
                    stops: cascaded,
                    updatedAt: new Date().toISOString(),
                  }
                : s
            ),
          };
        });
      },

      reorderActiveStops: (fromIndex, toIndex) => {
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active) return state;
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= active.stops.length ||
            toIndex >= active.stops.length ||
            fromIndex === toIndex
          ) {
            return state;
          }
          const anchor = {
            month: active.stops[0].arrivalMonth,
            year: active.stops[0].arrivalYear,
          };
          const updated = [...active.stops];
          const [moved] = updated.splice(fromIndex, 1);
          updated.splice(toIndex, 0, moved);
          const cascaded = cascadeScenarioStops(updated, anchor);

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? { ...s, stops: cascaded, updatedAt: new Date().toISOString() }
                : s
            ),
          };
        });
      },

      exportStateJson: () => {
        const state = get();
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            financialSettings: state.financialSettings,
            scenarios: state.scenarios,
            shortlistSlugs: state.shortlistSlugs,
          },
          null,
          2
        );
      },

      importStateJson: (raw) => {
        try {
          const parsedJson = JSON.parse(raw);
          const validated = ExportPayloadSchema.safeParse(parsedJson);
          if (!validated.success) {
            return {
              ok: false,
              error: "Invalid scenario JSON structure.",
            };
          }
          set({
            financialSettings: validated.data.financialSettings,
            scenarios: validated.data.scenarios,
            activeScenarioId: validated.data.scenarios[0].id,
            shortlistSlugs: validated.data.shortlistSlugs ?? [],
          });
          return { ok: true };
        } catch {
          return { ok: false, error: "Malformed JSON input." };
        }
      },

      resetToDefaults: () =>
        set({
          selectedCountrySlug: "portugal",
          selectedMonth: 3,
          activeOverlay: "none",
          activeLenses: [],
          globeFocusTick: 0,
          shortlistSlugs: [],
          financialSettings: { ...DEFAULT_FINANCIAL_SETTINGS },
          scenarios: cloneStarterScenarios(),
          activeScenarioId: STARTER_SCENARIOS[0].id,
        }),
    }),
    {
      name: "wayfinder-dossier-storage-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? window.localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
      ),
    }
  )
);
