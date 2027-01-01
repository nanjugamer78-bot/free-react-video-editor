import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return NextResponse.json({ error: "Configure PEXELS_API_KEY on the server." }, { status: 503 });
  const query = new URL(request.url).searchParams.get("q")?.slice(0, 160);
  if (!query) return NextResponse.json({ error: "Search query is required." }, { status: 400 });
  const response = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(query)}&orientation=portrait&per_page=12`, { headers: { Authorization: key } });
  const data = await response.json();
  if (!response.ok) return NextResponse.json({ error: data.error || "Pexels search failed" }, { status: response.status });
  return NextResponse.json({ videos: (data.videos || []).map((v: any) => ({ id: v.id, duration: v.duration, image: v.image, url: v.url, photographer: v.user?.name, files: (v.video_files || []).filter((f: any) => f.file_type === "video/mp4").sort((a: any,b: any) => (b.width*b.height)-(a.width*a.height)).slice(0,3) })) });
}
