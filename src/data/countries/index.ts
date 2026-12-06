import type { CountryDossier } from "@/schemas/atlas";
import { portugalDossier } from "./portugal";
import { spainDossier } from "./spain";
import { italyDossier } from "./italy";
import { franceDossier } from "./france";
import { unitedKingdomDossier } from "./united-kingdom";
import { greeceDossier } from "./greece";
import { albaniaDossier } from "./albania";
import { sloveniaDossier } from "./slovenia";
import { mexicoDossier } from "./mexico";
import { argentinaDossier } from "./argentina";
import { japanDossier } from "./japan";
import { southKoreaDossier } from "./south-korea";
import { malaysiaDossier } from "./malaysia";
import { singaporeDossier } from "./singapore";
import { thailandDossier } from "./thailand";
import { vietnamDossier } from "./vietnam";
import { philippinesDossier } from "./philippines";
import { indonesiaDossier } from "./indonesia";

export const ALL_COUNTRIES: CountryDossier[] = [
  portugalDossier,
  spainDossier,
  italyDossier,
  franceDossier,
  unitedKingdomDossier,
  greeceDossier,
  albaniaDossier,
  sloveniaDossier,
  mexicoDossier,
  argentinaDossier,
  japanDossier,
  southKoreaDossier,
  malaysiaDossier,
  singaporeDossier,
  thailandDossier,
  vietnamDossier,
  philippinesDossier,
  indonesiaDossier,
];

export const COUNTRY_BY_SLUG: Record<string, CountryDossier> = Object.fromEntries(
  ALL_COUNTRIES.map((country) => [country.slug, country])
);
