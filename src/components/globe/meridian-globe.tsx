"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { Eye, Plus, Star, X } from "lucide-react";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { COUNTRY_BY_SLUG } from "@/data/countries";
import { type DiscoveryLens, isoCodeToFlag } from "@/lib/discovery";
import { MONTH_NAMES, formatUsd, getBaselineMonthlySpend } from "@/lib/telemetry";
import type { CountryDossier, ScenarioStop } from "@/schemas/atlas";
import type { GlobeOverlay } from "@/store/use-atlas-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

interface GlobeRing {
  lat: number;
  lng: number;
  color: string;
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
  activeLenses: DiscoveryLens[],
  illuminatedSet: Set<string>,
  selectedMonth: number,
  selectedSlug: string
): string {
  if (country.slug === selectedSlug) return "#C9A96E";

  if (activeLenses.length > 0 && !illuminatedSet.has(country.slug)) {
    return "#334155";
  }

  const effectiveOverlay =
    activeLenses.length > 0 ? activeLenses[activeLenses.length - 1] : overlay;

  if (effectiveOverlay === "mastery") {
    return country.curiosityTags.hasSignatureMastery ? "#C9A96E" : "#475569";
  }
  if (effectiveOverlay === "spas") {
    return country.curiosityTags.hasThermalSpas ? "#34D399" : "#475569";
  }
  if (effectiveOverlay === "food") {
    return country.curiosityTags.hasIconicFoodMarkets ? "#F59E0B" : "#475569";
  }
  if (effectiveOverlay === "climate") {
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
  if (effectiveOverlay === "cost") {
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
  activeLenses = [],
  illuminatedSlugs,
  focusTick = 0,
  shortlistSlugs = [],
  activeStops,
  onSelectCountry,
  onAddStop,
  onToggleShortlist,
  onOpenDossier,
}: {
  countries: CountryDossier[];
  selectedCountrySlug: string;
  selectedMonth: number;
  activeOverlay: GlobeOverlay;
  activeLenses?: DiscoveryLens[];
  illuminatedSlugs?: string[];
  focusTick?: number;
  shortlistSlugs?: string[];
  activeStops: ScenarioStop[];
  onSelectCountry: (slug: string) => void;
  onAddStop?: (slug: string) => void;
  onToggleShortlist?: (slug: string) => void;
  onOpenDossier?: (slug: string) => void;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const globeRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 460, height: 370 });
  const [popoverSlug, setPopoverSlug] = useState<string | null>(null);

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
          altitude: 1.75,
        },
        720
      );
    }
  }, [selectedCountrySlug, focusTick]);

  const landFeatures = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = worldAtlas as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const geo = feature(topo, topo.objects.countries) as any;
    return (geo?.features ?? []) as object[];
  }, []);

  const illuminatedSet = useMemo(
    () => new Set(illuminatedSlugs ?? []),
    [illuminatedSlugs]
  );

  const pointsData: GlobePoint[] = useMemo(
    () =>
      countries.map((c) => {
        const isSelected = c.slug === selectedCountrySlug;
        const isLit = activeLenses.length > 0 && illuminatedSet.has(c.slug);
        return {
          slug: c.slug,
          name: c.name,
          lat: c.coordinates.lat,
          lng: c.coordinates.lng,
          color: getPinColor(
            c,
            activeOverlay,
            activeLenses,
            illuminatedSet,
            selectedMonth,
            selectedCountrySlug
          ),
          size: isSelected
            ? 0.68
            : isLit
              ? 0.52
              : activeLenses.length > 0
                ? 0.24
                : 0.36,
          label: `${c.name} (${c.isoCode})`,
        };
      }),
    [
      countries,
      activeOverlay,
      activeLenses,
      illuminatedSet,
      selectedMonth,
      selectedCountrySlug,
    ]
  );

  const ringsData: GlobeRing[] = useMemo(() => {
    const rings: GlobeRing[] = [];
    const focused = COUNTRY_BY_SLUG[selectedCountrySlug];
    if (focused) {
      rings.push({
        lat: focused.coordinates.lat,
        lng: focused.coordinates.lng,
        color: "#C9A96E",
      });
    }
    if (activeLenses.length > 0 && illuminatedSlugs) {
      for (const slug of illuminatedSlugs.slice(0, 6)) {
        if (slug === selectedCountrySlug) continue;
        const c = COUNTRY_BY_SLUG[slug];
        if (c) {
          rings.push({
            lat: c.coordinates.lat,
            lng: c.coordinates.lng,
            color: "#34D399",
          });
        }
      }
    }
    return rings;
  }, [selectedCountrySlug, activeLenses, illuminatedSlugs]);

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

  const popoverCountry = popoverSlug ? COUNTRY_BY_SLUG[popoverSlug] : null;
  const popoverClimate = popoverCountry
    ? popoverCountry.climateByMonth.find((m) => m.month === selectedMonth) ??
      popoverCountry.climateByMonth[0]
    : null;
  const isPopoverShortlisted = popoverCountry
    ? shortlistSlugs.includes(popoverCountry.slug)
    : false;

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
        ringsData={ringsData}
        ringLat="lat"
        ringLng="lng"
        ringColor="color"
        ringMaxRadius={3.2}
        ringPropagationSpeed={1.6}
        ringRepeatPeriod={1400}
        onPointClick={(pt) => {
          const item = pt as GlobePoint;
          if (item?.slug) {
            onSelectCountry(item.slug);
            setPopoverSlug(item.slug);
          }
        }}
        arcsData={arcsData}
        arcColor={() => ["#C9A96E", "#34D399"]}
        arcDashLength={0.45}
        arcDashGap={0.25}
        arcDashAnimateTime={2200}
        arcStroke={0.65}
        arcLabel="label"
      />

      {popoverCountry && popoverClimate && (
        <div
          role="dialog"
          aria-label={`Quick actions for ${popoverCountry.name}`}
          className="absolute bottom-3 left-3 right-3 z-20 rounded-xl border border-[#C9A96E]/45 bg-[#0A0E14]/95 p-3 shadow-2xl backdrop-blur"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-base">
                  {isoCodeToFlag(popoverCountry.isoCode)}
                </span>
                <span className="font-serif text-lg text-slate-50">
                  {popoverCountry.name}
                </span>
                <Badge variant="champagne" className="font-mono text-[10px]">
                  {popoverCountry.isoCode}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 font-mono text-[11px] text-slate-300">
                <span>
                  {formatUsd(getBaselineMonthlySpend(popoverCountry))}/mo
                </span>
                <span>·</span>
                <span>
                  {MONTH_NAMES[selectedMonth - 1]}: {popoverClimate.avgHighF}°/
                  {popoverClimate.avgLowF}°F ({popoverClimate.rainfallDays}d
                  rain)
                </span>
              </div>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label="Close pin popover"
              onClick={() => setPopoverSlug(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {onAddStop && (
              <Button
                type="button"
                size="sm"
                onClick={() => onAddStop(popoverCountry.slug)}
              >
                <Plus className="h-4 w-4" />
                + Add Stop
              </Button>
            )}
            {onToggleShortlist && (
              <Button
                type="button"
                size="sm"
                variant={isPopoverShortlisted ? "default" : "outline"}
                onClick={() => onToggleShortlist(popoverCountry.slug)}
              >
                <Star className="h-4 w-4" />
                {isPopoverShortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
            )}
            {onOpenDossier && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  onOpenDossier(popoverCountry.slug);
                  setPopoverSlug(null);
                }}
              >
                <Eye className="h-4 w-4" />
                Open Dossier
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
