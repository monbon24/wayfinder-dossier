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
});
