"use client";
import React, { useState, useEffect } from "react";
export default function MateriPdfViewer({ pdfUrl = "/materi-training.pdf" }: { pdfUrl?: string }) {
  const [pages, setPages] = useState<string[]>([]);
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
        const imgs: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const p = await pdf.getPage(i);
          const vp = p.getViewport({ scale: 1.2 });
          const cv = document.createElement("canvas");
          cv.width = vp.width; cv.height = vp.height;
          const ctx = cv.getContext("2d");
          if (ctx) { await p.render({ canvasContext: ctx, viewport: vp }).promise; imgs.push(cv.toDataURL("image/jpeg", 0.75)); if (!cancelled) { setPages([...imgs]); setLoading(false); } }
        }
        if (!cancelled) { setPages(imgs); setLoading(false); }
      } catch { if (!cancelled) { setErr(true); setLoading(false); } }
    }
    run(); return () => { cancelled = true; };
  }, [pdfUrl]);
   if (loading) return <div className="flex items-center justify-center h-full text-sm text-slate-600 p-4 text-center"><div className="flex flex-col items-center gap-3"><style>{`@keyframes flipHourglass{0%,45%{transform:rotate(0deg)}50%,95%{transform:rotate(180deg)}100%{transform:rotate(360deg)}}`}</style><div style={{animation:"flipHourglass 2s ease-in-out infinite"}} className="text-4xl select-none">⏳</div><p className="font-semibold text-slate-700">Memuat slide materi pelatihan...</p><p className="text-xs text-slate-500">Mohon tunggu sebentar, sedang menyiapkan halaman</p></div></div>;
  if (err) return <div className="flex flex-col items-center justify-center h-full text-sm text-slate-600 p-4 text-center gap-2"><p>Gagal memuat pratinjau langsung.</p><a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-800 text-white rounded-lg font-medium">Buka PDF Materi</a></div>;
  return <div className="w-full h-full overflow-y-auto p-2 space-y-3 bg-slate-200">{pages.map((src, i) => (<div key={i} className="relative bg-white shadow rounded overflow-hidden"><img src={src} alt={"Slide " + (i + 1)} className="w-full h-auto block" /><div className="text-[10px] text-right px-2 py-0.5 bg-slate-100 text-slate-500">Slide {i + 1} / {pages.length}</div></div>))}</div>;
}