#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const USER_AGENT = "TheMeridianAtlas/1.0 (https://github.com/meridian-atlas; planning-reference)";

const MEDIA_TARGETS = [
  // Portugal
  { mediaKey: "portugal-porto", wikiTitle: "Porto", commonsQuery: "Porto Ribeira Douro", caption: "Porto riverfront and Dom Luís I Bridge" },
  { mediaKey: "portugal-lisbon", wikiTitle: "Lisbon", commonsQuery: "Lisbon Alfama", caption: "Lisbon historic district and Tagus overlook" },
  { mediaKey: "portugal-stay", wikiTitle: "Ribeira, Porto", commonsQuery: "Ribeira Porto", caption: "Ribeira residential facades, Porto" },
  { mediaKey: "portugal-food", wikiTitle: "Pastel de nata", commonsQuery: "Pastel de nata", caption: "Pastel de nata custard tart" },
  { mediaKey: "portugal-spa", wikiTitle: "Monchique", commonsQuery: "Caldas de Monchique", caption: "Monchique thermal mountain valley" },

  // Spain
  { mediaKey: "spain-barcelona", wikiTitle: "Barcelona", commonsQuery: "Barcelona Eixample", caption: "Barcelona urban grid and Mediterranean coast" },
  { mediaKey: "spain-girona", wikiTitle: "Girona", commonsQuery: "Girona Onyar", caption: "Girona Onyar riverfront facades" },
  { mediaKey: "spain-stay", wikiTitle: "Eixample", commonsQuery: "Eixample Barcelona", caption: "Eixample modernist apartment blocks" },
  { mediaKey: "spain-food", wikiTitle: "La Boqueria", commonsQuery: "Boqueria Barcelona", caption: "Mercat de la Boqueria food hall, Barcelona" },
  { mediaKey: "spain-excursion", wikiTitle: "Sagrada Família", commonsQuery: "Sagrada Familia Barcelona", caption: "Basílica de la Sagrada Família, Barcelona" },

  // Italy
  { mediaKey: "italy-venice", wikiTitle: "Venice", commonsQuery: "Venice Grand Canal", caption: "Venice Grand Canal architectural corridor" },
  { mediaKey: "italy-rome", wikiTitle: "Rome", commonsQuery: "Rome Colosseum", caption: "Rome historic center and Colosseum" },
  { mediaKey: "italy-sicily", wikiTitle: "Palermo", commonsQuery: "Palermo Sicily", caption: "Palermo historic quarter, Sicily" },
  { mediaKey: "italy-stay", wikiTitle: "Trastevere", commonsQuery: "Trastevere Rome", caption: "Trastevere residential quarter, Rome" },
  { mediaKey: "italy-food", wikiTitle: "Arancini", commonsQuery: "Arancini", caption: "Sicilian saffron arancini" },

  // France
  { mediaKey: "france-paris", wikiTitle: "Paris", commonsQuery: "Paris Seine Eiffel Tower", caption: "Paris Seine corridor and Eiffel Tower" },
  { mediaKey: "france-luberon", wikiTitle: "Gordes", commonsQuery: "Gordes Provence", caption: "Gordes stone hillside village, Luberon" },
  { mediaKey: "france-stay", wikiTitle: "Le Marais", commonsQuery: "Place des Vosges Paris", caption: "Le Marais residential square, Paris" },
  { mediaKey: "france-food", wikiTitle: "Croissant", commonsQuery: "Croissant pastry", caption: "Artisanal laminated French croissants" },
  { mediaKey: "france-gala", wikiTitle: "Palace of Versailles", commonsQuery: "Chateau de Versailles", caption: "Château de Versailles, Île-de-France" },

  // United Kingdom (London & Scotland)
  { mediaKey: "uk-london", wikiTitle: "London", commonsQuery: "London Thames", caption: "London Thames corridor and skyline" },
  { mediaKey: "uk-edinburgh", wikiTitle: "Edinburgh", commonsQuery: "Edinburgh Old Town", caption: "Edinburgh Old Town ridge, Scotland" },
  { mediaKey: "uk-stay", wikiTitle: "Marylebone", commonsQuery: "Marylebone London", caption: "Marylebone residential district, London" },
  { mediaKey: "uk-food", wikiTitle: "Borough Market", commonsQuery: "Borough Market London", caption: "Borough Market culinary hall, London" },
  { mediaKey: "uk-excursion", wikiTitle: "Edinburgh Castle", commonsQuery: "Edinburgh Castle", caption: "Edinburgh Castle atop Castle Rock" },

  // Greece
  { mediaKey: "greece-athens", wikiTitle: "Athens", commonsQuery: "Athens Acropolis", caption: "Athens Acropolis and urban basin" },
  { mediaKey: "greece-nafplio", wikiTitle: "Nafplio", commonsQuery: "Nafplio Greece", caption: "Nafplio harbor and Palamidi ridge" },
  { mediaKey: "greece-stay", wikiTitle: "Plaka", commonsQuery: "Plaka Athens", caption: "Plaka neoclassical neighborhood, Athens" },
  { mediaKey: "greece-food", wikiTitle: "Moussaka", commonsQuery: "Moussaka", caption: "Baked Greek moussaka" },
  { mediaKey: "greece-spa", wikiTitle: "Lake Vouliagmeni", commonsQuery: "Vouliagmeni lake", caption: "Lake Vouliagmeni thermal mineral lagoon" },

  // Albania
  { mediaKey: "albania-tirana", wikiTitle: "Tirana", commonsQuery: "Tirana Skanderbeg Square", caption: "Tirana central boulevard and Skanderbeg Square" },
  { mediaKey: "albania-sarande", wikiTitle: "Sarandë", commonsQuery: "Sarande Albania", caption: "Sarandë Ionian waterfront, Albanian Riviera" },
  { mediaKey: "albania-stay", wikiTitle: "Blloku", commonsQuery: "Tirana boulevard", caption: "Blloku residential district, Tirana" },
  { mediaKey: "albania-food", wikiTitle: "Börek", commonsQuery: "Byrek", caption: "Traditional baked layered byrek" },
  { mediaKey: "albania-excursion", wikiTitle: "Butrint", commonsQuery: "Butrint Albania", caption: "Butrint UNESCO archaeological site" },

  // Slovenia
  { mediaKey: "slovenia-ljubljana", wikiTitle: "Ljubljana", commonsQuery: "Ljubljana Triple Bridge", caption: "Ljubljana Ljubljanica riverfront and castle hill" },
  { mediaKey: "slovenia-bled", wikiTitle: "Lake Bled", commonsQuery: "Lake Bled Slovenia", caption: "Lake Bled and Julian Alps" },
  { mediaKey: "slovenia-piran", wikiTitle: "Piran", commonsQuery: "Piran Slovenia", caption: "Piran Venetian peninsula, Adriatic" },
  { mediaKey: "slovenia-food", wikiTitle: "Carniolan sausage", commonsQuery: "Kranjska klobasa", caption: "Carniolan sausage (Kranjska klobasa)" },
  { mediaKey: "slovenia-spa", wikiTitle: "Rogaška Slatina", commonsQuery: "Rogaska Slatina", caption: "Rogaška Slatina mineral spa pavilion" },

  // Mexico
  { mediaKey: "mexico-cdmx", wikiTitle: "Mexico City", commonsQuery: "Mexico City Reforma", caption: "Mexico City central corridor" },
  { mediaKey: "mexico-pv", wikiTitle: "Puerto Vallarta", commonsQuery: "Puerto Vallarta", caption: "Puerto Vallarta Banderas Bay shoreline" },
  { mediaKey: "mexico-stay", wikiTitle: "Colonia Roma", commonsQuery: "Colonia Roma Mexico City", caption: "Roma Norte tree-lined street, Mexico City" },
  { mediaKey: "mexico-food", wikiTitle: "Mole (sauce)", commonsQuery: "Mole poblano", caption: "Traditional Mexican mole dish" },
  { mediaKey: "mexico-excursion", wikiTitle: "Xochimilco", commonsQuery: "Xochimilco", caption: "Xochimilco chinampa canals" },

  // Argentina
  { mediaKey: "argentina-ba", wikiTitle: "Buenos Aires", commonsQuery: "Buenos Aires Obelisco", caption: "Buenos Aires central avenue" },
  { mediaKey: "argentina-mendoza", wikiTitle: "Mendoza, Argentina", commonsQuery: "Mendoza vineyards", caption: "Mendoza Andean foothills and vineyards" },
  { mediaKey: "argentina-stay", wikiTitle: "Palermo, Buenos Aires", commonsQuery: "Palermo Buenos Aires", caption: "Palermo neighborhood streetscape, Buenos Aires" },
  { mediaKey: "argentina-food", wikiTitle: "Asado", commonsQuery: "Asado Argentina", caption: "Argentine wood-fired parrilla asado" },
  { mediaKey: "argentina-excursion", wikiTitle: "Teatro Colón", commonsQuery: "Teatro Colon Buenos Aires", caption: "Teatro Colón opera house, Buenos Aires" },

  // Japan
  { mediaKey: "japan-tokyo", wikiTitle: "Tokyo", commonsQuery: "Tokyo skyline", caption: "Tokyo metropolitan skyline" },
  { mediaKey: "japan-kyoto", wikiTitle: "Kyoto", commonsQuery: "Kyoto Kiyomizu", caption: "Kyoto historic Higashiyama district" },
  { mediaKey: "japan-kanazawa", wikiTitle: "Kanazawa", commonsQuery: "Kanazawa Kenroku-en", caption: "Kanazawa Kenroku-en and Higashi Chaya" },
  { mediaKey: "japan-takayama", wikiTitle: "Takayama, Gifu", commonsQuery: "Takayama Gifu", caption: "Takayama preserved wooden town, Japanese Alps" },
  { mediaKey: "japan-food", wikiTitle: "Kaiseki", commonsQuery: "Kaiseki", caption: "Seasonal Japanese kaiseki presentation" },
  { mediaKey: "japan-spa", wikiTitle: "Onsen", commonsQuery: "Japanese onsen", caption: "Traditional Japanese geothermal onsen bath" },

  // South Korea
  { mediaKey: "korea-seoul", wikiTitle: "Seoul", commonsQuery: "Seoul skyline", caption: "Seoul metropolitan basin and Namsan" },
  { mediaKey: "korea-busan", wikiTitle: "Busan", commonsQuery: "Busan Haeundae", caption: "Busan coastal district and bay" },
  { mediaKey: "korea-stay", wikiTitle: "Bukchon Hanok Village", commonsQuery: "Bukchon Hanok Village", caption: "Bukchon traditional courtyard district, Seoul" },
  { mediaKey: "korea-food", wikiTitle: "Gwangjang Market", commonsQuery: "Gwangjang Market", caption: "Gwangjang covered culinary market, Seoul" },
  { mediaKey: "korea-spa", wikiTitle: "Jjimjilbang", commonsQuery: "Jjimjilbang Korea", caption: "Korean jjimjilbang thermal bathhouse" },

  // Malaysia
  { mediaKey: "malaysia-kl", wikiTitle: "Kuala Lumpur", commonsQuery: "Kuala Lumpur skyline", caption: "Kuala Lumpur city center skyline" },
  { mediaKey: "malaysia-penang", wikiTitle: "George Town, Penang", commonsQuery: "George Town Penang", caption: "George Town UNESCO shophouses, Penang" },
  { mediaKey: "malaysia-stay", wikiTitle: "Petronas Towers", commonsQuery: "Petronas Towers Kuala Lumpur", caption: "KLCC residential and park district" },
  { mediaKey: "malaysia-food", wikiTitle: "Char kway teow", commonsQuery: "Char kway teow", caption: "Penang wok-fried char kway teow" },
  { mediaKey: "malaysia-excursion", wikiTitle: "Batu Caves", commonsQuery: "Batu Caves", caption: "Batu Caves limestone sanctuary, Selangor" },

  // Singapore
  { mediaKey: "singapore-city", wikiTitle: "Singapore", commonsQuery: "Singapore Marina Bay", caption: "Singapore Marina Bay waterfront" },
  { mediaKey: "singapore-tiong", wikiTitle: "Tiong Bahru", commonsQuery: "Tiong Bahru Singapore", caption: "Tiong Bahru Art Deco residential estate" },
  { mediaKey: "singapore-stay", wikiTitle: "Marina Bay, Singapore", commonsQuery: "Marina Bay Sands", caption: "Marina Bay central district" },
  { mediaKey: "singapore-food", wikiTitle: "Hawker centre", commonsQuery: "Singapore hawker", caption: "UNESCO-listed Singapore hawker centre" },
  { mediaKey: "singapore-excursion", wikiTitle: "Gardens by the Bay", commonsQuery: "Gardens by the Bay", caption: "Gardens by the Bay botanical domes" },

  // Thailand
  { mediaKey: "thailand-bangkok", wikiTitle: "Bangkok", commonsQuery: "Bangkok Chao Phraya", caption: "Bangkok Chao Phraya riverfront and skyline" },
  { mediaKey: "thailand-chiangmai", wikiTitle: "Chiang Mai", commonsQuery: "Chiang Mai", caption: "Chiang Mai northern basin and temples" },
  { mediaKey: "thailand-stay", wikiTitle: "Sukhumvit Road", commonsQuery: "Sukhumvit Bangkok", caption: "Sukhumvit transit corridor, Bangkok" },
  { mediaKey: "thailand-food", wikiTitle: "Pad thai", commonsQuery: "Pad Thai", caption: "Classic Thai stir-fried pad thai" },
  { mediaKey: "thailand-spa", wikiTitle: "Wat Pho", commonsQuery: "Wat Pho Bangkok", caption: "Wat Pho traditional massage school, Bangkok" },

  // Vietnam
  { mediaKey: "vietnam-hcmc", wikiTitle: "Ho Chi Minh City", commonsQuery: "Ho Chi Minh City skyline", caption: "Ho Chi Minh City District 1 riverfront" },
  { mediaKey: "vietnam-danang", wikiTitle: "Da Nang", commonsQuery: "Da Nang Dragon Bridge", caption: "Da Nang coastal skyline and Han River" },
  { mediaKey: "vietnam-stay", wikiTitle: "Hội An", commonsQuery: "Hoi An Vietnam", caption: "Hội An historic riverside quarter" },
  { mediaKey: "vietnam-food", wikiTitle: "Pho", commonsQuery: "Pho noodle soup", caption: "Vietnamese aromatic beef pho" },
  { mediaKey: "vietnam-excursion", wikiTitle: "Bến Thành Market", commonsQuery: "Ben Thanh Market", caption: "Bến Thành central market, District 1" },

  // Philippines
  { mediaKey: "philippines-palawan", wikiTitle: "El Nido, Palawan", commonsQuery: "El Nido Palawan", caption: "El Nido karst lagoons, Palawan" },
  { mediaKey: "philippines-cebu", wikiTitle: "Cebu City", commonsQuery: "Cebu City", caption: "Cebu metropolitan waterfront" },
  { mediaKey: "philippines-stay", wikiTitle: "Coron, Palawan", commonsQuery: "Coron Palawan", caption: "Coron Island limestone bay, Palawan" },
  { mediaKey: "philippines-food", wikiTitle: "Lechon", commonsQuery: "Lechon Philippines", caption: "Visayan roasted lechon" },
  { mediaKey: "philippines-excursion", wikiTitle: "Puerto Princesa Subterranean River National Park", commonsQuery: "Puerto Princesa Underground River", caption: "Puerto Princesa subterranean karst river" },

  // Indonesia (Bali)
  { mediaKey: "indonesia-ubud", wikiTitle: "Ubud", commonsQuery: "Ubud Bali", caption: "Ubud terraced highland valley, Bali" },
  { mediaKey: "indonesia-canggu", wikiTitle: "Canggu", commonsQuery: "Canggu Bali", caption: "Canggu southwestern surf coast, Bali" },
  { mediaKey: "indonesia-stay", wikiTitle: "Sanur, Bali", commonsQuery: "Sanur Bali", caption: "Sanur lagoon promenade, Bali" },
  { mediaKey: "indonesia-food", wikiTitle: "Nasi campur", commonsQuery: "Nasi campur Bali", caption: "Balinese nasi campur platter" },
  { mediaKey: "indonesia-spa", wikiTitle: "Uluwatu, Bali", commonsQuery: "Uluwatu Bali", caption: "Uluwatu limestone headland, Bali" },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, options = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, options);
    if (res.status === 429 || res.status >= 500) {
      await sleep(500 * (attempt + 1));
      continue;
    }
    return res;
  }
  return null;
}

async function fetchJson(url) {
  const res = await fetchWithRetry(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res || !res.ok) return null;
  return res.json();
}

async function verifyImageUrl(url) {
  if (!url || !url.startsWith("https://")) return false;
  try {
    const res = await fetchWithRetry(url, {
      method: "HEAD",
      headers: { "User-Agent": USER_AGENT },
    });
    if (res && res.ok) return true;
    const getRes = await fetchWithRetry(url, {
      method: "GET",
      headers: { "User-Agent": USER_AGENT, Range: "bytes=0-1024" },
    });
    return Boolean(getRes && getRes.ok);
  } catch {
    return false;
  }
}

async function getCommonsMetaForFile(fileUrl) {
  const decoded = decodeURIComponent(fileUrl);
  const parts = decoded.split("/");
  const thumbIdx = parts.indexOf("thumb");
  let filename = parts[parts.length - 1];
  if (thumbIdx !== -1 && parts[thumbIdx + 3]) {
    filename = parts[thumbIdx + 3];
  }
  if (!filename) return { attribution: "Wikimedia Commons contributor", license: "CC BY-SA" };
  const apiUrl =
    "https://commons.wikimedia.org/w/api.php?action=query&titles=File:" +
    encodeURIComponent(filename) +
    "&prop=imageinfo&iiprop=extmetadata&format=json";
  const data = await fetchJson(apiUrl);
  const pages = data?.query?.pages;
  const firstPage = pages ? Object.values(pages)[0] : null;
  const meta = firstPage?.imageinfo?.[0]?.extmetadata;
  const rawArtist = meta?.Artist?.value?.replace(/<[^>]+>/g, "").trim();
  const rawLicense = meta?.LicenseShortName?.value?.trim();
  return {
    attribution: rawArtist ? rawArtist.slice(0, 90) : "Wikimedia Commons contributor",
    license: rawLicense || "CC BY-SA / Public Domain",
  };
}

async function resolveFromCommonsSearch(query) {
  const apiUrl =
    "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=" +
    encodeURIComponent(query + " filetype:bitmap") +
    "&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json";
  const data = await fetchJson(apiUrl);
  const pages = data?.query?.pages;
  if (!pages) return null;
  for (const page of Object.values(pages)) {
    const info = page?.imageinfo?.[0];
    const url = info?.thumburl || info?.url;
    if (url && !url.endsWith(".svg") && (await verifyImageUrl(url))) {
      const meta = info.extmetadata || {};
      const artist = meta.Artist?.value?.replace(/<[^>]+>/g, "").trim();
      const license = meta.LicenseShortName?.value?.trim();
      return {
        url,
        attribution: artist ? artist.slice(0, 90) : "Wikimedia Commons contributor",
        license: license || "CC BY-SA",
        sourcePage: info.descriptionurl || "https://commons.wikimedia.org",
      };
    }
  }
  return null;
}

async function resolveTarget(target) {
  const summaryUrl =
    "https://en.wikipedia.org/api/rest_v1/page/summary/" +
    encodeURIComponent(target.wikiTitle.replace(/ /g, "_"));
  const summary = await fetchJson(summaryUrl);

  const candidates = [
    summary?.thumbnail?.source,
    summary?.originalimage?.source,
  ].filter((u) => u && !u.endsWith(".svg"));

  for (const candidateUrl of candidates) {
    if (await verifyImageUrl(candidateUrl)) {
      const meta = await getCommonsMetaForFile(candidateUrl);
      return {
        mediaKey: target.mediaKey,
        url: candidateUrl,
        caption: target.caption,
        attribution: meta.attribution,
        license: meta.license,
        sourcePage:
          summary?.content_urls?.desktop?.page ||
          `https://en.wikipedia.org/wiki/${encodeURIComponent(target.wikiTitle)}`,
      };
    }
  }

  const commons = await resolveFromCommonsSearch(target.commonsQuery);
  if (commons) {
    return {
      mediaKey: target.mediaKey,
      url: commons.url,
      caption: target.caption,
      attribution: commons.attribution,
      license: commons.license,
      sourcePage: commons.sourcePage,
    };
  }

  throw new Error(`Failed to resolve verified image for ${target.mediaKey} (${target.wikiTitle})`);
}

async function main() {
  const outPath = path.resolve(process.cwd(), "src/data/verified-media.json");
  let existing = {};
  if (fs.existsSync(outPath)) {
    try {
      existing = JSON.parse(fs.readFileSync(outPath, "utf8"));
    } catch {
      existing = {};
    }
  }

  const results = { ...existing };
  const concurrency = 2;
  for (let i = 0; i < MEDIA_TARGETS.length; i += concurrency) {
    const batch = MEDIA_TARGETS.slice(i, i + concurrency);
    const resolved = await Promise.all(
      batch.map(async (t) => {
        if (results[t.mediaKey]?.url) return results[t.mediaKey];
        return resolveTarget(t);
      })
    );
    for (const item of resolved) {
      results[item.mediaKey] = item;
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(results, null, 2) + "\n", "utf8");
    console.log(`Verified ${Math.min(i + concurrency, MEDIA_TARGETS.length)}/${MEDIA_TARGETS.length} media assets...`);
    await sleep(150);
  }

  console.log(`Saved ${Object.keys(results).length} verified media URLs to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
