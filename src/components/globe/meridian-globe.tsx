"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import { getBaselineMonthlySpend } from "@/lib/telemetry";
import type { CountryDossier, ScenarioStop } from "@/schemas/atlas";
import type { GlobeOverlay } from "@/store/use-atlas-store";

const Globe = dynamic(() => import("react-globe.gl"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center rounded-xl border border-white/10 bg-[#070B11] font-mono text-xs text-slate-400">
      Initializing 3D Cartography Engine...
    </div>
  ),
});

interface GlobePoint {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  color: string;
  size: number;
  label: string;
}

interface GlobeArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  label: string;
}

function getPinColor(
  country: CountryDossier,
  overlay: GlobeOverlay,
  selectedMonth: number,
  selectedSlug: string
): string {
  if (country.slug === selectedSlug) return "#C9A96E";

  if (overlay === "mastery") {
    return country.curiosityTags.hasSignatureMastery ? "#C9A96E" : "#475569";
  }
  if (overlay === "spas") {
    return country.curiosityTags.hasThermalSpas ? "#34D399" : "#475569";
  }
  if (overlay === "food") {
    return country.curiosityTags.hasIconicFoodMarkets ? "#F59E0B" : "#475569";
  }
  if (overlay === "climate") {
    const m =
      country.climateByMonth.find((c) => c.month === selectedMonth) ??
      country.climateByMonth[0];
    if (m.avgHighF >= 64 && m.avgHighF <= 82 && m.rainfallDays <= 9) {
      return "#34D399";
    }
    if (m.avgHighF > 88 || m.avgHighF < 50 || m.rainfallDays >= 15) {
      return "#F59E0B";
    }
    return "#38BDF8";
  }
  if (overlay === "cost") {
    const spend = getBaselineMonthlySpend(country);
    if (spend <= 4500) return "#34D399";
    if (spend <= 6500) return "#38BDF8";
    return "#F59E0B";
  }

  return "#94A3B8";
}

export function MeridianGlobe({
  countries,
  selectedCountrySlug,
  selectedMonth,
  activeOverlay,
  activeStops,
  onSelectCountry,
}: {
  countries: CountryDossier[];
  selectedCountrySlug: string;
  selectedMonth: number;
  activeOverlay: GlobeOverlay;
  activeStops: ScenarioStop[];
  onSelectCountry: (slug: string) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 460, height: 370 });

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      if (w > 100) {
        setDimensions({
          width: w,
          height: w < 420 ? 310 : 380,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const target = COUNTRY_BY_SLUG[selectedCountrySlug];
    if (target && globeRef.current?.pointOfView) {
      globeRef.current.pointOfView(
        {
          lat: target.coordinates.lat,
          lng: target.coordinates.lng,
          altitude: 1.85,
        },
        700
      );
    }
  }, [selectedCountrySlug]);

  const landFeatures = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = worldAtlas as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const geo = feature(topo, topo.objects.countries) as any;
    return (geo?.features ?? []) as object[];
  }, []);

  const pointsData: GlobePoint[] = useMemo(
    () =>
      countries.map((c) => ({
        slug: c.slug,
        name: c.name,
        lat: c.coordinates.lat,
        lng: c.coordinates.lng,
        color: getPinColor(c, activeOverlay, selectedMonth, selectedCountrySlug),
        size: c.slug === selectedCountrySlug ? 0.65 : 0.36,
        label: `${c.name} (${c.isoCode})`,
      })),
    [countries, activeOverlay, selectedMonth, selectedCountrySlug]
  );

  const arcsData: GlobeArc[] = useMemo(() => {
    const arcs: GlobeArc[] = [];
    for (let i = 0; i < activeStops.length - 1; i++) {
      const from = COUNTRY_BY_SLUG[activeStops[i].countrySlug];
      const to = COUNTRY_BY_SLUG[activeStops[i + 1].countrySlug];
      if (!from || !to || from.slug === to.slug) continue;
      arcs.push({
        startLat: from.coordinates.lat,
        startLng: from.coordinates.lng,
        endLat: to.coordinates.lat,
        endLng: to.coordinates.lng,
        label: `${from.name} → ${to.name}`,
      });
    }
    return arcs;
  }, [activeStops]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border border-white/10 bg-[#070B11]"
    >
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#070B11"
        showAtmosphere={true}
        atmosphereColor="#C9A96E"
        atmosphereAltitude={0.14}
        polygonsData={landFeatures}
        polygonCapColor={() => "#151D29"}
        polygonSideColor={() => "rgba(255,255,255,0.04)"}
        polygonStrokeColor={() => "rgba(201, 169, 110, 0.25)"}
        polygonAltitude={0.008}
        pointsData={pointsData}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointRadius="size"
        pointAltitude={0.04}
        pointLabel="label"
        onPointClick={(pt) => {
          const item = pt as GlobePoint;
          if (item?.slug) onSelectCountry(item.slug);
        }}
        arcsData={arcsData}
        arcColor={() => ["#C9A96E", "#34D399"]}
        arcDashLength={0.45}
        arcDashGap={0.25}
        arcDashAnimateTime={2200}
        arcStroke={0.65}
        arcLabel="label"
      />
    </div>
  );
}
