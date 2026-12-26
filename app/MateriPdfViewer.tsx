"use client";
import React, { useState, useEffect } from "react";
export default function MateriPdfViewer({ pdfUrl = "/materi-training.pdf" }: { pdfUrl?: string }) {
  const [pages, setPages] = useState<string[]>([]);
  const [texts, setTexts] = useState<string[]>([]);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const autoRef = React.useRef(false);
  const runOcr = async (src: string) => { try { if (!(window as any).Tesseract) { await new Promise<void>((res, rej) => { const s = document.createElement("script"); s.src = "https://jsdelivr.net"; s.onload = () => res(); s.onerror = () => rej(); document.head.appendChild(s); }); } const r = await (window as any).Tesseract.recognize(src, "ind+eng"); return (r?.data?.text || "").replace(/\\s+/g, " ").trim(); } catch { return ""; } }; const speak = async (i: number, arr: string[], next: boolean) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    if (i >= arr.length) { autoRef.current = false; setSpeaking(null); return; }
    let rawTxt = arr[i] || ""; if (rawTxt.length < 180 && pages[i]) { setSpeaking(i); const ocrTxt = await runOcr(pages[i]); if (ocrTxt.length > rawTxt.length) { rawTxt = ocrTxt; arr[i] = ocrTxt; } } let clean = (rawTxt || "Perhatikan slide ini").replace(/\b([A-Za-z])\s+(?=[A-Za-z]\b)/g, "$1").replace(/\b[A-Z]{4,}\b/g, w => w === "AVSEC" || w === "CCTV" || w === "XRAY" || w === "ICAO" ? w : w.toLowerCase()); const u = new SpeechSynthesisUtterance("Slide " + (i + 1) + ". " + clean);
    u.lang = "id-ID"; u.rate = 0.98; u.pitch = 1.02;
    const vs = window.speechSynthesis.getVoices(); const v = vs.find(x => /google|natural|gadis|ardi/i.test(x.name) && x.lang.toLowerCase().includes("id")) || vs.find(x => x.lang.toLowerCase().includes("id"));
    if (v) u.voice = v;
    setSpeaking(i);
    document.getElementById("slide-" + i)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    u.onend = () => { if (next && autoRef.current && i + 1 < arr.length) speak(i + 1, arr, true); else { autoRef.current = false; setSpeaking(null); } };
    window.speechSynthesis.speak(u);
  };
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false); 
  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        if (!(window as any).pdfjsLib) {
          await new Promise<void>((res, rej) => {
            const s = document.createElement("script");
            s.src = "/pdf.min.js";
            s.onload = () => res();
            s.onerror = () => rej();
            document.head.appendChild(s);
          });
        }
        const lib = (window as any).pdfjsLib;
        lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        let pdf; try { pdf = await lib.getDocument(pdfUrl).promise; } catch { pdf = await lib.getDocument("/materi-training.pdf").promise; }
        const imgs: string[] = []; const txts: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const p = await pdf.getPage(i);
          const tc = await p.getTextContent(); const ph = p.view[3] || 540; const bodyItems = (tc.items || []).filter((x: any) => { const y = x.transform ? x.transform[5] : 0; return y > ph * 0.08 && y < ph * 0.90; }).sort((a: any, b: any) => { const dy = (b.transform ? b.transform[5] : 0) - (a.transform ? a.transform[5] : 0); return Math.abs(dy) > 8 ? dy : (a.transform ? a.transform[4] : 0) - (b.transform ? b.transform[4] : 0); }); txts.push(bodyItems.map((x: any) => x.str || "").join(" ").replace(/\\s+/g, " ").trim()); const vp = p.getViewport({ scale: 1.2 });
          const cv = document.createElement("canvas");
          cv.width = vp.width; cv.height = vp.height;
          const ctx = cv.getContext("2d");
          if (ctx) { await p.render({ canvasContext: ctx, viewport: vp }).promise; imgs.push(cv.toDataURL("image/jpeg", 0.75)); if (!cancelled) { setPages([...imgs]); setTexts([...txts]); setLoading(false); } }
        }
        if (!cancelled) { setPages(imgs); setTexts(txts); setLoading(false); }
      } catch { if (!cancelled) { setErr(true); setLoading(false); } }
    }
    run(); return () => { cancelled = true; };
  }, [pdfUrl]);
   if (loading) return <div className="flex items-center justify-center h-full text-sm text-slate-600 p-4 text-center"><div className="flex flex-col items-center gap-3"><style>{`@keyframes flipHourglass{0%,45%{transform:rotate(0deg)}50%,95%{transform:rotate(180deg)}100%{transform:rotate(360deg)}}`}</style><div style={{animation:"flipHourglass 2s ease-in-out infinite"}} className="text-4xl select-none">⏳</div><p className="font-semibold text-slate-700">Memuat slide materi pelatihan...</p><p className="text-xs text-slate-500">Mohon tunggu sebentar, sedang menyiapkan halaman</p></div></div>;
  if (err) return <div className="flex flex-col items-center justify-center h-full text-sm text-slate-600 p-4 text-center gap-2"><p>Gagal memuat pratinjau langsung.</p><a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-800 text-white rounded-lg font-medium">Buka PDF Materi</a></div>;
  return <div className="w-full h-full flex flex-col bg-slate-200"><div className="flex items-center justify-between px-3 py-2 bg-blue-950 text-white text-xs shrink-0"><span>🎙️ Narasi Suara ({pages.length} Slide)</span>{speaking === null ? <button type="button" onClick={() => { autoRef.current = true; speak(0, texts, true); }} className="px-2.5 py-1 bg-emerald-600 rounded font-semibold">▶ Putar Semua</button> : <button type="button" onClick={() => { autoRef.current = false; window.speechSynthesis.cancel(); setSpeaking(null); }} className="px-2.5 py-1 bg-red-600 rounded font-semibold">⏹ Stop</button>}</div><div className="flex-1 overflow-y-auto p-2 space-y-3">{pages.map((src, i) => (<div key={i} id={"slide-" + i} className="relative bg-white shadow rounded overflow-hidden"><img src={src} alt={"Slide " + (i + 1)} className="w-full h-auto block" /><div className="flex items-center justify-between px-2.5 py-1 bg-slate-100 text-[11px] text-slate-600"><button type="button" onClick={() => { if (speaking === i) { autoRef.current = false; window.speechSynthesis.cancel(); setSpeaking(null); } else { autoRef.current = false; speak(i, texts, false); } }} className="px-2 py-0.5 bg-blue-900 text-white rounded font-semibold">{speaking === i ? "🔊 Membacakan... (Stop)" : "🔊 Dengarkan Slide"}</button><span>Slide {i + 1} / {pages.length}</span></div></div>))}</div></div>;
}