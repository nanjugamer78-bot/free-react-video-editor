"use client";

import { useMemo, useState } from "react";
import { AudioLines, Clapperboard, Film, Languages, Music2, Sparkles, Upload, WandSparkles } from "lucide-react";

type Scene = { title: string; meaning: string; visual: string; mood: string; seconds: number; source: "AI video" | "Stock footage" };

const examples: Record<string, { title: string; visual: string; mood: string }> = {
  love: { title: "A moment of connection", visual: "Two people notice each other across a lively street; a gentle cinematic push-in, warm evening light.", mood: "romantic" },
  miss: { title: "Distance and longing", visual: "A lone person beside a rain-streaked window, holding a keepsake and looking into the distance.", mood: "longing" },
  rain: { title: "A memory in the rain", visual: "A quiet rain-soaked street reflecting city lights, a figure walking slowly beneath an umbrella.", mood: "nostalgic" },
  heart: { title: "The turning point", visual: "A solitary figure on an empty shoreline at blue hour, wind moving their clothes, wide cinematic framing.", mood: "heartbroken" },
  hope: { title: "A new beginning", visual: "Sunrise breaking over green hills as a person walks toward the light, hopeful golden-hour atmosphere.", mood: "hopeful" },
  dance: { title: "The celebration", visual: "Joyful group dancing at a colourful South Indian celebration, energetic camera movement and vivid lighting.", mood: "energetic" },
  default: { title: "A visual interpretation", visual: "A cinematic Indian setting with expressive human emotion, meaningful action, atmospheric lighting and a clear story beat.", mood: "cinematic" },
};

function draftScenes(lyrics: string): Scene[] {
  const lines = lyrics.split(/\n|[.!?]+/).map((x) => x.trim()).filter(Boolean).slice(0, 8);
  return lines.map((line, i) => {
    const t = line.toLowerCase();
    const key = /love|heart|ಪ್ರೇಮ|ಪ್ರೀತಿ|ಪ्यार|इश्क|ప్రేమ|ప్రియా/.test(t) ? "love"
      : /miss|remember|ಯಾದ|ನೆನ|याद|यादों|గుర్తు|జ్ఞాపక/.test(t) ? "miss"
      : /rain|ಮಳೆ|बारिश|వాన/.test(t) ? "rain"
      : /break|pain|alone|ದುಃಖ|विरह|दर्द|బాధ|విరహ/.test(t) ? "heart"
      : /hope|dream|ಬೆಳಕು|उम्मीद|सपना|ఆశ|కల/.test(t) ? "hope"
      : /dance|ನೃತ್ಯ|नाच|नाचो|డాన్స్/.test(t) ? "dance" : "default";
    const item = examples[key];
    return { title: item.title, meaning: line, visual: item.visual, mood: item.mood, seconds: 4 + (i % 3), source: i % 2 ? "Stock footage" : "AI video" };
  });
}

export default function SongReelStudio() {
  const [song, setSong] = useState<File | null>(null);
  const [lyrics, setLyrics] = useState("");
  const [language, setLanguage] = useState("auto");
  const [duration, setDuration] = useState("30");
  const [style, setStyle] = useState("cinematic");
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const totalSeconds = useMemo(() => scenes.reduce((sum, s) => sum + s.seconds, 0), [scenes]);

  async function createPlan() {
    if (!song) { setMessage("Upload your song first."); return; }
    if (!lyrics.trim()) { setMessage("Add the lyrics so the director can understand the song's story."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/storyboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lyrics, language, duration: Number(duration), style }) });
      if (!response.ok) throw new Error("AI storyboard service is not configured yet.");
      const data = await response.json();
      setScenes((data.scenes || []).map((s: any, i: number) => ({ title: s.title || `Scene ${i + 1}`, meaning: s.lyric_excerpt || s.meaning || "", visual: s.visual_prompt || s.visual || "", mood: s.mood || "cinematic", seconds: s.duration_seconds || 4, source: s.source === "stock" ? "Stock footage" : "AI video" })));
      setMessage("Story plan created. Review each scene before rendering.");
    } catch {
      setScenes(draftScenes(lyrics));
      setMessage("Preview plan created locally. Connect the Gemini API to enable full multilingual meaning analysis.");
    } finally { setBusy(false); }
  }

  return (
    <main className="min-h-screen bg-[#080a10] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3"><div className="rounded-2xl bg-fuchsia-500/15 p-3 text-fuchsia-300"><Music2 size={24}/></div><div><p className="text-xl font-black tracking-[.18em]">SONGREEL <span className="text-fuchsia-300">STUDIO</span></p><p className="text-xs text-slate-400">MEANINGSYNC AI · CINEMATIC REELS</p></div></div>
          <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Studio workspace</div>
        </header>
        <section className="grid gap-8 py-8 lg:grid-cols-[1.05fr_.95fr]">
          <div className="space-y-6">
            <div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/20 bg-fuchsia-400/10 px-3 py-1 text-xs text-fuchsia-200"><Sparkles size={14}/> SONG-TO-STORY VIDEO DIRECTOR</div><h1 className="max-w-2xl text-4xl font-black leading-tight sm:text-5xl">Turn song meaning into <span className="bg-gradient-to-r from-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">cinematic Reels.</span></h1><p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">Upload a track, add lyrics and let the director map emotions, story beats and visual scenes to the music.</p></div>
            <div className="rounded-3xl border border-white/10 bg-white/[.04] p-5">
              <div className="mb-4 flex items-center gap-2 font-semibold"><Upload size={18} className="text-fuchsia-300"/> 01 · Your song</div>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/20 px-4 py-8 text-center transition hover:border-fuchsia-300/60">
                <AudioLines size={30} className="mb-3 text-fuchsia-300"/><span className="text-sm font-semibold">{song ? song.name : "Choose an audio file"}</span><span className="mt-1 text-xs text-slate-500">MP3, WAV, M4A · Your own audio</span><input type="file" accept="audio/*" className="hidden" onChange={(e) => setSong(e.target.files?.[0] || null)}/>
              </label>
              <div className="mt-5 flex items-center gap-2 font-semibold"><Languages size={18} className="text-cyan-300"/> 02 · Song language</div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{[["auto","Auto detect"],["kn","Kannada"],["hi","Hindi"],["te","Telugu"]].map(([v,l])=><button key={v} onClick={()=>setLanguage(v)} className={`rounded-xl border px-3 py-2.5 text-xs ${language===v?"border-fuchsia-300 bg-fuchsia-400/15 text-white":"border-white/10 bg-black/20 text-slate-400"}`}>{l}</button>)}</div>
              <div className="mb-3 mt-5 flex items-center gap-2 font-semibold"><WandSparkles size={18} className="text-cyan-300"/> 03 · Lyrics and meaning</div>
              <textarea value={lyrics} onChange={e=>setLyrics(e.target.value)} placeholder={"Paste the original lyrics here…\nKeep each lyric line on a new line for better scene timing."} className="min-h-36 w-full resize-y rounded-2xl border border-white/10 bg-black/30 p-4 text-sm leading-6 outline-none placeholder:text-slate-600 focus:border-fuchsia-300/60"/>
              <p className="mt-2 text-xs text-slate-500">Original lyrics help preserve cultural nuance and avoid incorrect translations.</p>
              <div className="mt-5 grid grid-cols-2 gap-3"><label className="text-xs text-slate-400">Reel length<select value={duration} onChange={e=>setDuration(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#111522] p-3 text-sm text-white"><option value="15">15 seconds</option><option value="30">30 seconds</option><option value="60">60 seconds</option><option value="90">90 seconds</option></select></label><label className="text-xs text-slate-400">Visual direction<select value={style} onChange={e=>setStyle(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-[#111522] p-3 text-sm text-white"><option value="cinematic">Cinematic film</option><option value="romantic">Romantic</option><option value="emotional">Emotional drama</option><option value="energetic">High-energy / dance</option><option value="devotional">Devotional / cultural</option><option value="anime">Anime-inspired</option></select></label></div>
              <button onClick={createPlan} disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-violet-600 px-4 py-4 text-sm font-bold shadow-lg shadow-fuchsia-950/30 transition hover:brightness-110 disabled:opacity-50"><Sparkles size={17}/>{busy?"Understanding your song…":"Create meaning-based storyboard"}</button>
              {message&&<p className="mt-3 text-xs leading-5 text-cyan-200">{message}</p>}
            </div>
          </div>
          <div className="space-y-5">
            <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#171b2a] to-[#0d1019] p-5">
              <div className="mb-4 flex items-center justify-between"><div><p className="text-xs uppercase tracking-[.2em] text-slate-500">Vertical preview</p><h2 className="mt-1 font-semibold">Your music story</h2></div><span className="rounded-lg bg-white/5 px-2 py-1 text-xs text-slate-400">9:16</span></div>
              <div className="mx-auto flex aspect-[9/14] max-h-[490px] max-w-[280px] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(ellipse_at_50%_35%,#57245e_0%,#22223d_35%,#080a10_75%)] p-6 text-center shadow-2xl">
                <div className="mb-5 rounded-full border border-white/20 bg-white/10 p-4"><Film size={30}/></div><p className="text-[10px] tracking-[.3em] text-fuchsia-200">MEANINGSYNC AI</p><p className="mt-3 text-2xl font-bold leading-tight">{scenes[0]?.title || "A story in every song"}</p><p className="mt-3 text-xs leading-5 text-slate-300">{scenes[0]?.visual || "Your scenes will appear here after the song is analysed."}</p><div className="mt-8 h-1 w-24 rounded-full bg-white/20"><div className="h-1 w-1/3 rounded-full bg-fuchsia-300"/></div>
              </div>
              <p className="mt-4 text-center text-xs text-slate-500">Preview mockup · final video renders after provider setup</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[.04] p-5"><div className="flex items-center justify-between"><h3 className="font-semibold">Scene director</h3><span className="text-xs text-slate-500">{scenes.length} scenes · {totalSeconds}s planned</span></div>{scenes.length===0?<div className="py-10 text-center text-sm text-slate-500"><Clapperboard size={26} className="mx-auto mb-3 opacity-60"/>Your scene-by-scene visual plan will appear here.</div>:<div className="mt-4 space-y-3">{scenes.map((s,i)=><div key={i} className="rounded-2xl border border-white/10 bg-black/20 p-4"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-fuchsia-200">SCENE {String(i+1).padStart(2,"0")}</span><span className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-slate-400">{s.source} · {s.seconds}s</span></div><h4 className="mt-2 text-sm font-semibold">{s.title}</h4><p className="mt-1 text-xs text-slate-400">Lyric: {s.meaning}</p><p className="mt-2 text-xs leading-5 text-slate-300">{s.visual}</p></div>)}</div>}</div>
          </div>
        </section>
        <footer className="border-t border-white/10 py-5 text-center text-xs text-slate-600">SongReel Studio · Use only audio and footage you own or are licensed to use.</footer>
      </div>
    </main>
  );
}
