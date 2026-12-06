import type {
  CountryDossier,
  FinancialSettings,
  ScenarioStop,
} from "@/schemas/atlas";

export const DEFAULT_FINANCIAL_SETTINGS: FinancialSettings = {
  monthlyIncomeCeilingUsd: 11500,
  targetMonthlySpendUsd: 8000,
};

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const FULL_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export interface StopTelemetry {
  stopId: string;
  countrySlug: string;
  countryName: string;
  durationMonths: number;
  durationDays: number;
  monthlySpendUsd: number;
  lodgingUsd: number;
  foodUsd: number;
  spasUsd: number;
  workshopsUsd: number;
  repositioningFlightUsd: number;
  stopTotalSpendUsd: number;
  isAboveTargetSpend: boolean;
  isAboveIncomeCeiling: boolean;
  isSchengen: boolean;
}

export interface ScenarioTelemetry {
  stops: StopTelemetry[];
  totalMonths: number;
  totalDays: number;
  totalLivingSpendUsd: number;
  totalFlightSpendUsd: number;
  totalSpendWithFlightsUsd: number;
  blendedMonthlySpendUsd: number;
  targetSpendDeltaUsd: number;
  totalIncomeCeilingUsd: number;
  cumulativeBankedSurplusUsd: number;
}

export interface SchengenRollingEvaluation {
  totalSchengenDays: number;
  totalNonSchengenDays: number;
  peakSchengenDaysIn180: number;
  isOverLimit: boolean;
  exceedingStopIds: string[];
  suggestedNonSchengenHubs: string[];
}

export function getBaselineMonthlySpend(country: CountryDossier): number {
  const c = country.monthlyCostBaseline;
  return (
    c.lodging2to3BrUsd +
    c.groceriesDiningUsd +
    c.luxurySpasUsd +
    c.workshopsExcursionsUsd
  );
}

export function stopDurationToDays(stop: ScenarioStop): number {
  if (stop.durationUnit === "weeks") {
    return Math.max(1, Math.round(stop.durationValue * 7));
  }
  return Math.max(1, Math.round(stop.durationValue * 30));
}

export function stopDurationToMonths(stop: ScenarioStop): number {
  if (stop.durationUnit === "weeks") {
    return (stop.durationValue * 7) / 30;
  }
  return stop.durationValue;
}

export function evaluateScenarioTelemetry(
  stops: ScenarioStop[],
  countriesBySlug: Record<string, CountryDossier>,
  settings: FinancialSettings
): ScenarioTelemetry {
  const stopResults: StopTelemetry[] = [];
  let totalMonths = 0;
  let totalDays = 0;
  let totalLivingSpendUsd = 0;
  let totalFlightSpendUsd = 0;

  for (const stop of stops) {
    const country = countriesBySlug[stop.countrySlug];
    if (!country) continue;

    const months = stopDurationToMonths(stop);
    const days = stopDurationToDays(stop);
    const baseline = getBaselineMonthlySpend(country);
    const monthlySpendUsd = stop.customMonthlyOverrideUsd ?? baseline;
    const scale = baseline > 0 ? monthlySpendUsd / baseline : 1;

    const lodgingUsd = Math.round(
      country.monthlyCostBaseline.lodging2to3BrUsd * scale
    );
    const foodUsd = Math.round(
      country.monthlyCostBaseline.groceriesDiningUsd * scale
    );
    const spasUsd = Math.round(
      country.monthlyCostBaseline.luxurySpasUsd * scale
    );
    const workshopsUsd = Math.max(
      0,
      monthlySpendUsd - lodgingUsd - foodUsd - spasUsd
    );

    const livingForStop = Math.round(monthlySpendUsd * months);
    const flight = Math.round(stop.repositioningFlightUsd || 0);
    const stopTotalSpendUsd = livingForStop + flight;

    totalMonths += months;
    totalDays += days;
    totalLivingSpendUsd += livingForStop;
    totalFlightSpendUsd += flight;

    stopResults.push({
      stopId: stop.id,
      countrySlug: country.slug,
      countryName: country.name,
      durationMonths: Number(months.toFixed(2)),
      durationDays: days,
      monthlySpendUsd,
      lodgingUsd,
      foodUsd,
      spasUsd,
      workshopsUsd,
      repositioningFlightUsd: flight,
      stopTotalSpendUsd,
      isAboveTargetSpend: monthlySpendUsd > settings.targetMonthlySpendUsd,
      isAboveIncomeCeiling: monthlySpendUsd > settings.monthlyIncomeCeilingUsd,
      isSchengen: country.visa.isSchengen,
    });
  }

  const totalSpendWithFlightsUsd = totalLivingSpendUsd + totalFlightSpendUsd;
  const blendedMonthlySpendUsd =
    totalMonths > 0 ? Math.round(totalSpendWithFlightsUsd / totalMonths) : 0;
  const targetSpendDeltaUsd =
    blendedMonthlySpendUsd - settings.targetMonthlySpendUsd;
  const totalIncomeCeilingUsd = Math.round(
    settings.monthlyIncomeCeilingUsd * totalMonths
  );
  const cumulativeBankedSurplusUsd =
    totalIncomeCeilingUsd - totalSpendWithFlightsUsd;

  return {
    stops: stopResults,
    totalMonths: Number(totalMonths.toFixed(2)),
    totalDays,
    totalLivingSpendUsd,
    totalFlightSpendUsd,
    totalSpendWithFlightsUsd,
    blendedMonthlySpendUsd,
    targetSpendDeltaUsd,
    totalIncomeCeilingUsd,
    cumulativeBankedSurplusUsd,
  };
}

/**
 * Day-by-day rolling 180-day Schengen simulator.
 * Evaluates every day t in the sequence using the trailing [t - 179, t] 180-day window.
 */
export function evaluateRollingSchengen180(
  stops: ScenarioStop[],
  countriesBySlug: Record<string, CountryDossier>
): SchengenRollingEvaluation {
  const dailyFlags: Array<{ isSchengen: boolean; stopId: string }> = [];
  let totalSchengenDays = 0;
  let totalNonSchengenDays = 0;

  for (const stop of stops) {
    const country = countriesBySlug[stop.countrySlug];
    if (!country) continue;
    const days = stopDurationToDays(stop);
    const isSchengen = country.visa.isSchengen;
    if (isSchengen) totalSchengenDays += days;
    else totalNonSchengenDays += days;

    for (let d = 0; d < days; d++) {
      dailyFlags.push({ isSchengen, stopId: stop.id });
    }
  }

  let runningWindowSum = 0;
  let peakSchengenDaysIn180 = 0;
  const exceedingStopIdsSet = new Set<string>();

  for (let i = 0; i < dailyFlags.length; i++) {
    if (dailyFlags[i].isSchengen) runningWindowSum += 1;
    if (i >= 180 && dailyFlags[i - 180].isSchengen) {
      runningWindowSum -= 1;
    }
    if (runningWindowSum > peakSchengenDaysIn180) {
      peakSchengenDaysIn180 = runningWindowSum;
    }
    if (runningWindowSum > 90 && dailyFlags[i].isSchengen) {
      exceedingStopIdsSet.add(dailyFlags[i].stopId);
    }
  }

  const nonSchengenOptions = Object.values(countriesBySlug)
    .filter((c) => !c.visa.isSchengen && c.region === "europe")
    .map((c) => c.name);

  return {
    totalSchengenDays,
    totalNonSchengenDays,
    peakSchengenDaysIn180,
    isOverLimit: peakSchengenDaysIn180 > 90,
    exceedingStopIds: Array.from(exceedingStopIdsSet),
    suggestedNonSchengenHubs: nonSchengenOptions,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
