import { formatUsd, getBaselineMonthlySpend } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";

export type DiscoveryLens = "mastery" | "spas" | "food" | "climate" | "cost";
export type DiscoverySortKey = "cost" | "temp" | "region";

export interface MatchedSignal {
  lens: DiscoveryLens;
  label: string;
  text: string;
}

export interface IlluminatedLocation {
  country: CountryDossier;
  primaryCity: string;
  flag: string;
  monthlySpendUsd: number;
  climateHighF: number;
  climateLowF: number;
  rainfallDays: number;
  matchedSignals: MatchedSignal[];
}

export function isoCodeToFlag(isoCode: string): string {
  const code = isoCode.trim().toUpperCase();
  if (code.length !== 2) return "";
  return String.fromCodePoint(
    0x1f1e6 + code.charCodeAt(0) - 65,
    0x1f1e6 + code.charCodeAt(1) - 65
  );
}

const LENS_LABELS: Record<DiscoveryLens, string> = {
  mastery: "Mastery",
  spas: "Thermal & Spa",
  food: "Culinary",
  climate: "Climate",
  cost: "Budget Tier",
};

export function matchesDiscoveryLens(
  country: CountryDossier,
  lens: DiscoveryLens,
  selectedMonth: number,
  targetMonthlySpendUsd: number
): { matched: boolean; signal: string } {
  if (lens === "mastery") {
    const matched = country.curiosityTags.hasSignatureMastery;
    const lead = country.masteryPrograms[0];
    const signal = lead
      ? `${lead.title} (${country.masteryPrograms.length} programs)`
      : `${country.masteryPrograms.length} verified workshops`;
    return { matched, signal };
  }

  if (lens === "spas") {
    const matched = country.curiosityTags.hasThermalSpas;
    const spa = country.diningSpasExcursions.find((d) => d.kind === "thermal-spa");
    const signal = spa
      ? `${spa.name} · ${spa.priceBandUsd}`
      : "Verified wellness & hydrotherapy venue";
    return { matched, signal };
  }

  if (lens === "food") {
    const matched = country.curiosityTags.hasIconicFoodMarkets;
    const dining = country.diningSpasExcursions.find((d) => d.kind === "dining");
    const signal = dining
      ? `${dining.name} · ${dining.subCategory} (${dining.priceBandUsd})`
      : "Verified culinary markets & dining";
    return { matched, signal };
  }

  if (lens === "climate") {
    const m =
      country.climateByMonth.find((c) => c.month === selectedMonth) ??
      country.climateByMonth[0];
    const matched =
      m.avgHighF >= 60 && m.avgHighF <= 86 && m.rainfallDays <= 12;
    const signal = `${m.avgHighF}°/${m.avgLowF}°F · ${m.rainfallDays}d rain · ${m.conditionsNote}`;
    return { matched, signal };
  }

  // lens === "cost"
  const spend = getBaselineMonthlySpend(country);
  const delta = targetMonthlySpendUsd - spend;
  const matched = spend <= targetMonthlySpendUsd;
  const signal =
    delta >= 0
      ? `${formatUsd(spend)}/mo (${formatUsd(delta)} below target)`
      : `${formatUsd(spend)}/mo (+${formatUsd(Math.abs(delta))} over target)`;
  return { matched, signal };
}

export function getIlluminatedLocations(
  countries: CountryDossier[],
  activeLenses: DiscoveryLens[],
  selectedMonth: number,
  targetMonthlySpendUsd: number,
  sortBy: DiscoverySortKey = "cost"
): IlluminatedLocation[] {
  if (activeLenses.length === 0) return [];

  const matchedItems: IlluminatedLocation[] = [];

  for (const country of countries) {
    const signals: MatchedSignal[] = [];
    let matchesAll = true;

    for (const lens of activeLenses) {
      const res = matchesDiscoveryLens(
        country,
        lens,
        selectedMonth,
        targetMonthlySpendUsd
      );
      if (!res.matched) {
        matchesAll = false;
        break;
      }
      signals.push({
        lens,
        label: LENS_LABELS[lens],
        text: res.signal,
      });
    }

    if (!matchesAll) continue;

    const climate =
      country.climateByMonth.find((c) => c.month === selectedMonth) ??
      country.climateByMonth[0];

    matchedItems.push({
      country,
      primaryCity: country.microLocations[0]?.name ?? country.name,
      flag: isoCodeToFlag(country.isoCode),
      monthlySpendUsd: getBaselineMonthlySpend(country),
      climateHighF: climate.avgHighF,
      climateLowF: climate.avgLowF,
      rainfallDays: climate.rainfallDays,
      matchedSignals: signals,
    });
  }

  matchedItems.sort((a, b) => {
    if (sortBy === "cost") {
      return a.monthlySpendUsd - b.monthlySpendUsd;
    }
    if (sortBy === "temp") {
      return b.climateHighF - a.climateHighF;
    }
    const regionCmp = a.country.region.localeCompare(b.country.region);
    if (regionCmp !== 0) return regionCmp;
    return a.country.name.localeCompare(b.country.name);
  });

  return matchedItems;
}
