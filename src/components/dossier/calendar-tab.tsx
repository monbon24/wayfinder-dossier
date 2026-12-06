"use client";

import { Calendar, ExternalLink } from "lucide-react";
import { FULL_MONTH_NAMES, MONTH_NAMES } from "@/lib/telemetry";
import type { CountryDossier } from "@/schemas/atlas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CalendarTab({
  country,
  selectedMonth,
}: {
  country: CountryDossier;
  selectedMonth: number;
}) {
  const inMonth = country.eventsCalendar.filter((ev) =>
    ev.months.includes(selectedMonth)
  );
  const otherMonths = country.eventsCalendar.filter(
    (ev) => !ev.months.includes(selectedMonth)
  );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[#E3C78F]">
          <Calendar className="h-4 w-4" />
          <span>Events Active in {FULL_MONTH_NAMES[selectedMonth - 1]}</span>
        </div>

        {inMonth.length === 0 ? (
          <Card className="p-4 text-sm text-slate-400">
            No major flagship events flagged for{" "}
            {FULL_MONTH_NAMES[selectedMonth - 1]}; review the annual calendar
            below.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {inMonth.map((ev) => (
              <EventCard key={ev.id} event={ev} highlighted />
            ))}
          </div>
        )}
      </div>

      {otherMonths.length > 0 && (
        <div className="space-y-3">
          <div className="font-mono text-xs uppercase tracking-wider text-slate-400">
            Other Notable Months
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {otherMonths.map((ev) => (
              <EventCard key={ev.id} event={ev} highlighted={false} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  highlighted,
}: {
  event: CountryDossier["eventsCalendar"][number];
  highlighted: boolean;
}) {
  return (
    <Card className={highlighted ? "border-[#C9A96E]/40" : ""}>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={highlighted ? "champagne" : "default"}>
            {event.months.map((m) => MONTH_NAMES[m - 1]).join(" · ")}
          </Badge>
          <Badge variant="default">{event.category}</Badge>
        </div>
        <CardTitle className="pt-1 text-lg">{event.name}</CardTitle>
        <p className="text-xs text-slate-400">{event.city}</p>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-slate-300">
        <p>{event.factualBrief}</p>
        {event.officialUrl && (
          <a
            href={event.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#0A0E14] px-3.5 py-2 text-xs font-medium text-[#E3C78F] hover:border-[#C9A96E]"
          >
            <span>Event Reference</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </CardContent>
    </Card>
  );
}
