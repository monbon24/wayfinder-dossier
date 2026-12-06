import { z } from "zod";

export const MonthNumberSchema = z.number().int().min(1).max(12);

export const VerifiedPhotoSchema = z.object({
  mediaKey: z.string().min(1),
  url: z.string().url().startsWith("https://"),
  caption: z.string().min(1),
  attribution: z.string().min(1),
  license: z.string().min(1),
  sourcePage: z.string().url().optional(),
});

export const MonthlyClimateSchema = z.object({
  month: MonthNumberSchema,
  avgHighF: z.number(),
  avgLowF: z.number(),
  rainfallDays: z.number().min(0).max(31),
  humidityPct: z.number().min(0).max(100),
  daylightHours: z.number().min(0).max(24),
  seaTempF: z.number().nullable(),
  conditionsNote: z.string().min(1),
});

export const RetirementVisaSchema = z.object({
  available: z.boolean(),
  programName: z.string().min(1),
  category: z.enum([
    "pensionado",
    "retirement-passive-income",
    "wealth-deposit-long-stay",
    "none",
  ]),
  minAgeNote: z.string().min(1),
  financialThreshold: z.string().min(1),
  dependentsNote: z.string().min(1),
  durationAndRenewal: z.string().min(1),
  factualNote: z.string().min(1),
});

export const VisaTelemetrySchema = z.object({
  usTouristMaxDays: z.number().int().positive(),
  isSchengen: z.boolean(),
  entryRequirement: z.string().min(1),
  extensionNote: z.string().min(1),
  retirementVisa: RetirementVisaSchema,
  longStayOptions: z.array(
    z.object({
      name: z.string().min(1),
      summary: z.string().min(1),
    })
  ),
  nearbyNonSchengenHubs: z.array(z.string()).default([]),
});

export const CostBreakdownSchema = z.object({
  lodging2to3BrUsd: z.number().nonnegative(),
  groceriesDiningUsd: z.number().nonnegative(),
  luxurySpasUsd: z.number().nonnegative(),
  workshopsExcursionsUsd: z.number().nonnegative(),
  costTier: z.enum(["low", "moderate", "elevated", "high"]),
});

export const MicroLocationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  profile: z.string().min(1),
  monthlyTotalEstimateUsd: z.number().positive(),
  transitAndFiberNote: z.string().min(1),
  photo: VerifiedPhotoSchema,
});

export const VettedStaySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  neighborhood: z.string().min(1),
  stayType: z.enum([
    "aparthotel",
    "serviced-residence",
    "mid-term-platform",
    "villa-compound",
  ]),
  bedrooms: z.string().min(1),
  monthlyRangeUsd: z.tuple([z.number().positive(), z.number().positive()]),
  tierBreakdownUsd: z.object({
    low: z.number().positive(),
    mid: z.number().positive(),
    luxury: z.number().positive(),
  }),
  amenitiesNote: z.string().min(1),
  referenceUrl: z.string().url(),
  photos: z.array(VerifiedPhotoSchema).min(1),
});

export const MasteryProgramSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  city: z.string().min(1),
  domain: z.enum([
    "culinary",
    "metalwork-craft",
    "engineering-robotics",
    "martial-arts-athletic",
    "marine-diving-sailing",
    "fine-arts-heritage",
  ]),
  ageSuitability: z.string().min(1),
  languageNote: z.string().min(1),
  priceEstimateUsd: z.string().min(1),
  factualOverview: z.string().min(1),
  officialUrl: z.string().url(),
});

export const DiningSpaExcursionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  kind: z.enum(["dining", "thermal-spa", "excursion"]),
  subCategory: z.string().min(1),
  priceBandUsd: z.string().min(1),
  menuHighlights: z.array(z.string().min(1)).min(2),
  factualBrief: z.string().min(1),
  officialUrl: z.string().url(),
  photo: VerifiedPhotoSchema,
});

export const CulturalEventSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  months: z.array(MonthNumberSchema).min(1),
  category: z.enum([
    "festival",
    "bloom-season",
    "sport-tournament",
    "cultural-gala",
    "harvest",
  ]),
  factualBrief: z.string().min(1),
  officialUrl: z.string().url().optional(),
});

export const CountryDossierSchema = z.object({
  slug: z.string().min(1),
  isoCode: z.string().length(2),
  name: z.string().min(1),
  region: z.enum(["europe", "asia", "americas", "oceania"]),
  coordinates: z.object({ lat: z.number(), lng: z.number() }),
  lastVerified: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  researchDepth: z.enum(["deep", "baseline"]).default("baseline"),
  curiosityTags: z.object({
    hasSignatureMastery: z.boolean(),
    hasThermalSpas: z.boolean(),
    hasIconicFoodMarkets: z.boolean(),
  }),
  executiveBrief: z.string().min(1),
  visa: VisaTelemetrySchema,
  monthlyCostBaseline: CostBreakdownSchema,
  climateByMonth: z.array(MonthlyClimateSchema).length(12),
  microLocations: z.array(MicroLocationSchema).min(2),
  vettedStays: z.array(VettedStaySchema).min(2),
  masteryPrograms: z.array(MasteryProgramSchema).min(2),
  diningSpasExcursions: z.array(DiningSpaExcursionSchema).min(3),
  eventsCalendar: z.array(CulturalEventSchema).min(2),
});

export const ScenarioStopSchema = z.object({
  id: z.string().min(1),
  countrySlug: z.string().min(1),
  microLocationId: z.string().optional(),
  arrivalMonth: MonthNumberSchema,
  arrivalYear: z.number().int().min(2026).max(2045),
  durationUnit: z.enum(["weeks", "months"]),
  durationValue: z.number().positive(),
  repositioningFlightUsd: z.number().nonnegative().default(0),
  customMonthlyOverrideUsd: z.number().positive().optional(),
});

export const TravelScenarioSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  stops: z.array(ScenarioStopSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const FinancialSettingsSchema = z.object({
  monthlyIncomeCeilingUsd: z.number().positive().default(11500),
  targetMonthlySpendUsd: z.number().positive().default(8000),
});

export const ExportPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  financialSettings: FinancialSettingsSchema,
  scenarios: z.array(TravelScenarioSchema).min(1),
  shortlistSlugs: z.array(z.string()).optional(),
});

export type VerifiedPhoto = z.infer<typeof VerifiedPhotoSchema>;
export type MonthlyClimate = z.infer<typeof MonthlyClimateSchema>;
export type RetirementVisa = z.infer<typeof RetirementVisaSchema>;
export type VisaTelemetry = z.infer<typeof VisaTelemetrySchema>;
export type CostBreakdown = z.infer<typeof CostBreakdownSchema>;
export type MicroLocation = z.infer<typeof MicroLocationSchema>;
export type VettedStay = z.infer<typeof VettedStaySchema>;
export type MasteryProgram = z.infer<typeof MasteryProgramSchema>;
export type DiningSpaExcursion = z.infer<typeof DiningSpaExcursionSchema>;
export type CulturalEvent = z.infer<typeof CulturalEventSchema>;
export type CountryDossier = z.infer<typeof CountryDossierSchema>;
export type ScenarioStop = z.infer<typeof ScenarioStopSchema>;
export type TravelScenario = z.infer<typeof TravelScenarioSchema>;
export type FinancialSettings = z.infer<typeof FinancialSettingsSchema>;
