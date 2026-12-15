import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 5001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

/* ------------------------- shared helpers -------------------------
   Small, self-contained copies of the salary-localization + resource-lookup
   helpers from the frontend, used only as fallbacks when Gemini's response
   is missing a field. Kept intentionally lightweight on the backend. */

const LOCATION_MULTIPLIERS = [
  { keys: ["india", "bengaluru", "bangalore", "mumbai", "delhi", "hyderabad", "pune", "chennai", "ahmedabad", "gujarat"], symbol: "₹", code: "INR", factor: 12 },
  { keys: ["united states", "usa", "u.s.", "america", "new york", "california", "san francisco", "seattle", "texas"], symbol: "$", code: "USD", factor: 1 },
  { keys: ["united kingdom", "uk", "england", "london", "scotland"], symbol: "£", code: "GBP", factor: 0.65 },
  { keys: ["canada", "toronto", "vancouver"], symbol: "C$", code: "CAD", factor: 1.05 },
  { keys: ["australia", "sydney", "melbourne"], symbol: "A$", code: "AUD", factor: 1.15 },
  { keys: ["germany", "france", "spain", "italy", "netherlands", "europe", "berlin", "paris"], symbol: "€", code: "EUR", factor: 0.72 },
  { keys: ["uae", "dubai", "abu dhabi"], symbol: "AED", code: "AED", factor: 3.3 },
  { keys: ["singapore"], symbol: "S$", code: "SGD", factor: 1.25 },
];

function localizeSalary(usd, location) {
  const loc = (location || "").toLowerCase();
  const match = LOCATION_MULTIPLIERS.find((m) => m.keys.some((k) => loc.includes(k)));
  if (!match) return { value: usd, symbol: "$", code: "USD" };
  return { value: Math.round((usd * match.factor) / 100) * 100, symbol: match.symbol, code: match.code };
}

function resourceFor(skill) {
  return [{ name: `Search "${skill}" courses`, provider: "Coursera / Udemy / edX" }];
}

const DEFAULT_NEXT_STEPS = [
  "Build one portfolio project that applies your target role's core skills end-to-end, and document it publicly (GitHub, Behance, or a personal site).",
  "Close your biggest skill gap using the roadmap resources above within the next 60 days.",
  "Earn one recognized certification related to that skill gap to strengthen your resume and signal commitment.",
  "Pursue an internship, freelance project, or volunteer assignment in your target field to gain applied, referenceable experience.",
  "Join 2–3 active communities (LinkedIn groups, Slack/Discord servers, local meetups) and reach out to 5 professionals for informational interviews.",
  "Refresh your resume and LinkedIn headline to foreground your strongest skills and target role.",
];

/* ------------------------- Gemini prompt + normalization ------------------------- */

function buildGeminiPrompt(profile) {
  return `You are a senior career counselor and labor-market analyst. Analyze the following candidate profile and return ONLY valid JSON (no markdown fences, no commentary) matching exactly this schema:

{
  "topCareers": [
    {
      "title": string, "category": string, "summary": string, "matchPercent": number (0-100),
      "requiredSkills": [string], "matchedSkills": [string], "gapSkills": [string],
      "roadmap": [{"skill": string, "resources": [{"name": string, "provider": string}]}],
      "salary": {"entryUSD": number, "midUSD": number, "seniorUSD": number,
        "localEntry": {"value": number, "symbol": string, "code": string},
        "localMid": {"value": number, "symbol": string, "code": string},
        "localSenior": {"value": number, "symbol": string, "code": string}},
      "demand": {"trend": string, "cagr": string, "outlook": string},
      "companies": [string], "roles": [string], "education": string,
      "personality": {"score": number (0-100), "reasoning": string}
    }
  ] (exactly 5 items, ranked best-fit first),
  "alternatives": [{"title": string, "category": string, "summary": string, "matchPercent": number}] (exactly 3 items),
  "nextSteps": [string] (5-6 concrete, actionable items covering projects, certifications, internships, and networking)
}

Candidate profile:
- Name: ${profile.name}
- Age: ${profile.age}
- Location: ${profile.location}
- Education: ${profile.education} in ${profile.fieldOfStudy || "unspecified field"}
- Current skills: ${(profile.skills || []).join(", ") || "none listed"}
- Areas of interest: ${(profile.interests || []).join(", ")}
- Personality: ${profile.introExtro}/100 on introvert(0)-extrovert(100) scale; ${profile.analyticalCreative}/100 on analytical(0)-creative(100) scale
- Preferred work style: ${profile.workStyle}

Localize salary figures to the candidate's stated location using realistic current currency and pay-scale norms for that location; if location is ambiguous, default to USD global figures. Ground recommendations in realistic, current (2025-2026) labor market conditions and realistic company names. Return raw JSON only.`;
}

function coerceNum(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}

function normalizeGeminiResult(parsed, profile) {
  const topCareers = (Array.isArray(parsed.topCareers) ? parsed.topCareers : []).slice(0, 5).map((c) => ({
    title: c.title || "Untitled Career",
    category: c.category || "General",
    summary: c.summary || "",
    matchPercent: Math.max(0, Math.min(100, Math.round(coerceNum(c.matchPercent, 60)))),
    requiredSkills: c.requiredSkills || [],
    matchedSkills: c.matchedSkills || [],
    gapSkills: c.gapSkills || [],
    roadmap: (c.roadmap || []).map((r) => ({
      skill: r.skill,
      resources: r.resources && r.resources.length ? r.resources : resourceFor(r.skill || ""),
    })),
    salary: {
      entryUSD: coerceNum(c.salary?.entryUSD, 40000),
      midUSD: coerceNum(c.salary?.midUSD, 70000),
      seniorUSD: coerceNum(c.salary?.seniorUSD, 110000),
      localEntry: c.salary?.localEntry?.value ? c.salary.localEntry : localizeSalary(coerceNum(c.salary?.entryUSD, 40000), profile.location),
      localMid: c.salary?.localMid?.value ? c.salary.localMid : localizeSalary(coerceNum(c.salary?.midUSD, 70000), profile.location),
      localSenior: c.salary?.localSenior?.value ? c.salary.localSenior : localizeSalary(coerceNum(c.salary?.seniorUSD, 110000), profile.location),
    },
    demand: { trend: c.demand?.trend || "Steady Growth", cagr: c.demand?.cagr || "N/A", outlook: c.demand?.outlook || "" },
    companies: c.companies || [],
    roles: c.roles || [],
    education: c.education || "",
    personality: { score: Math.max(0, Math.min(100, Math.round(coerceNum(c.personality?.score, 60)))), reasoning: c.personality?.reasoning || "" },
  }));

  const alternatives = (Array.isArray(parsed.alternatives) ? parsed.alternatives : []).slice(0, 3).map((a) => ({
    title: a.title || "Untitled",
    category: a.category || "General",
    summary: a.summary || "",
    matchPercent: Math.max(0, Math.min(100, Math.round(coerceNum(a.matchPercent, 50)))),
  }));

  const nextSteps = Array.isArray(parsed.nextSteps) && parsed.nextSteps.length ? parsed.nextSteps : DEFAULT_NEXT_STEPS;

  if (!topCareers.length) throw new Error("Gemini response missing topCareers");

  return { topCareers, alternatives, nextSteps, source: "gemini" };
}

async function generateWithGemini(profile) {
  const prompt = buildGeminiPrompt(profile);
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
    }
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini request failed (${res.status}): ${errText.slice(0, 300)}`);
  }
  const data = await res.json();
  const text = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  if (!text) throw new Error("Empty Gemini response");
  const cleaned = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  return normalizeGeminiResult(parsed, profile);
}

/* ------------------------- routes ------------------------- */

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(GEMINI_API_KEY) });
});

app.post("/api/recommendations", async (req, res) => {
  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: "Server is missing GEMINI_API_KEY. Add it to backend/.env and restart the server." });
  }

  const profile = req.body || {};
  if (!profile.name || !Array.isArray(profile.skills) || !Array.isArray(profile.interests)) {
    return res.status(400).json({ error: "Invalid profile payload." });
  }

  try {
    const result = await generateWithGemini(profile);
    res.json(result);
  } catch (err) {
    console.error("Gemini generation failed:", err.message);
    res.status(502).json({ error: err.message || "Gemini generation failed." });
  }
});

app.listen(PORT, () => {
  console.log(`Career Compass backend listening on http://localhost:${PORT}`);
  if (!GEMINI_API_KEY) {
    console.warn("⚠️  GEMINI_API_KEY is not set — /api/recommendations will return an error until it is configured in backend/.env");
  }
});
