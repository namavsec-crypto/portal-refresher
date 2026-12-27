"use client";
import React, { useState, useEffect, useRef } from "react";
const CUSTOM: Record<number, string> = {
  5: "KM Nomor 40 Tahun 2024. Poin 4 titik 3 titik 13: Setiap personel afsek harus mengikuti kegiatan pelatihan penyegaran atau refresher training paling lama 12 bulan. Poin 4 titik 3 titik 14, ketentuan pelaksanaan refresher training meliputi: a, setiap 1 tahun sekali paling lama 12 bulan. b, saat personel afsek tidak menjalankan tugas sesuai kewenangannya lebih dari 6 bulan sebelum diizinkan kembali ke tugas operasional. c, saat personel afsek gagal dalam kegiatan pengujian atau test. d, saat personel afsek tidak memahami atau tidak menjalankan langkah-langkah keamanan sesuai ketentuan saat dilakukan pengawasan. e, pada saat personel afsek tidak menjalankan tugas sesuai kewenangan saat dilakukan penilaian kompetensi oleh Operator. f, pada saat adanya informasi ancaman keamanan penerbangan yang terjadi di Bandar Udara atau nasional. Poin 4 titik 3 titik 15: Refresher training huruf a dapat dilakukan oleh operator atau Lemdik, dan disampaikan oleh instruktur sesuai kewenangannya atau personel afsek yang setingkat. Poin 4 titik 3 titik 16: Refresher training huruf b sampai f dilaksanakan oleh Operator sesuai kebutuhan dan alasan penyelenggaraannya.",
  38: "Threat Phase, Global Trend. Phase 1, tahun 1960 sampai 1970: Pembajakan, menggunakan WTMD dan X-Ray. Phase 2, tahun 1970 sampai 1980: Sabotase, menggunakan HBS. Phase 3, tahun 1980 sampai 2000: Pesawat sebagai senjata, contohnya peristiwa 9 1 1, pintu kokpit dibuka dari dalam kokpit. Phase 4, tahun 2000 sampai sekarang: Pemanfaatan kelemahan sistem keamanan penerbangan, contohnya Shoe Bomber dan Liquid Bomb.", 44: "Narkoba. Silakan amati ilustrasi pada slide ini.", 45: "Hand Carry Miras. Silakan amati ilustrasi pada slide ini.", 46: "Senjata Api. Silakan amati ilustrasi pada slide ini.", 47: "Penyusupan. Silakan amati ilustrasi pada slide ini.", 48: "Unruly Pax. Silakan amati ilustrasi pada slide ini.", 49: "Module 5, Afsek Area.", 50: "Afsek Area. 1. Regulasi dan Organisasi, Regulation and Organization, LEG. 2. Pendidikan dan Pelatihan, Training, TRG. 3. Fungsi Kendali Mutu, Quality Control Function, QCF. 4. Perlindungan Keamanan Pesawat Udara, Aircraft Security Protection, ASP. 5. Keamanan Kargo dan Pos, Security of Cargo and Mail, CGO. 6. Perlindungan Penumpang dan Bagasi, Passenger Baggage Protection, PBP. 7. Penanggulangan Tindakan Melawan Hukum, Aircraft Contingency Plan, ACP.", 51: "Afsek Area. 1. Regulasi dan Organisasi, Regulation and Organization, LEG. PKAU dan SOP, PKAU didistribusikan BUBU atau UPBU. Struktur Organisasi Keamanan Penerbangan Station. Anggota Komite Keamanan Penerbangan Bandar Udara. Sistem Perlindungan Informasi terkait Keamanan Penerbangan. Ketersediaan Anggaran Keamanan Penerbangan.", 52: "2. Pendidikan dan Pelatihan, Training, TRG. Pelaksanaan program Diklat Afsek Awareness, non security staff. Pelaksanaan Diklat Penyegaran, Afsek Refresher Training. Kecukupan Personel Afsek, kompetensi dan lisensi. Tahapan seleksi perekrutan, background check. Rekam jejak.", 55: "4. Perlindungan Keamanan Pesawat Udara, Aircraft Security Protection, ASP. Penempatan personel pengamanan: Badan Usaha Angkutan Perusahaan Angkutan Udara menempatkan personel penerbangan pada area tertentu sedikit seperti tabel di samping. Rincian jumlah personel: Nomor 1, Area lapor diri atau Check-in: Internasional Flight 1 personel, Domestic Flight sistem Bandar Udara a, b dan d 1 personel, sistem Bandar Udara c, e, f, g dan h 1 personel. Nomor 2, Make-up area: Internasional Flight 1 personel, Domestic Flight sistem Bandar Udara a, b dan d 1 personel, sistem Bandar Udara c, e, f, g dan h 1 personel. Nomor 3, Break down area: Internasional Flight 1 personel, Domestic Flight sistem Bandar Udara a, b dan d 1 personel. Nomor 4, Area Ramp: Internasional Flight 1 personel per pintu penumpang yang dioperasikan, dan 1 personel untuk akses masuk barang ke pesawat yang dioperasikan; Domestic Flight sistem Bandar Udara a, b dan d 1 personel per pintu penumpang yang dioperasikan, dan 1 personel untuk akses masuk barang ke pesawat yang dioperasikan; sistem Bandar Udara c, e, f, g dan h 1 personel per pesawat. Nomor 5, Area park over night: Internasional Flight 1 personel per pesawat, Domestic Flight sistem Bandar Udara a, b dan d 1 personel per 4 pesawat yang berdampingan, sistem Bandar Udara c, e, f, g dan h 1 personel per 4 pesawat yang berdampingan.", 94: "Afsek Area. Staff atau Karyawan, pukul 00 titik 00: Karyawan atau personil NAM Air menerima ancaman bom, Bomb Threat, melalui telephone. Pukul 00 titik 05: Membuat atau mengisi form ancaman bom. Pukul 00 titik 10: Karyawan atau personil NAM Air yang menerima ancaman bom, Bomb Threat, melaporkan kepada Supervisor, Station Manager. Station Manager, pukul 00 titik 15: Mengumpulkan data selengkap-lengkapnya, kronologis, data pelaku, barang bukti, dan lain-lain. Pukul 00 titik 20: Segera melaporkan ke pimpinan struktural, ERP flow chart, QSS, Penyelenggara Bandara, Otoritas Bandara, Polsek atau Polres setempat. Airport Security, Kepolisian, pukul 00 titik 30: Penyisiran atau sweeping oleh aparat yang berwenang, Declared Status. Closed.", 105: "Bahaya yang ditimbulkan akan berakibat pada: 1. Keselamatan Penerbangan. 2. Kesehatan Manusia. 3. Merusak equipment pesawat, lingkungan, dan barang-barang lainnya.", 11: "1 titik 2 Prinsip dan Filosofi Keamanan Penerbangan. ICAO Standard, Security Manual Dokumen 8973. Security is not much law enforcement problem, but one of awareness of security by the management and staff of all organization involved in day to day operation. Artinya: Permasalahan keamanan bukan hanya menjadi permasalahan petugas keamanan saja, tetapi kesadaran keamanan yang harus dimiliki juga oleh manajemen dan staf sebuah organisasi yang terlibat dalam operasi sehari-hari."
};
function prep(raw: string, num: number): string {
  let t = CUSTOM[num] || raw || "Perhatikan tampilan pada slide ini.";
  t = t.replace(/Banana Peel with solid fill/gi, "");
  if (num === 109) return "Slide 109. K, P, 55 Tahun 2021. Silakan baca dan pahami isi pasal pada layar secara mandiri."; if (num === 110) return "Slide 110. K, P, 55 Tahun 2021, poin 2 titik 1 titik 3. Silakan baca dan pahami tugas dan tanggung jawab pimpinan pada layar secara mandiri."; if (num === 111) return "Slide 111. Lanjutan K, P, 55 Tahun 2021. Silakan baca dan pahami poin berikutnya pada layar secara mandiri."; if (num === 9) t = t.replace(/WHAT IS\s+AVIATION SECURITY/gi, "");
  if (num === 113) t = t.replace(/DST\s*2026/gi, "");
  t = t.replace(/\b([A-Za-z])\s+(?=[A-Za-z]\b)/g, "$1");
  t = t.replace(/avsec/gi, "afsek").replace(/\bKP\.?\b/g, "K, P,");
  t = t.replace(/\b[A-Z]{4,}\b/g, (w: string) => ["CCTV", "XRAY", "ICAO", "PKAU", "MOU"].includes(w) ? w : w.toLowerCase());
  t = t.replace(/\b0\d{2,3}[.\s-]\d{3,4}[.\s-]\d{3,5}\b/g, (m: string) => m.replace(/[^0-9]/g, "").split("").join(" "));
  return "Slide " + num + ". " + t.replace(/\s+/g, " ").trim();
}
export default function MateriPdfViewer({ pdfUrl = "/materi-training.pdf" }: { pdfUrl?: string }) {
  const [pages, setPages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [lastSlide, setLastSlide] = useState(0);
  const textsRef = useRef<string[]>([]);
  const autoRef = useRef(false);
  const pausedRef = useRef(false);
  const sessionRef = useRef(0);
  const slideRef = useRef(0);
  const partRef = useRef(0);
  const timerRef = useRef<any>(null);
  const cancelSpeech = () => { sessionRef.current += 1; if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; } if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); };
  const stopAll = () => { cancelSpeech(); autoRef.current = false; pausedRef.current = false; partRef.current = 0; setPaused(false); setSpeaking(null); };
  const togglePause = () => { if (!paused) { cancelSpeech(); pausedRef.current = true; setPaused(true); } else { runSpeak(slideRef.current, partRef.current, autoRef.current); } };
  const runSpeak = (sIdx: number, pIdx: number, isAuto: boolean) => { if (typeof window === "undefined" || !window.speechSynthesis) return; cancelSpeech(); const sid = sessionRef.current; const list = textsRef.current; if (sIdx >= list.length) { setLastSlide(0); stopAll(); return; } slideRef.current = sIdx; partRef.current = pIdx; autoRef.current = isAuto; pausedRef.current = false; setLastSlide(sIdx); setSpeaking(sIdx); setPaused(false); const full = prep(list[sIdx], sIdx + 1); const parts = (full.replace(/[\u0022\u201d]/g, ". ").match(/[^.!?]+[.!?]*/g) || [full]).map((x: string) => x.trim()).filter(Boolean); if (pIdx >= parts.length) { if (isAuto && sIdx + 1 < list.length) runSpeak(sIdx + 1, 0, true); else { setLastSlide(sIdx + 1 < list.length ? sIdx + 1 : 0); stopAll(); } return; } if (pIdx === 0) document.getElementById("slide-" + sIdx)?.scrollIntoView({ behavior: "smooth", block: "nearest" }); const vs = window.speechSynthesis.getVoices(); const v = vs.find((x: any) => /google|natural|gadis|ardi/i.test(x.name) && x.lang.toLowerCase().includes("id")) || vs.find((x: any) => x.lang.toLowerCase().includes("id")); const u = new SpeechSynthesisUtterance(parts[pIdx]); u.lang = "id-ID"; u.rate = 1.0; u.pitch = 1.02; if (v) u.voice = v; u.onend = () => { if (sessionRef.current === sid && !pausedRef.current) runSpeak(sIdx, pIdx + 1, isAuto); }; u.onerror = () => { if (sessionRef.current === sid && !pausedRef.current) runSpeak(sIdx, pIdx + 1, isAuto); }; timerRef.current = setTimeout(() => { if (sessionRef.current === sid && !pausedRef.current) window.speechSynthesis.speak(u); }, 150); };
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        if (!(window as any).pdfjsLib) {
          await new Promise<void>((res, rej) => {
            const s = document.createElement("script"); s.src = "/pdf.min.js";
            s.onload = () => res(); s.onerror = () => rej(); document.head.appendChild(s);
          });
        }
        const lib = (window as any).pdfjsLib;
        lib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        let pdf; try { pdf = await lib.getDocument(pdfUrl).promise; } catch { pdf = await lib.getDocument("/materi-training.pdf").promise; }
        const imgs: string[] = []; const txts: string[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const p = await pdf.getPage(i); const tc = await p.getTextContent();
          const pw = p.view[2] || 960; const ph = p.view[3] || 540;
          const items = (tc.items || []).filter((x: any) => { const y = x.transform ? x.transform[5] : 0; const s = (x.str || "").trim(); return s && s !== "✓" && s !== "•" && y > 10 && y < ph * 0.89; });
          const isOrg = items.some((x: any) => /08\d{2}[.\s-]\d{3,4}/.test(x.str || ""));
          items.sort((a: any, b2: any) => {
            const ax = a.transform ? a.transform[4] : 0; const bx = b2.transform ? b2.transform[4] : 0;
            const ay = a.transform ? a.transform[5] : 0; const by = b2.transform ? b2.transform[5] : 0;
            if (isOrg) { const aT = ay > ph * 0.62, bT = by > ph * 0.62; if (aT !== bT) return aT ? -1 : 1; if (!aT && !bT) { const aR = ax > pw * 0.48, bR = bx > pw * 0.48; if (aR !== bR) return aR ? 1 : -1; } }
            else if (i === 21 || i === 64 || i === 65 || i === 66 || i === 94) { const aH = ay > ph * 0.76, bH = by > ph * 0.76; if (aH !== bH) return aH ? -1 : 1; if (!aH && !bH) { const sx = i === 94 ? pw * 0.36 : i === 65 ? pw * 0.55 : i === 66 ? pw * 0.34 : pw * 0.44; const aR = ax > sx, bR = bx > sx; if (aR !== bR) return aR ? 1 : -1; } }
            else if (i === 40) { const aH = ay > ph * 0.78, bH = by > ph * 0.78; if (aH !== bH) return aH ? -1 : 1; if (!aH && !bH) { const aR = ax > pw * 0.60, bR = bx > pw * 0.60; if (aR !== bR) return aR ? -1 : 1; } } else if (i === 61) { const aT = ay > ph * 0.48, bT = by > ph * 0.48; if (aT !== bT) return aT ? -1 : 1; if (!aT && !bT) { const cA = ax < pw * 0.28 ? 0 : ax < pw * 0.68 ? 1 : 2, cB = bx < pw * 0.28 ? 0 : bx < pw * 0.68 ? 1 : 2; if (cA !== cB) return cA - cB; } }
            const dy = by - ay; return Math.abs(dy) > 8 ? dy : ax - bx;
          });
          txts.push(items.map((x: any) => x.str || "").join(" ").replace(/\s+/g, " ").trim());
          const vp = p.getViewport({ scale: 1.2 }); const cv = document.createElement("canvas"); cv.width = vp.width; cv.height = vp.height;
          const ctx = cv.getContext("2d");
          if (ctx) { await p.render({ canvasContext: ctx, viewport: vp }).promise; imgs.push(cv.toDataURL("image/jpeg", 0.75)); if (!dead) { textsRef.current = [...txts]; setPages([...imgs]); setLoading(false); } }
        }
        if (!dead) { textsRef.current = txts; setPages(imgs); setLoading(false); }
      } catch { if (!dead) { setErr(true); setLoading(false); } }
    })();
    return () => { dead = true; stopAll(); };
  }, [pdfUrl]);
  if (loading) return <div className="flex items-center justify-center h-full text-sm text-slate-600 p-4 text-center"><p className="font-semibold">Memuat slide materi pelatihan...</p></div>;
  if (err) return <div className="flex flex-col items-center justify-center h-full text-sm text-slate-600 p-4 text-center gap-2"><p>Gagal memuat pratinjau langsung.</p><a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-800 text-white rounded-lg">Buka PDF Materi</a></div>;
  return (
    <div className="w-full h-full flex flex-col bg-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-blue-950 text-white text-xs shrink-0">
        <span>🎙️ Narasi Suara ({pages.length} Slide)</span>
        <div className="flex items-center gap-1.5">
          {speaking === null ? (
            <button type="button" onClick={() => runSpeak(lastSlide, 0, true)} className="px-2.5 py-1 bg-emerald-600 rounded font-semibold">{lastSlide > 0 ? "▶ Lanjut Slide " + (lastSlide + 1) : "▶ Putar Semua"}</button>
          ) : (
            <>
              <button type="button" onClick={togglePause} className="px-2.5 py-1 bg-amber-500 rounded font-semibold">{paused ? "▶ Lanjutkan" : "⏸ Jeda"}</button>
              <button type="button" onClick={stopAll} className="px-2.5 py-1 bg-red-600 rounded font-semibold">⏹ Stop</button>
            </>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {pages.map((src, i) => (
          <div key={i} id={"slide-" + i} className="relative bg-white shadow rounded overflow-hidden">
            <img src={src} alt={"Slide " + (i + 1)} className="w-full h-auto block" />
            <div className="flex items-center justify-between px-2.5 py-1 bg-slate-100 text-[11px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => speaking === i ? togglePause() : runSpeak(i, 0, false)} className="px-2 py-0.5 bg-blue-900 text-white rounded font-semibold">{speaking === i ? (paused ? "▶ Lanjutkan" : "⏸ Jeda") : "🔊 Dengarkan Slide"}</button>
                {speaking === i && <button type="button" onClick={stopAll} className="px-2 py-0.5 bg-red-600 text-white rounded font-semibold">⏹ Stop</button>}
              </div>
              <span>Slide {i + 1} / {pages.length}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
