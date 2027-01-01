import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 503 });
  try {
    const { lyrics, language = "auto", duration = 30, style = "cinematic" } = await request.json();
    if (typeof lyrics !== "string" || lyrics.trim().length < 4) return NextResponse.json({ error: "Please provide song lyrics." }, { status: 400 });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const prompt = `You are a culturally aware Indian music-video director. Understand the ORIGINAL lyric language and meaning; do not invent literal translations. Language hint: ${language}. Visual style: ${style}. Target total duration: ${duration} seconds. Create 4-12 concise scenes whose visuals depict the actual meaning, metaphors, story progression and emotional changes in these lyrics. Keep character identities consistent only when the story implies recurring people; otherwise choose automatically. Alternate suitable licensed stock-footage concepts and original AI-video concepts. Return ONLY valid JSON: {"language":"...","song_summary":"...","overall_mood":"...","characters":[{"id":"...","description":"..."}],"scenes":[{"title":"...","lyric_excerpt":"...","meaning":"...","visual_prompt":"Detailed safe cinematic video prompt, vertical 9:16, no text or logos","mood":"...","duration_seconds":4,"source":"ai"|"stock","search_query":"...","transition":"..."}]}. Lyrics:\n${lyrics}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.65 } }),
    });
    const payload = await response.json();
    if (!response.ok) return NextResponse.json({ error: payload.error?.message || "Gemini request failed" }, { status: response.status });
    const raw = payload.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
    const parsed = JSON.parse(raw.replace(/^\`\`\`json\s*/i, "").replace(/\`\`\`$/, ""));
    if (!Array.isArray(parsed.scenes)) throw new Error("AI response did not contain scenes");
    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to analyse lyrics" }, { status: 500 });
  }
}
