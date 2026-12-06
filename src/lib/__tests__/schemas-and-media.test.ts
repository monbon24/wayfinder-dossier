import { describe, it, expect } from "vitest";
import { CountryDossierSchema } from "@/schemas/atlas";
import { ALL_COUNTRIES, COUNTRY_BY_SLUG } from "@/data/countries";
import verifiedMedia from "@/data/verified-media.json";

const BANNED_PROMO_PATTERNS = [
  /\bbreathtaking\b/i,
  /\bnestled\b/i,
  /\bvibrant\b/i,
  /\bhidden gem\b/i,
  /\bunforgettable\b/i,
  /\bsomething for everyone\b/i,
  /\bmust-see\b/i,
  /\bparadise\b/i,
  /\bmagical\b/i,
];

function collectStrings(value: unknown, path = ""): Array<{ path: string; text: string }> {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectStrings(item, `${path}[${idx}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
      collectStrings(v, path ? `${path}.${k}` : k)
    );
  }
  return [];
}

describe("The Meridian Atlas — Country Schemas, Media Integrity & Zero-Spin Invariant", () => {
  it("contains all 18 requested countries and validates every dossier against CountryDossierSchema", () => {
    const expectedSlugs = [
      "portugal",
      "spain",
      "italy",
      "france",
      "united-kingdom",
      "greece",
      "albania",
      "slovenia",
      "mexico",
      "argentina",
      "japan",
      "south-korea",
      "malaysia",
      "singapore",
      "thailand",
      "vietnam",
      "philippines",
      "indonesia",
    ];

    expect(ALL_COUNTRIES).toHaveLength(18);
    for (const slug of expectedSlugs) {
      const country = COUNTRY_BY_SLUG[slug];
      expect(country, `Missing country ${slug}`).toBeDefined();
      const parsed = CountryDossierSchema.safeParse(country);
      expect(parsed.success, `Schema validation failed for ${slug}`).toBe(true);
      expect(country.researchDepth, `Expected deep pass for ${slug}`).toBe("deep");
      expect(country.vettedStays.length, `Stays < 3 in ${slug}`).toBeGreaterThanOrEqual(3);
      expect(country.masteryPrograms.length, `Mastery < 5 in ${slug}`).toBeGreaterThanOrEqual(5);
      expect(country.diningSpasExcursions.length, `Dining/Spa < 5 in ${slug}`).toBeGreaterThanOrEqual(5);
      expect(country.eventsCalendar.length, `Events < 3 in ${slug}`).toBeGreaterThanOrEqual(3);
      for (const dse of country.diningSpasExcursions) {
        expect(dse.menuHighlights.length).toBeGreaterThanOrEqual(2);
      }
      expect(country.climateByMonth).toHaveLength(12);
      expect(country.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("documents verified retirement/pensionado visa telemetry across all 18 countries", () => {
    const retirementEligible = new Set([
      "portugal",
      "spain",
      "italy",
      "france",
      "greece",
      "albania",
      "mexico",
      "argentina",
      "malaysia",
      "thailand",
      "philippines",
      "indonesia",
    ]);
    const nonRetirement = new Set([
      "united-kingdom",
      "slovenia",
      "japan",
      "south-korea",
      "singapore",
      "vietnam",
    ]);

    for (const country of ALL_COUNTRIES) {
      const rv = country.visa.retirementVisa;
      expect(rv.programName.length, `Missing programName in ${country.slug}`).toBeGreaterThan(0);
      expect(rv.minAgeNote.length, `Missing minAgeNote in ${country.slug}`).toBeGreaterThan(0);
      expect(rv.financialThreshold.length, `Missing financialThreshold in ${country.slug}`).toBeGreaterThan(0);
      expect(rv.dependentsNote.length, `Missing dependentsNote in ${country.slug}`).toBeGreaterThan(0);
      expect(rv.durationAndRenewal.length, `Missing durationAndRenewal in ${country.slug}`).toBeGreaterThan(0);
      expect(rv.factualNote.length, `Missing factualNote in ${country.slug}`).toBeGreaterThan(0);

      if (retirementEligible.has(country.slug)) {
        expect(rv.available, `${country.slug} should have retirementVisa.available = true`).toBe(true);
      } else {
        expect(nonRetirement.has(country.slug), `Unexpected slug ${country.slug}`).toBe(true);
        expect(rv.available, `${country.slug} should have retirementVisa.available = false`).toBe(false);
      }
    }
  });

  it("ensures every photograph URL originates from verified-media.json and uses https://", () => {
    const mediaMap = verifiedMedia as Record<string, { url: string; attribution: string }>;
    for (const country of ALL_COUNTRIES) {
      const photos = [
        ...country.microLocations.map((m) => m.photo),
        ...country.vettedStays.flatMap((s) => s.photos),
        ...country.diningSpasExcursions.map((d) => d.photo),
      ];
      expect(photos.length).toBeGreaterThanOrEqual(6);
      for (const photo of photos) {
        expect(photo.url).toMatch(/^https:\/\//);
        expect(mediaMap[photo.mediaKey]).toBeDefined();
        expect(mediaMap[photo.mediaKey].url).toBe(photo.url);
      }
    }
  });

  it("enforces zero promotional fluff across all 18 country dossiers", () => {
    for (const country of ALL_COUNTRIES) {
      const strings = collectStrings(country, country.slug);
      for (const { path, text } of strings) {
        for (const pattern of BANNED_PROMO_PATTERNS) {
          expect(
            pattern.test(text),
            `Banned promotional term matched ${pattern} at ${path}: "${text}"`
          ).toBe(false);
        }
      }
    }
  });
});
