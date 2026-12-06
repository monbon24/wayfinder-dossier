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
  arrivalMonth: number;
  arrivalYear: number;
  climateHighF: number;
  climateLowF: number;
  climateRainDays: number;
  runningSchengenDaysIn180: number;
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

export function estimateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(r * c);
}

export function estimateRepositioningFlightUsd(
  fromSlug: string | null,
  toSlug: string,
  countriesBySlug: Record<string, CountryDossier>
): number {
  const toCountry = countriesBySlug[toSlug];
  if (!toCountry) return 600;

  if (!fromSlug) {
    if (toCountry.region === "americas") return 1400;
    if (toCountry.region === "europe") return 2400;
    return 3600;
  }

  if (fromSlug === toSlug) return 0;
  const fromCountry = countriesBySlug[fromSlug];
  if (!fromCountry) return 900;

  const km = estimateDistanceKm(
    fromCountry.coordinates.lat,
    fromCountry.coordinates.lng,
    toCountry.coordinates.lat,
    toCountry.coordinates.lng
  );
  if (km <= 1200) return 400;
  if (km <= 2500) return 650;
  if (km <= 4500) return 1050;
  if (km <= 8000) return 2100;
  return 2800;
}

export function cascadeScenarioStops(
  stops: ScenarioStop[],
  startAnchor?: { month: number; year: number }
): ScenarioStop[] {
  if (stops.length === 0) return [];
  const anchor = startAnchor ?? {
    month: stops[0].arrivalMonth,
    year: stops[0].arrivalYear,
  };
  const baseMonthIndex = anchor.year * 12 + (anchor.month - 1);
  let elapsedQuarterMonths = 0;

  return stops.map((stop) => {
    const monthOffset = Math.floor(elapsedQuarterMonths / 4);
    const totalMonthIndex = baseMonthIndex + monthOffset;
    const arrivalYear = Math.floor(totalMonthIndex / 12);
    const arrivalMonth = (totalMonthIndex % 12) + 1;

    const quarterIncrement =
      stop.durationUnit === "months"
        ? Math.max(1, Math.round(stop.durationValue * 4))
        : Math.max(1, Math.round(stop.durationValue));
    elapsedQuarterMonths += quarterIncrement;

    return {
      ...stop,
      arrivalMonth,
      arrivalYear,
    };
  });
}

export function stepDurationValue(
  stop: Pick<ScenarioStop, "durationUnit" | "durationValue">,
  delta: number,
  unit: "weeks" | "months"
): Pick<ScenarioStop, "durationUnit" | "durationValue"> {
  const baseWeeks =
    stop.durationUnit === "months"
      ? Math.round(stop.durationValue * 4)
      : Math.round(stop.durationValue);
  const deltaWeeks = unit === "months" ? delta * 4 : delta;
  const nextWeeks = Math.min(48, Math.max(1, baseWeeks + deltaWeeks));
  if (nextWeeks % 4 === 0) {
    return {
      durationUnit: "months",
      durationValue: nextWeeks / 4,
    };
  }
  return {
    durationUnit: "weeks",
    durationValue: nextWeeks,
  };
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

  // Track rolling 180-day Schengen days sequentially at the end of each stop
  const schengenDailyWindow: number[] = [];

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

    for (let d = 0; d < days; d++) {
      schengenDailyWindow.push(country.visa.isSchengen ? 1 : 0);
    }
    const windowSliceStart = Math.max(0, schengenDailyWindow.length - 180);
    let runningSchengenDaysIn180 = 0;
    for (let idx = windowSliceStart; idx < schengenDailyWindow.length; idx++) {
      runningSchengenDaysIn180 += schengenDailyWindow[idx];
    }

    const climateRow =
      country.climateByMonth.find((c) => c.month === stop.arrivalMonth) ??
      country.climateByMonth[0];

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
      arrivalMonth: stop.arrivalMonth,
      arrivalYear: stop.arrivalYear,
      climateHighF: climateRow.avgHighF,
      climateLowF: climateRow.avgLowF,
      climateRainDays: climateRow.rainfallDays,
      runningSchengenDaysIn180,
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

export interface SmartInsertOption {
  country: CountryDossier;
  estimatedFlightUsd: number;
  monthlySpendUsd: number;
  climateHighF: number;
  climateLowF: number;
  distanceKm: number | null;
  reason: string;
}

export interface SmartInsertSuggestions {
  slotArrivalMonth: number;
  slotArrivalYear: number;
  precedingSchengenDays: number;
  needsSchengenReset: boolean;
  shortlisted: SmartInsertOption[];
  visaReset: SmartInsertOption[];
  nearby: SmartInsertOption[];
}

export function getTrailingSchengenDaysIn180(
  stops: ScenarioStop[],
  countriesBySlug: Record<string, CountryDossier>
): number {
  const daily: number[] = [];
  for (const stop of stops) {
    const country = countriesBySlug[stop.countrySlug];
    if (!country) continue;
    const days = stopDurationToDays(stop);
    for (let d = 0; d < days; d++) {
      daily.push(country.visa.isSchengen ? 1 : 0);
    }
  }
  const start = Math.max(0, daily.length - 180);
  let sum = 0;
  for (let i = start; i < daily.length; i++) sum += daily[i];
  return sum;
}

export function getSmartInsertSuggestions(
  stops: ScenarioStop[],
  insertIndex: number,
  countriesBySlug: Record<string, CountryDossier>,
  shortlistSlugs: string[],
  fallbackMonth = 3
): SmartInsertSuggestions {
  const clampedIndex = Math.max(0, Math.min(insertIndex, stops.length));
  const prefix = stops.slice(0, clampedIndex);
  const precedingStop = prefix.length > 0 ? prefix[prefix.length - 1] : null;
  const precedingCountry = precedingStop
    ? countriesBySlug[precedingStop.countrySlug] ?? null
    : null;

  const probe = cascadeScenarioStops([
    ...prefix,
    {
      id: "__probe__",
      countrySlug: precedingStop?.countrySlug ?? "portugal",
      arrivalMonth: stops[0]?.arrivalMonth ?? fallbackMonth,
      arrivalYear: stops[0]?.arrivalYear ?? 2030,
      durationUnit: "months",
      durationValue: 1,
      repositioningFlightUsd: 0,
    },
  ]);
  const probeSlot = probe[probe.length - 1];
  const slotArrivalMonth = probeSlot?.arrivalMonth ?? fallbackMonth;
  const slotArrivalYear = probeSlot?.arrivalYear ?? 2030;

  const precedingSchengenDays = getTrailingSchengenDaysIn180(
    prefix,
    countriesBySlug
  );
  const needsSchengenReset = precedingSchengenDays >= 60;

  const toOption = (
    c: CountryDossier,
    reason: string,
    distanceKm: number | null
  ): SmartInsertOption => {
    const climate =
      c.climateByMonth.find((m) => m.month === slotArrivalMonth) ??
      c.climateByMonth[0];
    return {
      country: c,
      estimatedFlightUsd: estimateRepositioningFlightUsd(
        precedingCountry?.slug ?? null,
        c.slug,
        countriesBySlug
      ),
      monthlySpendUsd: getBaselineMonthlySpend(c),
      climateHighF: climate.avgHighF,
      climateLowF: climate.avgLowF,
      distanceKm,
      reason,
    };
  };

  const allCountries = Object.values(countriesBySlug);
  const distFromPrev = (c: CountryDossier): number | null =>
    precedingCountry
      ? estimateDistanceKm(
          precedingCountry.coordinates.lat,
          precedingCountry.coordinates.lng,
          c.coordinates.lat,
          c.coordinates.lng
        )
      : null;

  const shortlisted: SmartInsertOption[] = [];
  for (const slug of shortlistSlugs) {
    const c = countriesBySlug[slug];
    if (!c) continue;
    shortlisted.push(toOption(c, "Shortlisted", distFromPrev(c)));
  }

  const nonSchengenPool = allCountries
    .filter((c) => !c.visa.isSchengen && c.slug !== precedingCountry?.slug)
    .map((c) => ({ country: c, distanceKm: distFromPrev(c) ?? 99999 }))
    .sort((a, b) => {
      if (precedingCountry?.region === "europe") {
        const aEu = a.country.region === "europe" ? 0 : 1;
        const bEu = b.country.region === "europe" ? 0 : 1;
        if (aEu !== bEu) return aEu - bEu;
      }
      return a.distanceKm - b.distanceKm;
    });

  const visaReset = nonSchengenPool
    .slice(0, 4)
    .map(({ country, distanceKm }) =>
      toOption(
        country,
        `Non-Schengen Visa Reset (~${distanceKm.toLocaleString()} km)`,
        distanceKm
      )
    );

  const usedResetSlugs = new Set(visaReset.map((v) => v.country.slug));

  const nearbyPool = allCountries
    .filter(
      (c) =>
        c.slug !== precedingCountry?.slug &&
        (!needsSchengenReset || !usedResetSlugs.has(c.slug))
    )
    .map((c) => ({ country: c, distanceKm: distFromPrev(c) ?? 0 }))
    .sort((a, b) =>
      precedingCountry
        ? a.distanceKm - b.distanceKm
        : getBaselineMonthlySpend(a.country) - getBaselineMonthlySpend(b.country)
    )
    .slice(0, 4);

  const nearby = nearbyPool.map(({ country, distanceKm }) =>
    toOption(
      country,
      precedingCountry
        ? `Nearby (~${distanceKm.toLocaleString()} km)`
        : `${country.region.toUpperCase()} Hub`,
      precedingCountry ? distanceKm : null
    )
  );

  return {
    slotArrivalMonth,
    slotArrivalYear,
    precedingSchengenDays,
    needsSchengenReset,
    shortlisted,
    visaReset,
    nearby,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
