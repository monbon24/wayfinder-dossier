"use client";

import {
  CloudRain,
  Compass,
  Droplets,
  ShieldCheck,
  Sun,
  Thermometer,
  Waves,
} from "lucide-react";
import { FULL_MONTH_NAMES, MONTH_NAMES } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ClimateEntryTab({
  country,
  selectedMonth,
  onSelectMonth,
}: {
  country: CountryDossier;
  selectedMonth: number;
  onSelectMonth: (month: number) => void;
}) {
  const activeClimate =
    country.climateByMonth.find((m) => m.month === selectedMonth) ??
    country.climateByMonth[0];

  return (
    <div className="space-y-4">
      {/* Selected Month Readout */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">
              {FULL_MONTH_NAMES[selectedMonth - 1]} Climate Telemetry
            </CardTitle>
            <Badge variant="champagne" className="font-mono">
              {country.coordinates.lat.toFixed(2)}°,{" "}
              {country.coordinates.lng.toFixed(2)}°
            </Badge>
          </div>
          <p className="text-sm text-slate-300">{activeClimate.conditionsNote}</p>
        </CardHeader>

        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <MetricBox
            icon={<Thermometer className="h-4 w-4 text-[#C9A96E]" />}
            label="Avg High"
            value={`${activeClimate.avgHighF}°F`}
          />
          <MetricBox
            icon={<Thermometer className="h-4 w-4 text-slate-400" />}
            label="Avg Low"
            value={`${activeClimate.avgLowF}°F`}
          />
          <MetricBox
            icon={<CloudRain className="h-4 w-4 text-sky-400" />}
            label="Rain Days"
            value={`${activeClimate.rainfallDays} d`}
          />
          <MetricBox
            icon={<Droplets className="h-4 w-4 text-cyan-400" />}
            label="Humidity"
            value={`${activeClimate.humidityPct}%`}
          />
          <MetricBox
            icon={<Sun className="h-4 w-4 text-amber-400" />}
            label="Daylight"
            value={`${activeClimate.daylightHours} hrs`}
          />
          <MetricBox
            icon={<Waves className="h-4 w-4 text-emerald-400" />}
            label="Sea Temp"
            value={
              activeClimate.seaTempF !== null
                ? `${activeClimate.seaTempF}°F`
                : "Inland"
            }
          />
        </CardContent>
      </Card>

      {/* 12-Month Comparison Strip */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">
            12-Month Seasonal Comparison Strip
          </CardTitle>
          <p className="text-xs text-slate-400">
            Select any month to shift the climate readout and calendar filter.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {country.climateByMonth.map((row) => {
              const active = row.month === selectedMonth;
              return (
                <Button
                  key={row.month}
                  type="button"
                  variant={active ? "default" : "outline"}
                  onClick={() => onSelectMonth(row.month)}
                  className="h-auto flex-col gap-0.5 px-2 py-2 font-mono text-xs"
                >
                  <span className="font-semibold">
                    {MONTH_NAMES[row.month - 1]}
                  </span>
                  <span
                    className={
                      active ? "text-[#0A0E14]" : "text-slate-300"
                    }
                  >
                    {row.avgHighF}°/{row.avgLowF}°
                  </span>
                  <span
                    className={
                      active
                        ? "text-[10px] text-[#0A0E14]/80"
                        : "text-[10px] text-slate-500"
                    }
                  >
                    {row.rainfallDays}d rain
                  </span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* US Passport Visa & Long-Stay Reference */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ShieldCheck className="h-5 w-5 text-[#C9A96E]" />
              US Passport Entry &amp; Border Telemetry
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={country.visa.isSchengen ? "amber" : "emerald"}
                className="font-mono"
              >
                {country.visa.isSchengen
                  ? "Schengen 90/180 Pool"
                  : "Non-Schengen Clock"}
              </Badge>
              <Badge variant="champagne" className="font-mono">
                Max Tourist: {country.visa.usTouristMaxDays} days
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <div className="rounded-lg border border-white/10 bg-[#0A0E14] p-3">
            <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
              Entry Rule
            </div>
            <p className="mt-1 text-slate-200">
              {country.visa.entryRequirement}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {country.visa.extensionNote}
            </p>
          </div>

          {country.visa.nearbyNonSchengenHubs.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Compass className="h-4 w-4 text-[#34D399]" />
              <span>
                Nearby non-Schengen reset hubs:{" "}
                <strong className="text-slate-100">
                  {country.visa.nearbyNonSchengenHubs.join(" · ")}
                </strong>
              </span>
            </div>
          )}

          <div className="space-y-2">
            <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
              Long-Stay / Retirement / Nomad Reference Pathways
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {country.visa.longStayOptions.map((opt) => (
                <div
                  key={opt.name}
                  className="rounded-lg border border-white/10 bg-[#0A0E14] p-3"
                >
                  <div className="font-medium text-[#E3C78F]">{opt.name}</div>
                  <p className="mt-1 text-xs text-slate-400">{opt.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricBox({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#0A0E14] p-3">
      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        {icon}
        <span>{label}</span>
      </div>
      <div className="mt-1 font-mono text-lg font-semibold text-slate-100">
        {value}
      </div>
    </div>
  );
}
