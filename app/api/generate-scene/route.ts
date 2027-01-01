import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const key = process.env.FAL_KEY;
  const model = process.env.FAL_VIDEO_MODEL;
  if (!key || !model) return NextResponse.json({ error: "Configure FAL_KEY and FAL_VIDEO_MODEL on the server." }, { status: 503 });
  try {
    const { prompt, duration = 5, aspect_ratio = "9:16" } = await request.json();
    if (typeof prompt !== "string" || prompt.trim().length < 8) return NextResponse.json({ error: "A detailed scene prompt is required." }, { status: 400 });
    const parts = model.split("/");
    if (parts.length < 2) return NextResponse.json({ error: "FAL_VIDEO_MODEL must be a valid model ID." }, { status: 400 });
    const endpoint = `https://queue.fal.run/${model}`;
    const response = await fetch(endpoint, { method: "POST", headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ prompt, duration, aspect_ratio, image_size: "portrait_16_9" }) });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ error: data.detail || data.error || "fal request failed" }, { status: response.status });
    return NextResponse.json({ ...data, model });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Scene generation failed" }, { status: 500 });
  }
}
