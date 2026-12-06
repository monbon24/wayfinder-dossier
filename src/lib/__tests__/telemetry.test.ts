import { describe, it, expect } from "vitest";
import {
  DEFAULT_FINANCIAL_SETTINGS,
  evaluateScenarioTelemetry,
  evaluateRollingSchengen180,
} from "@/lib/telemetry";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import type { ScenarioStop } from "@/schemas/atlas";

describe("The Meridian Atlas — Budget & Rolling 180-Day Schengen Telemetry", () => {
  it("computes blended scenario monthly spend and cumulative surplus below $11,500 ceiling without blocking high-spend stops", () => {
    expect(DEFAULT_FINANCIAL_SETTINGS.monthlyIncomeCeilingUsd).toBe(11500);
    expect(DEFAULT_FINANCIAL_SETTINGS.targetMonthlySpendUsd).toBe(8000);

    const stops: ScenarioStop[] = [
      {
        id: "stop-jp",
        countrySlug: "japan",
        arrivalMonth: 3,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 1,
        repositioningFlightUsd: 1600,
        customMonthlyOverrideUsd: 10800,
      },
      {
        id: "stop-my",
        countrySlug: "malaysia",
        arrivalMonth: 4,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 1,
        repositioningFlightUsd: 400,
        customMonthlyOverrideUsd: 5400,
      },
    ];

    const telemetry = evaluateScenarioTelemetry(
      stops,
      COUNTRY_BY_SLUG,
      DEFAULT_FINANCIAL_SETTINGS
    );

    // Total living spend = 10800 + 5400 = 16200; total flights = 2000; total = 18200 across 2 months
    expect(telemetry.totalMonths).toBeCloseTo(2, 1);
    expect(telemetry.totalSpendWithFlightsUsd).toBe(18200);
    expect(telemetry.blendedMonthlySpendUsd).toBe(9100);
    expect(telemetry.targetSpendDeltaUsd).toBe(1100); // $1,100 above $8,000 target
    // Income over 2 months = 23000; surplus = 23000 - 18200 = 4800
    expect(telemetry.cumulativeBankedSurplusUsd).toBe(4800);
    expect(telemetry.stops).toHaveLength(2);
    expect(telemetry.stops[0].monthlySpendUsd).toBe(10800);
    expect(telemetry.stops[0].isAboveTargetSpend).toBe(true);
    expect(telemetry.stops[1].isAboveTargetSpend).toBe(false);
  });

  it("evaluates day-by-day rolling 180-day Schengen usage accurately across buffers and resets", () => {
    // Route 1: Portugal 30d (Schengen) -> Spain 30d (Schengen) -> Albania 60d (Non-Schengen)
    const compliantStops: ScenarioStop[] = [
      {
        id: "s1",
        countrySlug: "portugal",
        arrivalMonth: 3,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 1,
        repositioningFlightUsd: 0,
      },
      {
        id: "s2",
        countrySlug: "spain",
        arrivalMonth: 4,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 1,
        repositioningFlightUsd: 0,
      },
      {
        id: "s3",
        countrySlug: "albania",
        arrivalMonth: 5,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 2,
        repositioningFlightUsd: 0,
      },
    ];

    const compliantResult = evaluateRollingSchengen180(
      compliantStops,
      COUNTRY_BY_SLUG
    );
    expect(compliantResult.peakSchengenDaysIn180).toBe(60);
    expect(compliantResult.isOverLimit).toBe(false);

    // Route 2: Portugal 35d -> Spain 35d -> Italy 30d (100 days in 180 -> Over Limit)
    const overLimitStops: ScenarioStop[] = [
      {
        id: "o1",
        countrySlug: "portugal",
        arrivalMonth: 3,
        arrivalYear: 2030,
        durationUnit: "weeks",
        durationValue: 5, // 35 days
        repositioningFlightUsd: 0,
      },
      {
        id: "o2",
        countrySlug: "spain",
        arrivalMonth: 4,
        arrivalYear: 2030,
        durationUnit: "weeks",
        durationValue: 5, // 35 days
        repositioningFlightUsd: 0,
      },
      {
        id: "o3",
        countrySlug: "italy",
        arrivalMonth: 5,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 1, // 30 days
        repositioningFlightUsd: 0,
      },
    ];

    const overResult = evaluateRollingSchengen180(
      overLimitStops,
      COUNTRY_BY_SLUG
    );
    expect(overResult.peakSchengenDaysIn180).toBe(100);
    expect(overResult.isOverLimit).toBe(true);
    expect(overResult.suggestedNonSchengenHubs.length).toBeGreaterThan(0);

    // Route 3: Reset check — Portugal 90d -> Albania 95d -> France 90d (each rolling 180d window <= 90)
    const resetStops: ScenarioStop[] = [
      {
        id: "r1",
        countrySlug: "portugal",
        arrivalMonth: 1,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 3, // 90d
        repositioningFlightUsd: 0,
      },
      {
        id: "r2",
        countrySlug: "albania",
        arrivalMonth: 4,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 3.2, // 96d non-Schengen
        repositioningFlightUsd: 0,
      },
      {
        id: "r3",
        countrySlug: "france",
        arrivalMonth: 7,
        arrivalYear: 2030,
        durationUnit: "months",
        durationValue: 3, // 90d
        repositioningFlightUsd: 0,
      },
    ];

    const resetResult = evaluateRollingSchengen180(
      resetStops,
      COUNTRY_BY_SLUG
    );
    expect(resetResult.peakSchengenDaysIn180).toBeLessThanOrEqual(90);
    expect(resetResult.isOverLimit).toBe(false);
  });
});
