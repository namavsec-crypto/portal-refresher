'use client';
import { useEffect } from 'react';
import MateriPdfViewer from './MateriPdfViewer';
import FaceMonitor from './FaceMonitor';

import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

type Step = 'LOGIN' | 'MATERI' | 'KUIS' | 'HASIL';
type LoginTab = 'DAFTAR' | 'CETAK_ULANG';

const DAFTAR_OPSI: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

const DAFTAR_UNIT_KERJA = [
  { id: 'BOD', label: 'BOD - Direksi (Seluruh BOD)' },
  { id: 'QSS', label: 'QSS - Quality, Safety, and Security' },
  { id: 'FLT', label: 'FLT - Operasi (Pilot)' },
  { id: 'CAB', label: 'CAB - Operasi (Flight Attendant)' },
  { id: 'DSP', label: 'DSP - Operasi (Flight Dispatcher)' },
  { id: 'OPS', label: 'OPS - Operasi (Head Office Personnel)' },
  { id: 'TEC', label: 'TEC - Teknik (Technical Personnel)' },
  { id: 'SJN', label: 'SJN - SJ NAM Anugerah Mulia' },
  { id: 'GRH', label: 'GRH - Ground Handling Provider' },
];

export default function PortalDutySecurity() {
  const [isPortalClosed, setIsPortalClosed] = useState(false);
  const [isPortalNotYetOpen, setIsPortalNotYetOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [openTimeLabel, setOpenTimeLabel] = useState('');
  useEffect(() => {
    const checkSchedule = () => {
      const params = new URLSearchParams(window.location.search);
      const unlocked = params.get('unlock') === 'namair';
      setIsAdminUnlocked(unlocked);
      if (unlocked) { setIsPortalNotYetOpen(false); setIsPortalClosed(false); return; }
      const now = new Date();
      const openTimeEnv = process.env.NEXT_PUBLIC_PORTAL_OPEN_TIME;
      if (openTimeEnv) {
        const openDate = new Date(openTimeEnv);
        setOpenTimeLabel(openDate.toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }));
        setIsPortalNotYetOpen(now < openDate);
      } else { setIsPortalNotYetOpen(false); }
      const closeTimeEnv = process.env.NEXT_PUBLIC_PORTAL_CLOSE_TIME;
      if (closeTimeEnv) { setIsPortalClosed(now > new Date(closeTimeEnv)); } else { setIsPortalClosed(false); }
    };
    checkSchedule();
    const timer = setInterval(checkSchedule, 10000);
    return () => clearInterval(timer);
  }, []);

  const [kategori, setKategori] = useState<'DST' | 'TTX' | 'REF' | 'REF_RA'>('REF');
  const [step, setStep] = useState<Step>('LOGIN');
  const [isFacePaused, setIsFacePaused] = useState(false);
  const [facePauseReason, setFacePauseReason] = useState('');
  const [loginTab, setLoginTab] = useState<LoginTab>('DAFTAR');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoSukses, setInfoSukses] = useState('');
  const [pdfDataUri, setPdfDataUri] = useState('');
  const [sertifikatData, setSertifikatData] = useState<any>(null);
  const [certImgUrl, setCertImgUrl] = useState('');
  const [pdfFileObj, setPdfFileObj] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState('Sertifikat.pdf');

  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [perusahaan, setPerusahaan] = useState('');
  const [unitKerja, setUnitKerja] = useState('');
  const [station, setStation] = useState('');
  const [noHp, setNoHp] = useState('');
  const [email, setEmail] = useState('');
  const [kodeStationInput, setKodeStationInput] = useState('');

  const [nikCetakUlang, setNikCetakUlang] = useState('');
  const [katCetakUlang, setKatCetakUlang] = useState<'DST' | 'REF'>('REF');

  const [peserta, setPeserta] = useState<any>(null);
  const [soalList, setSoalList] = useState<any[]>([]);
  const [kkm, setKkm] = useState<number>(80);
  const [daftarKodeMateri, setDaftarKodeMateri] = useState<string[]>(['DST 2026', 'DST 2027']);
  const [kodeMateriInput, setKodeMateriInput] = useState('');

  const [jawaban, setJawaban] = useState<Record<number, string>>({});
  const [hasilKuis, setHasilKuis] = useState<any>(null);

  const handleMulaiTraining = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoSukses('');
    setLoading(true);

    const idOtomatis = 'MAGANG-' + Date.now().toString().slice(-5);
    const stationCode = station.trim().toUpperCase();
    const biodataPeserta = {
      nik: nik.trim() || idOtomatis,
      nama: nama.trim(),
      jabatan: jabatan.trim(),
      perusahaan: perusahaan.trim(),
      unitKerja: unitKerja.trim(),
      station: stationCode,
      zona: stationCode,
      noHp: noHp.trim(),
      email: email.trim(),
      kodeAkses: kodeStationInput.trim(), kategori,
    };

    try {
      const res = await fetch(isAdminUnlocked ? '/api/login?unlock=namair' : '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(biodataPeserta),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Gagal memproses data peserta.');
      } else if (data.status === 'ALREADY_PASSED' && (kategori === 'DST' || kategori === 'REF')) {
        setPeserta({ ...data.peserta, kategori });
        setHasilKuis({ lulus: true, nilai: data.peserta.skor });
        setStep('HASIL');
      } else {
        setPeserta({
          ...biodataPeserta,
          ...(data.peserta || {}),
          station: stationCode,
          noHp: noHp.trim(),
          kodeAkses: kodeStationInput.trim(),
        });
        setSoalList(data.soal || []);
        setKkm(data.kkm || 80);
        if (Array.isArray(data.daftarKodeMateri) && data.daftarKodeMateri.length > 0) {
          setDaftarKodeMateri(data.daftarKodeMateri);
        }
        setKodeMateriInput(''); setKodeMateriInput(''); setStep('MATERI');
      }
    } catch {
      setError('Koneksi ke server gagal. Periksa jaringan Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleSimpanKeHp = async () => { if (pdfFileObj && navigator.canShare && navigator.canShare({ files: [pdfFileObj] })) { try { await navigator.share({ files: [pdfFileObj], title: pdfFileName }); return; } catch {} } if (pdfDataUri) { const a = document.createElement('a'); a.href = pdfDataUri; a.download = pdfFileName; document.body.appendChild(a); a.click(); document.body.removeChild(a); } }; const handleUnduhPdfLangsung = async (targetNik: string, targetKat?: string) => {
    const katParam = targetKat || kategori; setError(''); setInfoSukses(''); setPdfDataUri(''); setCertImgUrl(''); setPdfFileObj(null); setLoading(true); try { let res, data; for (let attempt = 1; attempt <= 4; attempt++) { res = await fetch('/api/sertifikat?nik=' + encodeURIComponent(targetNik) + '&kategori=' + encodeURIComponent(katParam) + '&t=' + Date.now(), { cache: 'no-store' }); data = await res.json(); if (res.ok) break; if (attempt < 4) await new Promise((r) => setTimeout(r, 1500)); } if (!res || !res.ok) { setError((data && data.error) || 'Data kelulusan tidak ditemukan.'); return; } const tRes = await fetch('/template-sertifikat.pdf'); const pdfDoc = await PDFDocument.load(await tRes.arrayBuffer()); const page = pdfDoc.getPages()[0]; const { rgb } = await import('pdf-lib'); page.drawSvgPath('M 0 0 L 0 105 L 160 105 Z', { x: 0, y: 105, color: rgb(0.11, 0.14, 0.36) }); page.drawSvgPath('M 0 -17 L 0 0 L 160 105 L 186 105 Z', { x: 0, y: 105, color: rgb(0.84, 0.11, 0.21) }); page.drawSvgPath('M 0 -31 L 0 -17 L 186 105 L 207 105 Z', { x: 0, y: 105, color: rgb(0.95, 0.62, 0.67) });  const isRef = (data.kategori || katParam) === 'REF';
      const { width, height } = page.getSize(); const fReg = await pdfDoc.embedFont(StandardFonts.Helvetica); const fBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fObl = await pdfDoc.embedFont(StandardFonts.HelveticaOblique); const center = (txt: string, y: number, sz: number, f: any, col: any) => { page.drawText(txt, { x: (width - f.widthOfTextAtSize(txt, sz)) / 2, y, size: sz, font: f, color: col }); }; { if (isRef) {
        page.drawRectangle({ x: 35, y: height - 332, width: width - 70, height: 58, color: rgb(1, 1, 1) });
        const titleRef = 'Refresher Avsec Training';
        const tw = fBold.widthOfTextAtSize(titleRef, 22);
        center(titleRef, height - 294, 22, fBold, rgb(0.08, 0.08, 0.08));
        page.drawLine({ start: { x: (width - tw) / 2, y: height - 298 }, end: { x: (width + tw) / 2, y: height - 298 }, thickness: 1.5, color: rgb(0.08, 0.08, 0.08) });
        center('(Pelatihan Penyegaran Avsec)', height - 318, 13, fObl, rgb(0.15, 0.15, 0.15));
      }
      if (isRef) {
        page.drawRectangle({ x: 35, y: height - 538, width: width - 70, height: 76, color: rgb(1, 1, 1) });
        center('Has been awarded a certificate of achievement for having successfully completed the', height - 480, 10.5, fReg, rgb(0.12, 0.12, 0.12));
        center('Refresher Avsec Training. This training meets the requirement and conformity with KM', height - 494, 10.5, fReg, rgb(0.12, 0.12, 0.12));
        center('39/2024 and NAM Air Aircraft Operator Security Programme training curriculum. This', height - 508, 10.5, fReg, rgb(0.12, 0.12, 0.12));
        center('certificate is valid for one year from the date of completion.', height - 522, 10.5, fReg, rgb(0.12, 0.12, 0.12));
      }
      center('Date Completion: ' + data.formattedDate, height - 350, 11.5, fReg, rgb(0.1, 0.1, 0.1)); } const toTitleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase()).replace(/\b(Pt|Cv|Ud|Pd|Tni|Polri|Avsec|Gse|Nam)\b/g, (m) => m.toUpperCase()); center(toTitleCase(data.nama), height - 418, 22, fBold, rgb(0.05, 0.05, 0.05)); center(toTitleCase(data.jabatan) + ' / ' + toTitleCase(data.perusahaan), height - 448, 12, fReg, rgb(0.15, 0.15, 0.15)); page.drawRectangle({ x: width / 2 - 100, y: height - 585, width: 200, height: 22, color: rgb(1, 1, 1) }); center('Certificate Number ' + data.certNo, height - 556, 11.5, fReg, rgb(0.1, 0.1, 0.1)); const bytes = await pdfDoc.save(); const dataUri = await pdfDoc.saveAsBase64({ dataUri: true }); const fName = (isRef ? 'Sertifikat_RefresherAvsec_' : 'Sertifikat_DutySecurity_') + targetNik + '.pdf'; const file = new File([new Uint8Array(bytes)], fName, { type: 'application/pdf' }); setPdfDataUri(dataUri); setPdfFileObj(file); const fd=new FormData();fd.append('file',file);fd.append('fileName',fName);fetch('/api/arsip-sertifikat',{method:'POST',body:fd}); setPdfFileName(fName); setSertifikatData(data); try { if (!(window as any).pdfjsLib) { await new Promise<void>((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; s.onload = () => res(); s.onerror = () => rej(); document.head.appendChild(s); }); } const pdfjs = (window as any).pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; const pdf = await pdfjs.getDocument({ data: bytes }).promise; const p1 = await pdf.getPage(1); const vp = p1.getViewport({ scale: 2 }); const cvs = document.createElement('canvas'); cvs.width = vp.width; cvs.height = vp.height; await p1.render({ canvasContext: cvs.getContext('2d'), viewport: vp }).promise; setCertImgUrl(cvs.toDataURL('image/png')); } catch {} setInfoSukses('Sertifikat berhasil dibuat! Lihat hasilnya di bawah ini atau simpan ke HP Anda.'); } catch { setError('Gagal membuat file sertifikat.'); } finally { setLoading(false); } }; const handleCetakUlangSertifikat = async (e: React.FormEvent) => { e.preventDefault(); const n = nikCetakUlang.trim(); if (!n) { setError('Harap masukkan NIP atau No. ID Magang Anda.'); return; } await handleUnduhPdfLangsung(n, katCetakUlang); };
      
      
      
  

  const handleVerifikasiMateri = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const inputBersih = kodeMateriInput.trim().toUpperCase();
    const validSlide = kategori === 'TTX' ? ['TTX 2026', 'TTX 2027'].includes(inputBersih) : kategori === 'REF' ? ['REF 2026', 'REF 2027', ...daftarKodeMateri].includes(inputBersih) : daftarKodeMateri.includes(inputBersih);
    if (!validSlide) {
      setError('Silahkan buka slide sampai akhir untuk melihat kode verifikasi');
      return;
    }

    setPeserta((prev: any) => ({
      ...prev,
      kodeSlide: inputBersih,
    }));
     if (kategori === 'REF_RA') { setError('Modul & evaluasi Avsec Refresher untuk RA, WH & Jaster sedang disiapkan. Silakan pilih kategori Station atau hubungi Admin QSS.'); setLoading(false); return; }
    if (false) {
    setLoading(true);
    fetch(isAdminUnlocked ? '/api/quiz?unlock=namair' : '/api/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ peserta: { ...peserta, kodeSlide: inputBersih }, isTableTop: true }),
    })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Gagal mencatat absensi.');
        setHasilKuis({ nilai: 'HADIR (TTX)', lulus: true, jumlahBenar: 0, totalSoal: 0 });
        setStep('HASIL');
      })
      .catch((e: any) => setError(e.message || 'Gagal mencatat absensi.'))
      .finally(() => setLoading(false));
    return;
  }
  setStep('KUIS');
  };

  const handleSubmitKuis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(jawaban).length < soalList.length) {
      setError('Harap jawab semua pertanyaan sebelum mengumpulkan evaluasi.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch(isAdminUnlocked ? '/api/quiz?unlock=namair' : '/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ peserta, jawaban }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Gagal mengirim jawaban.');
      } else {
        setHasilKuis(data);
        setStep('HASIL');
      }
    } catch {
      setError('Terjadi kesalahan saat mengirim hasil kuis.');
    } finally {
      setLoading(false);
    }
  };

  const handleUlangiKuis = () => {
    setJawaban({});
    setHasilKuis(null);
    setError('');
    setStep('KUIS');
  };
  return (
    <main className="min-h-screen bg-slate-100 py-8 px-4 relative overflow-x-hidden">
      <img src="/pesawat-namair.jpg" alt="" aria-hidden="true" className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-40 object-center select-none" />
      <div className="max-w-3xl mx-auto bg-white/70 relative z-10 rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-blue-900 text-white px-6 py-5 flex items-center justify-between gap-4">
          <div className='flex items-center gap-4'>
            <img src='/Logo%20NAM%201.png' alt='Logo NAM Air' className='h-12 w-auto bg-white p-1.5 rounded-lg shadow-sm object-contain' />
            <div>
          <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">PT. NAM Air - Aviation Security</p>
          <h1 className="text-xl font-bold mt-1">Portal Aviation Security Refresher Training</h1>
            </div>
          </div>
          <img src='/LOGO%20QSS.jpg' alt='Logo QSS' className='h-12 w-12 rounded-lg bg-white p-1 shadow-sm object-contain hidden sm:block' />
        </div>

        <div className="p-6">
          {step === 'LOGIN' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setLoginTab('DAFTAR');
                    setError('');
                    setInfoSukses('');
                  }}
                  className={
                    loginTab === 'DAFTAR'
                      ? 'py-2.5 px-3 text-sm font-semibold rounded-lg transition cursor-pointer bg-white text-blue-900 shadow-sm'
                      : 'py-2.5 px-3 text-sm font-semibold rounded-lg transition cursor-pointer text-slate-600 hover:text-slate-900'
                  }
                >
                  Registrasi & Mulai Training
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginTab('CETAK_ULANG');
                    setError('');
                    setInfoSukses('');
                  }}
                  className={
                    loginTab === 'CETAK_ULANG'
                      ? 'py-2.5 px-3 text-sm font-semibold rounded-lg transition cursor-pointer bg-white text-blue-900 shadow-sm'
                      : 'py-2.5 px-3 text-sm font-semibold rounded-lg transition cursor-pointer text-slate-600 hover:text-slate-900'
                  }
                >
                  Cetak Ulang Sertifikat
                </button>
              </div>

              {loginTab === 'DAFTAR' ? (
                isPortalNotYetOpen ? (<div className="p-6 bg-amber-50 border border-amber-200 rounded-xl text-center space-y-2 my-2"><div className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">BELUM DIBUKA</div><h3 className="text-lg font-bold text-slate-800">Jadwal Pelatihan Belum Dimulai</h3><p className="text-sm text-slate-600">Akses pendaftaran &amp; materi akan dibuka otomatis pada <strong>{openTimeLabel}</strong>. Silakan kembali sesuai jadwal yang ditentukan.</p></div>) : isPortalClosed ? (<div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center space-y-2 my-2"><div className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-xs">JADWAL TRAINING DITUTUP</div><h3 className="text-lg font-bold text-slate-800">Akses Pendaftaran & Kuis Telah Berakhir</h3><p className="text-sm text-slate-600">Sesi pelatihan Duty Security Training saat ini sudah tutup sesuai jadwal 24 jam. Bagi peserta yang sudah lulus, silakan gunakan tab <strong>Cetak Ulang Sertifikat</strong> di atas untuk mengunduh sertifikat.</p></div>) : (<form onSubmit={handleMulaiTraining} className="space-y-4">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-800">Bagian 1: Registrasi Data Peserta</h2>
                    <p className="text-sm text-slate-500">Lengkapi biodata dan masukkan Kode Akses dari Admin Station untuk membuka materi pelatihan.</p>
                  </div>

                  <div className="mb-5">
  <p className="text-sm font-semibold text-slate-700 mb-2">Pilih Kategori Pelatihan *</p>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
    <button type="button" onClick={() => setKategori('DST')} className={`p-3 px-4 rounded-xl border-2 text-left transition cursor-pointer ${kategori === 'DST' ? 'border-blue-800 bg-blue-50' : 'border-slate-200 bg-white'}`}>
      <p className="font-bold text-sm text-blue-900">Duty Security Training (DST)</p>
      <p className="text-xs text-slate-600 mt-0.5">Non-lisensi Avsec (Materi + Kuis + Sertifikat 2 Thn)</p>
                    </button>
                    <button type="button" onClick={() => setKategori('REF')} className={`p-3 px-4 rounded-xl border-2 text-left transition cursor-pointer ${kategori === 'REF' ? 'border-emerald-700 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                      <p className="font-bold text-sm text-emerald-900">Avsec Refresher (REF)</p>
                      <p className="text-xs text-slate-600 mt-0.5">Personel Avsec (Materi + Kuis + Sertifikat 1 Thn)</p>
                    </button>
    <button type="button" onClick={() => setKategori('TTX')} className={`p-3 px-4 rounded-xl border-2 text-left transition cursor-pointer ${kategori === 'TTX' ? 'border-amber-600 bg-amber-50' : 'border-slate-200 bg-white'}`}>
      <p className="font-bold text-sm text-amber-900">Table Top Exercise (TTX)</p>
      <p className="text-xs text-slate-600 mt-0.5">Umum termasuk Avsec (Materi + Absensi Selesai)</p>
    </button>
  </div>
</div>
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Nama Lengkap *</p>
                      <input type="text" required placeholder="Sesuai identitas resmi" value={nama} onChange={(e) => setNama(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">NIP / No. ID Peserta (Opsional)</p>
                      <input type="text" required placeholder="Contoh: 691718 atau MAGANG-01 (Kosongkan jika tidak ada)" value={nik} onChange={(e) => setNik(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Jabatan / Posisi *</p>
                      <input type="text" required placeholder="Contoh: Avsec / Pasasi / Peserta Magang" value={jabatan} onChange={(e) => setJabatan(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Nama Perusahaan *</p>
                      <input type="text" required placeholder="Contoh: PT. NAM Air" value={perusahaan} onChange={(e) => setPerusahaan(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Unit Kerja / Department *</p>
                      <select
                        required
                        value={unitKerja}
                        onChange={(e) => setUnitKerja(e.target.value)}
                        className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none"
                      >
                        <option value="">-- Pilih Unit Kerja / Bagian --</option>
                        {DAFTAR_UNIT_KERJA.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 mb-1">Station (3 Letter Code) *</p>
                      <input type="text" required placeholder="Contoh: HO / DPS / TMC / CGK" value={station} onChange={(e) => setStation(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm uppercase focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm font-medium text-slate-700 mb-1">Alamat Email *</p>
              <input type="email" required placeholder="Contoh: nama@namair.co.id" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none mb-3" />
              <p className="text-sm font-medium text-slate-700 mb-1">Nomor Handphone (WhatsApp) *</p>
                      <input type="tel" required placeholder="Contoh: 08123456789" value={noHp} onChange={(e) => setNoHp(e.target.value)} className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none" />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200">
                    <p className="text-sm font-semibold text-blue-900 mb-1">Pertanyaan Verifikasi (Kode Akses Admin Station) *</p>
                    <input type="text" required placeholder="Contoh: Sta. DPS atau Head Office" value={kodeStationInput} onChange={(e) => setKodeStationInput(e.target.value)} className="w-full px-4 py-2.5 border-2 border-blue-300 bg-blue-50/40 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-600 outline-none" />
                  </div>

                  <button type="submit" disabled={loading} className="w-full bg-blue-800 hover:bg-blue-900 disabled:bg-blue-400 text-white font-semibold py-2.5 px-4 rounded-lg transition cursor-pointer">
                    {loading ? 'Memvalidasi Kode Station...' : 'Lanjut ke Materi Training'}
                  </button>
                </form>)
              ) : (
                <form onSubmit={handleCetakUlangSertifikat} className="space-y-4 py-2">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-800">Cetak Ulang Sertifikat Kelulusan</h2>
                    <p className="text-sm text-slate-500">Khusus peserta yang telah dinyatakan <strong>LULUS</strong>. Masukkan Nomor HP (WhatsApp) atau NIP / No. ID Anda untuk menampilkan dan mengunduh sertifikat.</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700 mb-1">Jenis Sertifikat *</p>
                  <select value={katCetakUlang} onChange={(e) => setKatCetakUlang(e.target.value as 'DST' | 'REF')} className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-slate-900 text-sm bg-white focus:ring-2 focus:ring-blue-600 outline-none">
                    
                    <option value="REF">Refresher Avsec Training (REF)</option>
                  </select>
                </div>

                  <div>
                    <p className="text-sm font-medium text-slate-700 mb-1">NIP / No. ID Peserta (Opsional)</p>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: 081234567890 atau NIP / No. ID"
                      value={nikCetakUlang}
                      onChange={(e) => setNikCetakUlang(e.target.value)}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-blue-600 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold py-2.5 px-4 rounded-lg transition cursor-pointer"
                  >
                    {loading ? 'Mencari Data Kelulusan...' : 'Tampilkan & Unduh Sertifikat'}
                  </button>
                </form>
              )}
            </div>
          )}

          {step === 'MATERI' && peserta && (
            <div className="space-y-5">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-slate-700">
                <p><strong>Nama:</strong> {peserta.nama} ({peserta.nik})</p>
                <p><strong>Jabatan / Unit / Station:</strong> {peserta.jabatan} - {peserta.unitKerja} / {peserta.station || peserta.zona} ({peserta.perusahaan})</p>
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800 mb-2">Bagian 2: Materi {kategori === 'TTX' ? 'Table Top Exercise (TTX)' : kategori === 'REF' ? 'Refresher Avsec Training' : 'Duty Security Training (DST)'}</h2>
                <p className="text-sm text-slate-600 mb-3">Pelajari modul pelatihan di bawah ini sampai slide terakhir untuk menemukan <strong>Kode Verifikasi Evaluasi</strong> (Batas KKM: <strong>{kkm}</strong>).</p>
                <div className="w-full h-[450px] border border-slate-300 rounded-lg overflow-hidden bg-slate-50">
                  <MateriPdfViewer pdfUrl={kategori === 'TTX' ? '/materi-tabletop.pdf' : kategori === 'REF' ? '/materi-refresher-v2.pdf' : '/materi-training.pdf'} />
                </div>
              </div>
              <form onSubmit={handleVerifikasiMateri} className="space-y-3 pt-3 border-t border-slate-200">
                <div>
                  <p className="text-sm font-semibold text-slate-800 mb-1">Verifikasi Akhir Slide Materi *</p>

                  <p className="text-xs text-slate-500 mb-2">Masukkan kode verifikasi yang tercantum pada slide terakhir PDF di atas {kategori === "TTX" ? "untuk mencatat absensi." : "untuk membuka kuis."}</p>
                  <input type="text" required placeholder="Masukkan kode verifikasi dari akhir slide..." value={kodeMateriInput} onChange={(e) => setKodeMateriInput(e.target.value)} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-blue-600 outline-none" />
                </div>
                <button type="submit" className="w-full bg-blue-800 hover:bg-blue-900 text-white font-semibold py-2.5 px-4 rounded-lg transition cursor-pointer">
                  {kategori === "TTX" ? (loading ? "Mencatat Absensi..." : "Verifikasi & Catat Absensi Selesai") : "Verifikasi & Mulai Evaluasi (Kuis CBT)"}
                </button>
              </form>
            </div>
          )}

          {step === 'KUIS' && (
            <form onSubmit={handleSubmitKuis} className="space-y-6">
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">Bagian 3: Evaluasi Kuis CBT ({kategori === 'REF' ? 'Avsec Refresher' : 'DST'})</h2>
                  <p className="text-xs text-slate-500">Syarat kelulusan minimal nilai {kkm}</p>
                </div>
                <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">{Object.keys(jawaban).length} / {soalList.length} Terjawab</span>
              </div>
              {soalList.map((soal, index) => (
                <div key={soal.id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 space-y-3">
                  <p className="font-medium text-slate-800 text-sm">{index + 1}. {soal.pertanyaan}</p>
                  <div className="space-y-2">
                    {DAFTAR_OPSI.map((opsi) => (
                      <div
                        key={opsi}
                        onClick={() => setJawaban({ ...jawaban, [soal.id]: opsi })}
                        className={
                          jawaban[soal.id] === opsi
                            ? 'flex items-start gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition bg-blue-50 border-blue-600 text-blue-900 font-medium'
                            : 'flex items-start gap-2.5 p-2.5 rounded-lg border text-sm cursor-pointer transition bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                        }
                      >
                        <input
                          type="radio"
                          name={'soal_' + soal.id}
                          value={opsi}
                          checked={jawaban[soal.id] === opsi}
                          onChange={() => setJawaban({ ...jawaban, [soal.id]: opsi })}
                          className="mt-0.5 accent-blue-800"
                        />
                        <span><strong>{opsi}.</strong> {soal.pilihan[opsi]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <button type="submit" disabled={loading} className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white font-semibold py-3 px-4 rounded-lg transition cursor-pointer">
                {loading ? 'Menghitung Nilai & Menyimpan...' : 'Kumpulkan Jawaban Evaluasi'}
              </button>
            </form>
          )}

          {step === 'HASIL' && hasilKuis && peserta && (
            <div className="text-center space-y-5 py-4">
              {hasilKuis.lulus ? (
                <>
                  {kategori === "TTX" ? <div className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 font-bold text-sm">STATUS: ABSENSI TERCATAT</div> : <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm">STATUS: LULUS</div>}
                  <h2 className="text-2xl font-bold text-slate-800">Selamat, {peserta.nama}!</h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">{kategori === "TTX" ? "Kehadiran Anda pada Table Top Exercise PT. NAM Air telah tercatat otomatis. Terima kasih atas partisipasi Anda." : <>Anda telah menyelesaikan Duty Security Training PT. NAM Air dengan nilai <strong>{hasilKuis.nilai}</strong>. Data kelulusan Anda telah tercatat otomatis.</>}</p>
                  {kategori !== "TTX" && (<div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleUnduhPdfLangsung(peserta.nik || peserta.noHp, kategori);
                      }}
                      className="inline-block bg-blue-800 hover:bg-blue-900 text-white font-semibold py-3 px-6 rounded-xl shadow transition cursor-pointer"
                    >
                      {loading ? "Menyiapkan Sertifikat... (Mohon Tunggu)" : "Unduh Sertifikat (PDF)"}</button>{error && <p className="mt-3 text-sm text-red-600 font-medium">{error}</p>}</div>)}
                      <div className="pt-3">
                        <button type="button" onClick={() => { setError(""); setInfoSukses(""); setStep("LOGIN"); }} className="text-sm text-slate-600 hover:text-blue-800 underline cursor-pointer">Kembali ke Halaman Utama</button>
                      </div>
                </>
              ) : (
                <>
                  <div className="inline-block px-4 py-1.5 rounded-full bg-red-100 text-red-700 font-bold text-sm">STATUS: BELUM LULUS (REMIDIAL)</div>
                  <h2 className="text-2xl font-bold text-slate-800">Nilai Anda: {hasilKuis.nilai} / 100</h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">Nilai Anda belum mencapai batas minimum kelulusan (KKM: <strong>{hasilKuis.kkm}</strong>). Silakan pelajari kembali materi dan ulangi evaluasi.</p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button type="button" onClick={() => setStep('MATERI')} className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 cursor-pointer">Baca Ulang Materi</button>
                    <button type="button" onClick={handleUlangiKuis} className="px-5 py-2.5 rounded-lg bg-blue-800 hover:bg-blue-900 text-white text-sm font-semibold cursor-pointer">Ulangi Kuis Sekarang</button>
                  </div>
                </>
              )}
            </div>
          )}

          {infoSukses && (
            <div className="mt-5 p-4 rounded-lg text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
              {infoSukses}{certImgUrl && (<div className='mt-4 space-y-3'><img src={certImgUrl} alt='Sertifikat Kelulusan' className='w-full rounded-lg border border-slate-300 shadow-md' /><p className='text-xs text-slate-700 bg-amber-50 border border-amber-200 p-2.5 rounded-lg'><strong>Tips HP:</strong> Tekan & tahan gambar sertifikat di atas lalu pilih <strong>Simpan Gambar</strong>, atau klik tombol biru di bawah.</p></div>)}{!certImgUrl && sertifikatData && (<div className='mt-3 p-3 bg-white border border-blue-900 rounded-lg text-xs text-slate-800 space-y-1'><p className='font-bold text-sm'>{sertifikatData.nama}</p><p>{sertifikatData.jabatan} / {sertifikatData.perusahaan}</p><p>No. Sertifikat: <strong>{sertifikatData.certNo}</strong></p></div>)}<div className='mt-3 flex flex-wrap gap-2'>{certImgUrl && (<a href={certImgUrl} download={pdfFileName.replace('.pdf', '.png')} className='bg-blue-800 hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg'>Simpan Sertifikat (Gambar HD)</a>)}{pdfDataUri && (<a href={pdfDataUri} download={pdfFileName} className='bg-white border border-emerald-400 text-emerald-900 text-xs font-semibold px-4 py-2.5 rounded-lg'>Unduh PDF (Chrome / Laptop)</a>)}</div></div>)}

          

          {error && (
            <div className="mt-5 p-4 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200 font-medium">
              {error}
            </div>
          )}
        </div>
      </div>
    <FaceMonitor active={step === 'MATERI' || step === 'KUIS'} stage={kategori === 'TTX' ? 'TTX' : kategori === 'REF' ? 'REF' : 'DST'} pesertaNomor={peserta?.nik || peserta?.nomor} pesertaNama={peserta?.nama} onPauseChange={(paused, reason) => { setIsFacePaused(paused); setFacePauseReason(reason || ''); }} />{(step === 'MATERI' || step === 'KUIS') && isFacePaused && (<div className="fixed inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"><div className="max-w-md wfull bg-white rounded-2xl p-6 text-center shadow-2xl border-2 border-red-500 space-y-3"><div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-xs animate-pulse">SISTEM PENGAWAS KAMERA AKTIF</div><h2 className="text-xl font-extrabold text-slate-900">Pelatihan Dijeda Otomatis</h2><p className="text-sm text-slate-600">{facePauseReason || 'Wajah Anda tidak terdeteksi di layar kamera.'}</p><div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">Silakan posisikan wajah Anda kembali menghadap kamera depan (lihat kotak kamera di pojok kanan bawah) untuk melanjutkan otomatis.</div></div></div>)}</main>
  );
}
