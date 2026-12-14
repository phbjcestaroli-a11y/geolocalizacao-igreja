// Geocodifica os bairros de São Luís - MA usando a API pública do Nominatim
// (OpenStreetMap), gratuita e sem necessidade de chave de API.
// Uso: node scripts/geocode-bairros.mjs

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Bairros reais de São Luís - MA (Ilha de São Luís).
// "Araçagi" é o bairro-sede da igreja neste app.
const BAIRROS = [
  "Araçagi",
  "Turu",
  "Cohama",
  "Cohatrac",
  "Vinhais",
  "Cidade Operária",
  "Centro",
  "Monte Castelo",
  "João Paulo",
  "Anjo da Guarda",
  "Fé em Deus",
  "Liberdade",
  "Coroadinho",
  "Vila Palmeira",
  "Tirirical",
  "Renascença",
  "Calhau",
  "Ponta d'Areia",
  "São Francisco",
  "Olho D'Água",
  "Cohab",
  "Sacavém",
  "Angelim",
  "Vila Luizão",
  "Bequimão",
  "Jaracaty",
  "Bairro de Fátima",
  "Cidade Olímpica",
  "Vila Embratel",
  "Itaqui-Bacanga",
];

const VIEWBOX = "-44.42,-2.34,-44.15,-2.65"; // aprox. Ilha de São Luís (lon1,lat1,lon2,lat2)
const USER_AGENT = process.env.GEOCODER_USER_AGENT || "church-geo-app/1.0 (+https://github.com/phbjcestaroli-a11y/geolocalizacao-igreja)";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function geocode(bairro) {
  const query = `${bairro}, São Luís, Maranhão, Brasil`;
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "br");
  url.searchParams.set("viewbox", VIEWBOX);
  url.searchParams.set("bounded", "1");

  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, "Accept-Language": "pt-BR" },
  });

  if (!res.ok) {
    throw new Error(`Nominatim respondeu ${res.status} para "${bairro}"`);
  }

  const data = await res.json();
  if (!data.length) {
    console.warn(`⚠️  Nenhum resultado para "${bairro}"`);
    return null;
  }

  return {
    name: bairro,
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
  };
}

async function main() {
  const results = [];
  for (const bairro of BAIRROS) {
    try {
      const result = await geocode(bairro);
      if (result) {
        results.push(result);
        console.log(`✔ ${bairro}: ${result.lat}, ${result.lng}`);
      }
    } catch (err) {
      console.error(`✘ ${bairro}: ${err.message}`);
    }
    // Respeita o limite de 1 requisição/segundo da política de uso do Nominatim.
    await sleep(1100);
  }

  const outPath = path.join(__dirname, "..", "data", "bairros.json");
  await writeFile(outPath, JSON.stringify(results, null, 2) + "\n", "utf-8");
  console.log(`\nSalvo ${results.length}/${BAIRROS.length} bairros em ${outPath}`);
}

main();
