import { describe, it, expect, beforeEach } from "vitest";
import { useAtlasStore } from "@/store/use-atlas-store";

describe("The Meridian Atlas — Zustand Multi-Scenario Store & JSON Export/Import", () => {
  beforeEach(() => {
    window.localStorage.clear();
    useAtlasStore.getState().resetToDefaults();
  });

  it("supports creating, duplicating, renaming, reordering stops, and exporting/importing JSON", () => {
    const store = useAtlasStore.getState();
    expect(store.scenarios.length).toBeGreaterThanOrEqual(2);

    const initialId = store.activeScenarioId;
    const dupId = store.duplicateScenario(initialId, "Scenario Copy");
    expect(dupId).toBeTruthy();
    expect(useAtlasStore.getState().activeScenarioId).toBe(dupId);

    store.renameScenario(dupId!, "Europe Slow-Track B");
    const renamed = useAtlasStore
      .getState()
      .scenarios.find((s) => s.id === dupId);
    expect(renamed?.name).toBe("Europe Slow-Track B");

    const countBefore = renamed?.stops.length ?? 0;
    store.addStopToActiveScenario("japan");
    const afterAdd = useAtlasStore
      .getState()
      .scenarios.find((s) => s.id === dupId);
    expect(afterAdd?.stops.length).toBe(countBefore + 1);

    const firstId = afterAdd!.stops[0].id;
    const secondId = afterAdd!.stops[1].id;
    store.reorderActiveStops(0, 1);
    const afterReorder = useAtlasStore
      .getState()
      .scenarios.find((s) => s.id === dupId);
    expect(afterReorder!.stops[0].id).toBe(secondId);
    expect(afterReorder!.stops[1].id).toBe(firstId);

    // Financial override
    store.updateFinancialSettings({
      monthlyIncomeCeilingUsd: 12000,
      targetMonthlySpendUsd: 7500,
    });
    expect(
      useAtlasStore.getState().financialSettings.monthlyIncomeCeilingUsd
    ).toBe(12000);

    // JSON Export & Import
    const exported = useAtlasStore.getState().exportStateJson();
    useAtlasStore.getState().resetToDefaults();
    expect(useAtlasStore.getState().financialSettings.monthlyIncomeCeilingUsd).toBe(
      11500
    );

    const importOk = useAtlasStore.getState().importStateJson(exported);
    expect(importOk.ok).toBe(true);
    expect(
      useAtlasStore.getState().financialSettings.monthlyIncomeCeilingUsd
    ).toBe(12000);

    const badImport = useAtlasStore.getState().importStateJson("{broken json");
    expect(badImport.ok).toBe(false);
  });

  it("supports multi-lens toggles, shortlist persistence, duration stepping, smart insertion, and full date cascading", () => {
    const store = useAtlasStore.getState();

    // Multi-lens + globe focus tick
    store.toggleLens("mastery");
    store.toggleLens("climate");
    expect(useAtlasStore.getState().activeLenses).toEqual(["mastery", "climate"]);
    store.focusCountryOnGlobe("japan");
    expect(useAtlasStore.getState().globeFocusTick).toBeGreaterThan(0);
    store.clearLenses();
    expect(useAtlasStore.getState().activeLenses).toEqual([]);

    // Shortlist bookmarking + JSON roundtrip
    store.toggleShortlist("japan");
    store.toggleShortlist("albania");
    expect(useAtlasStore.getState().shortlistSlugs).toEqual(["japan", "albania"]);
    const jsonWithShortlist = useAtlasStore.getState().exportStateJson();
    useAtlasStore.getState().clearShortlist();
    expect(useAtlasStore.getState().shortlistSlugs).toEqual([]);
    expect(useAtlasStore.getState().importStateJson(jsonWithShortlist).ok).toBe(true);
    expect(useAtlasStore.getState().shortlistSlugs).toEqual(["japan", "albania"]);

    // Scenario Start cascade + Duration stepper cascade
    useAtlasStore.getState().setActiveScenarioStart(5, 2031);
    let stops = useAtlasStore.getState().scenarios[0].stops;
    expect(stops[0].arrivalMonth).toBe(5);
    expect(stops[0].arrivalYear).toBe(2031);
    expect(stops[1].arrivalMonth).toBe(6);

    // Step stop 0 (+1 month) -> stop 1 cascades from June to July
    useAtlasStore.getState().stepStopDuration(stops[0].id, 1, "months");
    stops = useAtlasStore.getState().scenarios[0].stops;
    expect(stops[0].durationValue).toBe(2);
    expect(stops[1].arrivalMonth).toBe(7);

    // Smart insert at position 1 pushes Spain downstream to August
    useAtlasStore.getState().insertStopInActiveScenario("united-kingdom", 1);
    stops = useAtlasStore.getState().scenarios[0].stops;
    expect(stops[1].countrySlug).toBe("united-kingdom");
    expect(stops[1].arrivalMonth).toBe(7);
    expect(stops[2].countrySlug).toBe("spain");
    expect(stops[2].arrivalMonth).toBe(8);
  });
});
