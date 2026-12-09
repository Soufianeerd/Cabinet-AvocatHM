/**
 * MÉTÉO DE LYON — fonction Netlify servie sur /api/meteo
 * Interroge Open-Meteo (gratuit, sans clé) depuis le serveur : le navigateur du visiteur
 * ne contacte aucun service tiers. Réponse mise en cache 15 minutes.
 */
const LABELS = {
  0: "ciel dégagé", 1: "peu nuageux", 2: "partiellement nuageux", 3: "couvert",
  45: "brouillard", 48: "brouillard givrant",
  51: "bruine légère", 53: "bruine", 55: "bruine dense", 56: "bruine verglaçante", 57: "bruine verglaçante",
  61: "pluie faible", 63: "pluie", 65: "forte pluie", 66: "pluie verglaçante", 67: "pluie verglaçante",
  71: "neige faible", 73: "neige", 75: "forte neige", 77: "grains de neige",
  80: "averses", 81: "averses", 82: "fortes averses", 85: "averses de neige", 86: "averses de neige",
  95: "orage", 96: "orage avec grêle", 99: "orage avec grêle",
};

export default async () => {
  try {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=45.764&longitude=4.8357&current=temperature_2m,weather_code,is_day&timezone=Europe%2FParis";
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(String(res.status));
    const { current } = await res.json();
    const body = { temperature: Math.round(current.temperature_2m), label: LABELS[current.weather_code] ?? "", code: current.weather_code, isDay: current.is_day === 1 };
    return Response.json(body, { headers: { "Cache-Control": "public, max-age=900", "Netlify-CDN-Cache-Control": "public, max-age=900, stale-while-revalidate=300" } });
  } catch (err) {
    console.error("[meteo]", err?.message);
    return Response.json({ error: "indisponible" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
};

export const config = { path: "/api/meteo" };
