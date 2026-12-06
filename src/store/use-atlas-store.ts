import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import { STARTER_SCENARIOS } from "@/data/presets";
import { DEFAULT_FINANCIAL_SETTINGS } from "@/lib/telemetry";
import {
  ExportPayloadSchema,
  type FinancialSettings,
  type ScenarioStop,
  type TravelScenario,
} from "@/schemas/atlas";

export type GlobeOverlay =
  | "none"
  | "mastery"
  | "spas"
  | "food"
  | "climate"
  | "cost";

interface AtlasState {
  selectedCountrySlug: string;
  selectedMonth: number;
  activeOverlay: GlobeOverlay;
  financialSettings: FinancialSettings;
  scenarios: TravelScenario[];
  activeScenarioId: string;

  setSelectedCountry: (slug: string) => void;
  setSelectedMonth: (month: number) => void;
  setActiveOverlay: (overlay: GlobeOverlay) => void;
  updateFinancialSettings: (settings: FinancialSettings) => void;

  setActiveScenario: (scenarioId: string) => void;
  createScenario: (name: string) => string;
  duplicateScenario: (sourceId: string, newName?: string) => string | null;
  renameScenario: (scenarioId: string, name: string) => void;
  deleteScenario: (scenarioId: string) => void;

  addStopToActiveScenario: (countrySlug: string, month?: number) => void;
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
      financialSettings: { ...DEFAULT_FINANCIAL_SETTINGS },
      scenarios: cloneStarterScenarios(),
      activeScenarioId: STARTER_SCENARIOS[0].id,

      setSelectedCountry: (slug) => {
        if (COUNTRY_BY_SLUG[slug]) {
          set({ selectedCountrySlug: slug });
        }
      },

      setSelectedMonth: (month) => {
        const clamped = Math.min(12, Math.max(1, Math.round(month)));
        set({ selectedMonth: clamped });
      },

      setActiveOverlay: (overlay) => set({ activeOverlay: overlay }),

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

      addStopToActiveScenario: (countrySlug, month) => {
        const country = COUNTRY_BY_SLUG[countrySlug];
        if (!country) return;
        set((state) => {
          const active = state.scenarios.find(
            (s) => s.id === state.activeScenarioId
          );
          if (!active) return state;
          const lastStop = active.stops[active.stops.length - 1];
          const nextMonth =
            month ??
            (lastStop
              ? ((lastStop.arrivalMonth +
                  Math.max(
                    1,
                    Math.round(
                      lastStop.durationUnit === "months"
                        ? lastStop.durationValue
                        : 1
                    )
                  ) -
                  1) %
                  12) +
                1
              : state.selectedMonth);

          const newStop: ScenarioStop = {
            id: makeId("stop"),
            countrySlug,
            microLocationId: country.microLocations[0]?.id,
            arrivalMonth: nextMonth,
            arrivalYear: lastStop ? lastStop.arrivalYear : 2030,
            durationUnit: "months",
            durationValue: 1,
            repositioningFlightUsd: active.stops.length === 0 ? 2200 : 500,
          };

          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? {
                    ...s,
                    stops: [...s.stops, newStop],
                    updatedAt: new Date().toISOString(),
                  }
                : s
            ),
          };
        });
      },

      updateStopInActiveScenario: (stopId, patch) => {
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  stops: s.stops.map((st) =>
                    st.id === stopId ? { ...st, ...patch } : st
                  ),
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
      },

      removeStopFromActiveScenario: (stopId) => {
        set((state) => ({
          scenarios: state.scenarios.map((s) =>
            s.id === state.activeScenarioId
              ? {
                  ...s,
                  stops: s.stops.filter((st) => st.id !== stopId),
                  updatedAt: new Date().toISOString(),
                }
              : s
          ),
        }));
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
          const updated = [...active.stops];
          const [moved] = updated.splice(fromIndex, 1);
          updated.splice(toIndex, 0, moved);
          return {
            scenarios: state.scenarios.map((s) =>
              s.id === active.id
                ? { ...s, stops: updated, updatedAt: new Date().toISOString() }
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
          financialSettings: { ...DEFAULT_FINANCIAL_SETTINGS },
          scenarios: cloneStarterScenarios(),
          activeScenarioId: STARTER_SCENARIOS[0].id,
        }),
    }),
    {
      name: "meridian-atlas-storage-v1",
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
