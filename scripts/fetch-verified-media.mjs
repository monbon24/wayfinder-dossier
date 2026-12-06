#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const USER_AGENT = "WayfinderDossier/1.0 (https://github.com/monbon24/wayfinder-dossier; planning-reference)";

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

  // Expanded Deep-Pass Photography Across All 18 Countries
  { mediaKey: "portugal-bolhao", wikiTitle: "Mercado do Bolhão", commonsQuery: "Mercado do Bolhao Porto", caption: "Mercado do Bolhão iron-and-stone market hall, Porto" },
  { mediaKey: "portugal-douro", wikiTitle: "Douro Valley", commonsQuery: "Douro river vineyards", caption: "Douro Valley terraced river corridor" },
  { mediaKey: "portugal-chiado", wikiTitle: "Chiado", commonsQuery: "Chiado Lisbon", caption: "Chiado district streetscape, Lisbon" },

  { mediaKey: "spain-gracia", wikiTitle: "Gràcia", commonsQuery: "Gracia Barcelona square", caption: "Vila de Gràcia pedestrian plaza, Barcelona" },
  { mediaKey: "spain-paella", wikiTitle: "Paella", commonsQuery: "Seafood paella Spain", caption: "Spanish saffron seafood paella" },
  { mediaKey: "spain-sitges", wikiTitle: "Sitges", commonsQuery: "Sitges coast Spain", caption: "Sitges Mediterranean waterfront" },
  { mediaKey: "spain-poblenou", wikiTitle: "El Poblenou", commonsQuery: "Poblenou Barcelona", caption: "Poblenou innovation and coastal district, Barcelona" },

  { mediaKey: "italy-prati", wikiTitle: "Castel Sant'Angelo", commonsQuery: "Castel Sant'Angelo Rome", caption: "Prati / Tiber corridor near Castel Sant'Angelo" },
  { mediaKey: "italy-ortigia", wikiTitle: "Ortygia", commonsQuery: "Ortigia Syracuse Sicily", caption: "Ortigia limestone waterfront, Syracuse" },
  { mediaKey: "italy-cannaregio", wikiTitle: "Cannaregio", commonsQuery: "Cannaregio Venice canal", caption: "Cannaregio residential canal, Venice" },
  { mediaKey: "italy-carbonara", wikiTitle: "Carbonara", commonsQuery: "Spaghetti alla carbonara Rome", caption: "Roman pasta alla carbonara" },

  { mediaKey: "france-lourmarin", wikiTitle: "Lourmarin", commonsQuery: "Lourmarin Provence", caption: "Lourmarin stone streetscape, Luberon" },
  { mediaKey: "france-batignolles", wikiTitle: "Montmartre", commonsQuery: "Montmartre Paris streets", caption: "17th/18th arrondissement hillside streets, Paris" },
  { mediaKey: "france-macaron", wikiTitle: "Macaron", commonsQuery: "French macarons Paris", caption: "Parisian patisserie macarons" },
  { mediaKey: "france-vaux", wikiTitle: "Vaux-le-Vicomte", commonsQuery: "Chateau de Vaux-le-Vicomte", caption: "Château de Vaux-le-Vicomte estate and gardens" },

  { mediaKey: "uk-kensington", wikiTitle: "South Kensington", commonsQuery: "South Kensington London", caption: "South Kensington museum district, London" },
  { mediaKey: "uk-stockbridge", wikiTitle: "Dean Village", commonsQuery: "Dean Village Edinburgh", caption: "Water of Leith stone terrace near Stockbridge, Edinburgh" },
  { mediaKey: "uk-highlands", wikiTitle: "Glen Coe", commonsQuery: "Glencoe Scottish Highlands", caption: "Glen Coe valley, Scottish Highlands" },
  { mediaKey: "uk-afternoon-tea", wikiTitle: "Tea (meal)", commonsQuery: "British afternoon tea", caption: "Traditional tiered British afternoon tea" },

  { mediaKey: "greece-koukaki", wikiTitle: "Philopappos Monument", commonsQuery: "Philopappos Hill Athens", caption: "Philopappos ridge bordering Koukaki, Athens" },
  { mediaKey: "greece-varvakios", wikiTitle: "Souvlaki", commonsQuery: "Greek souvlaki pita", caption: "Greek charcoal-grilled souvlaki" },
  { mediaKey: "greece-delphi", wikiTitle: "Delphi", commonsQuery: "Delphi temple Apollo Greece", caption: "Sanctuary of Apollo at Delphi" },
  { mediaKey: "greece-chania", wikiTitle: "Chania", commonsQuery: "Chania Venetian harbor Crete", caption: "Chania Venetian harbor, Crete" },

  { mediaKey: "albania-pazari", wikiTitle: "Berat", commonsQuery: "Berat Albania houses", caption: "Berat historic Ottoman stone quarter" },
  { mediaKey: "albania-himare", wikiTitle: "Himarë", commonsQuery: "Himare Albania beach", caption: "Himarë Ionian cove, Albanian Riviera" },
  { mediaKey: "albania-kruje", wikiTitle: "Krujë Castle", commonsQuery: "Kruja Castle Albania", caption: "Krujë hillside fortress and bazaar" },
  { mediaKey: "albania-tavakosi", wikiTitle: "Tavë kosi", commonsQuery: "Tave kosi Albania", caption: "Albanian baked lamb and yogurt tavë kosi" },

  { mediaKey: "slovenia-kobarid", wikiTitle: "Soča", commonsQuery: "Soca River Slovenia", caption: "Soča River alpine gorge, Slovenia" },
  { mediaKey: "slovenia-kropa", wikiTitle: "Radovljica", commonsQuery: "Radovljica Slovenia", caption: "Radovljica historic square near Kropa" },
  { mediaKey: "slovenia-postojna", wikiTitle: "Postojna Cave", commonsQuery: "Postojna Cave Slovenia", caption: "Postojna karst cave chamber" },
  { mediaKey: "slovenia-potica", wikiTitle: "Bled cream cake", commonsQuery: "Kremšnita Bled cake", caption: "Bled cream cake (Kremšnita)" },

  { mediaKey: "mexico-condesa", wikiTitle: "Condesa", commonsQuery: "Parque Mexico Condesa", caption: "Parque México pedestrian boulevard, Condesa" },
  { mediaKey: "mexico-polanco", wikiTitle: "Polanco, Mexico City", commonsQuery: "Polanco Mexico City", caption: "Polanco avenue corridor, Mexico City" },
  { mediaKey: "mexico-tacos", wikiTitle: "Tacos al pastor", commonsQuery: "Tacos al pastor Mexico", caption: "Mexico City tacos al pastor" },
  { mediaKey: "mexico-sayulita", wikiTitle: "Sayulita", commonsQuery: "Sayulita Nayarit beach", caption: "Sayulita Pacific surf bay north of Puerto Vallarta" },

  { mediaKey: "argentina-recoleta", wikiTitle: "Recoleta, Buenos Aires", commonsQuery: "Recoleta Buenos Aires", caption: "Recoleta French-style avenue, Buenos Aires" },
  { mediaKey: "argentina-santelmo", wikiTitle: "San Telmo, Buenos Aires", commonsQuery: "San Telmo market Buenos Aires", caption: "San Telmo Sunday market corridor, Buenos Aires" },
  { mediaKey: "argentina-empanada", wikiTitle: "Empanada", commonsQuery: "Argentine empanadas", caption: "Hand-crimped Argentine baked empanadas" },
  { mediaKey: "argentina-tigre", wikiTitle: "Tigre, Buenos Aires", commonsQuery: "Tigre Delta Argentina", caption: "Paraná River delta waterways at Tigre" },

  { mediaKey: "japan-ebisu", wikiTitle: "Shibuya", commonsQuery: "Ebisu Tokyo", caption: "Ebisu / Shibuya residential-commercial corridor, Tokyo" },
  { mediaKey: "japan-gion", wikiTitle: "Gion", commonsQuery: "Gion Kyoto wooden street", caption: "Gion preserved wooden machiya quarter, Kyoto" },
  { mediaKey: "japan-seki", wikiTitle: "Japanese kitchen knife", commonsQuery: "Japanese forged chef knife", caption: "Hand-forged Japanese carbon-steel blade" },
  { mediaKey: "japan-ramen", wikiTitle: "Ramen", commonsQuery: "Tokyo ramen bowl", caption: "Japanese artisan broth ramen" },

  { mediaKey: "korea-gangnam", wikiTitle: "Gangnam District", commonsQuery: "Gangnam Seoul", caption: "Gangnam commercial corridor, Seoul" },
  { mediaKey: "korea-hongdae", wikiTitle: "Hongdae, Seoul", commonsQuery: "Hongdae Seoul street", caption: "Hongdae pedestrian district, Seoul" },
  { mediaKey: "korea-bibimbap", wikiTitle: "Bibimbap", commonsQuery: "Dolsot bibimbap Korea", caption: "Stone-pot dolsot bibimbap" },
  { mediaKey: "korea-gyeongju", wikiTitle: "Gyeongju", commonsQuery: "Bulguksa Gyeongju Korea", caption: "Gyeongju historic Silla complex" },

  { mediaKey: "malaysia-bangsar", wikiTitle: "Bangsar", commonsQuery: "Bangsar Kuala Lumpur", caption: "Bangsar residential district, Kuala Lumpur" },
  { mediaKey: "malaysia-laksa", wikiTitle: "Laksa", commonsQuery: "Penang Assam Laksa", caption: "Penang tamarind asam laksa" },
  { mediaKey: "malaysia-cameron", wikiTitle: "Cameron Highlands", commonsQuery: "Cameron Highlands tea plantation", caption: "Cameron Highlands cool tea terraces" },
  { mediaKey: "malaysia-kekloksi", wikiTitle: "Kek Lok Si", commonsQuery: "Kek Lok Si Penang", caption: "Kek Lok Si hillside complex, Penang" },

  { mediaKey: "singapore-orchard", wikiTitle: "Orchard Road", commonsQuery: "Orchard Road Singapore", caption: "Orchard Road tree-lined residential corridor" },
  { mediaKey: "singapore-kampong", wikiTitle: "Kampong Glam", commonsQuery: "Kampong Glam Singapore", caption: "Kampong Glam shophouses, Singapore" },
  { mediaKey: "singapore-crab", wikiTitle: "Chilli crab", commonsQuery: "Singapore chilli crab", caption: "Singapore mud crab in chilli-tomato glaze" },
  { mediaKey: "singapore-sentosa", wikiTitle: "Sentosa", commonsQuery: "Sentosa coast Singapore", caption: "Sentosa southern island promenade" },

  { mediaKey: "thailand-nimman", wikiTitle: "Wat Phra Singh", commonsQuery: "Wat Phra Singh Chiang Mai", caption: "Old City Lanna architecture, Chiang Mai" },
  { mediaKey: "thailand-yaowarat", wikiTitle: "Yaowarat Road", commonsQuery: "Yaowarat Chinatown Bangkok", caption: "Yaowarat Chinatown evening market, Bangkok" },
  { mediaKey: "thailand-tomyum", wikiTitle: "Tom yum", commonsQuery: "Tom yum kung soup", caption: "Thai aromatic tom yum kung" },
  { mediaKey: "thailand-krabi", wikiTitle: "Krabi", commonsQuery: "Railay Beach Krabi Thailand", caption: "Andaman Sea karst cliffs, Krabi" },

  { mediaKey: "vietnam-thaodien", wikiTitle: "Landmark 81", commonsQuery: "Ho Chi Minh City riverfront", caption: "Saigon River residential skyline near Thao Dien" },
  { mediaKey: "vietnam-hanoi", wikiTitle: "Hoan Kiem Lake", commonsQuery: "Hoan Kiem Lake Hanoi", caption: "Hoan Kiem Lake historic core, Hanoi" },
  { mediaKey: "vietnam-banhmi", wikiTitle: "Bánh mì", commonsQuery: "Vietnamese banh mi", caption: "Crusty Vietnamese bánh mì baguette" },
  { mediaKey: "vietnam-hue", wikiTitle: "Huế", commonsQuery: "Imperial City Hue Vietnam", caption: "Imperial Citadel of Huế" },

  { mediaKey: "philippines-siargao", wikiTitle: "Siargao", commonsQuery: "Siargao Island Philippines", caption: "Siargao surf coast and palm interior" },
  { mediaKey: "philippines-mactan", wikiTitle: "Mactan", commonsQuery: "Mactan Island Cebu", caption: "Mactan Island waterfront, Cebu" },
  { mediaKey: "philippines-halohalo", wikiTitle: "Halo-halo", commonsQuery: "Halo-halo Philippines", caption: "Filipino shaved-ice halo-halo dessert" },
  { mediaKey: "philippines-bohol", wikiTitle: "Chocolate Hills", commonsQuery: "Chocolate Hills Bohol", caption: "Bohol limestone karst mounds" },

  { mediaKey: "indonesia-uluwatu-temple", wikiTitle: "Uluwatu Temple", commonsQuery: "Pura Luhur Uluwatu Bali", caption: "Pura Luhur Uluwatu clifftop temple" },
  { mediaKey: "indonesia-nusadua", wikiTitle: "Nusa Dua", commonsQuery: "Nusa Dua Bali beach", caption: "Nusa Dua calm coastal resort zone, Bali" },
  { mediaKey: "indonesia-satay", wikiTitle: "Satay", commonsQuery: "Balinese sate lilit", caption: "Balinese spiced sate skewers" },
  { mediaKey: "indonesia-tegallalang", wikiTitle: "Tegallalang", commonsQuery: "Tegallalang rice terraces Ubud", caption: "Tegallalang subak terraced valley north of Ubud" },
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
