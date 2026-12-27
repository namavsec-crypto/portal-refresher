'use client';
import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';

export default function AdminRekapPage() {
  const [pass, setPass] = useState('');
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [records, setRecords] = useState<any[]>([]);
  const [fTgl, setFTgl] = useState('');
  const [fSt, setFSt] = useState('ALL');
  const [sel, setSel] = useState<number[]>([]);
  const [noS, setNoS] = useState('025/QSS/SK-Training/XII-2026');
  const [tglS, setTglS] = useState('27 Desember 2026');
  const [lamp, setLamp] = useState('1 (satu) lembar');
  const [hari, setHari] = useState('Minggu, 27 Desember 2026');
  const [wkt, setWkt] = useState('08.00 s/d 12.00 LT');
  const [med, setMed] = useState('Portal Aviation Security Refresher Training PT. NAM Air');
  const [stNm, setStNm] = useState('Bandar Udara I Gusti Ngurah Rai - DPS');
  const [adaN, setAdaN] = useState(false);
  const [nmN, setNmN] = useState('Nurhali');
  const [jbN, setJbN] = useState('Chief Avsec Standard & Compliance');
  const [gen, setGen] = useState(false);
  async function login(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setErr('');
    try {
      const r = await fetch('/api/admin-rekap', { headers: { 'x-admin-pass': pass } });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Login gagal');
      setRecords(d.records || []); setAuthed(true);
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }
  const sts = useMemo(() => Array.from(new Set(records.map(r => r.station).filter(Boolean))).sort(), [records]);
  const flt = useMemo(() => records.filter(r => (!fTgl || r.tanggalIso === fTgl) && (fSt === 'ALL' || r.station === fSt)), [records, fTgl, fSt]);
  const mList = useMemo(() => flt.filter(r => r.jenis !== 'TTX' && r.status === 'LULUS'), [flt]);
  const tList = useMemo(() => flt.filter(r => r.jenis === 'TTX' || r.status.includes('TABLE TOP')), [flt]);
  function normCompXls(raw: string): string { const u = String(raw ? raw : 'PT. NAM Air').toUpperCase().replace(/[.,]/g, ' ').replace(/[\\s\\u00A0]+/g, ' ').trim(); if (['CELEBI','ÇELEBI','ELEBI','CAI'].some(function(k){return u.includes(k);})) return 'PT. CELEBI AVIATION INDONESIA'; if (u.includes('KOKAPURA')) return 'PT. KOKAPURA AVIA'; if (u.includes('GAPURA')) return 'PT. GAPURA ANGKASA'; if (u.includes('JASA ANGKASA') ? true : (u === 'JAS' ? true : u.startsWith('PT JAS'))) return 'PT. JASA ANGKASA SEMESTA'; if (u.startsWith('PT NA') ? true : u.includes('NAM AIR')) return 'PT. NAM AIR'; if (u.includes('SRIWIJAYA')) return 'PT. SRIWIJAYA AIR'; return String(raw ? raw : 'PT. NAM Air').trim(); } function normJobXls(raw: string): string { let s = String(raw ? raw : '').trim(); if (/pasai$/i.test(s)) return 'Pasasi'; if (/avsec$/i.test(s)) return 'AVSEC'; if (/csa$/i.test(s)) return 'CSA'; if (/ifs$/i.test(s)) return 'IFS'; if (/oprator/i.test(s)) s = s.replace(/oprator/i, 'Operator'); if (/manajer/i.test(s)) s = s.replace(/manajer/i, 'Manager'); if (/sucurity/i.test(s)) s = s.replace(/sucurity/i, 'Security'); return s; } function jobRankXls(raw: string): number { const u = String(raw ? raw : '').toUpperCase(); if (['MANAGER','DISTRIK','SPV','SUPERVISOR'].some(function(k){return u.includes(k);})) return 1; if (['KOORDINATOR','LEADER','CHIEF'].some(function(k){return u.includes(k);})) return 2; if (['ADMIN','OFFICER','STAFF'].some(function(k){return u.includes(k);})) return 3; if (['PASASI','PASAI','CHECK','TICKETING'].some(function(k){return u.includes(k);})) return 4; if (['LOADING MASTER','FOO','LOAD CONTROL','AIC'].some(function(k){return u.includes(k);})) return 5; if (['RAMP','LOADER','PORTER','GSE','MARSHAL','TRC','RED CAP'].some(function(k){return u.includes(k);})) return 6; if (['AVSEC','AVIATION SECURITY'].some(function(k){return u.includes(k);})) return 7; return 8; } function dlXls(ls: any[], lb: string) {const sorted=[...ls].sort(function(a,b){const ca=normCompXls(a.perusahaan),cb=normCompXls(b.perusahaan);if(ca!==cb)return ca.localeCompare(cb);const ra=jobRankXls(a.jabatan),rb=jobRankXls(b.jabatan);if(ra!==rb)return ra-rb;const ja=normJobXls(a.jabatan),jb=normJobXls(b.jabatan);if(ja!==jb)return ja.localeCompare(jb);return String(a.nama).localeCompare(String(b.nama));});
    const rows = sorted.map(function(r, i) { return  ({NO: i + 1, TANGGAL: r.tanggalRaw, NAMA_LENGKAP: r.nama, NIP_NIK: r.nik, NO_HP: (String(r.noHp).trim().startsWith('8') ? '0' + String(r.noHp).trim() : String(r.noHp).trim()), JABATAN: normJobXls(r.jabatan), PERUSAHAAN: normCompXls(r.perusahaan), UNIT_KERJA: r.unitKerja, STATION: r.station, NILAI: r.nilai, STATUS: r.status, NO_SERTIFIKAT: r.noSertifikat});});
    const ws = XLSX.utils.json_to_sheet(rows), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, lb);
    XLSX.writeFile(wb, 'Rekap_' + lb + '_' + fSt + '_' + (fTgl || 'Semua') + '.xlsx');
  }

  async function genSK() {
    const tl = sel.length > 0 ? mList.filter(r => sel.includes(r.id)) : mList;
    if (tl.length === 0) { alert('Tidak ada peserta LULUS untuk dibuatkan SK.'); return; }
    setGen(true);
    try {
      const r = await fetch('/api/admin-rekap', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-pass': pass }, body: JSON.stringify({ nomorSurat: noS, tanggalSurat: tglS, lampiran: lamp, hariTanggal: hari, waktu: wkt, media: med, station: stNm, stationCode: fSt !== 'ALL' ? fSt : (tl[0]?.station || ''), adaNarasumber: adaN, namaNarasumber: nmN, jabatanNarasumber: jbN, peserta: tl }) });
      if (!r.ok) { const d = await r.json(); throw new Error(d.error || 'Gagal generate SK'); }
      const b = await r.blob(), u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = 'SK_Training_REF_' + fSt + '.docx'; a.click(); URL.revokeObjectURL(u);
    } catch (e: any) { alert(e.message); } finally { setGen(false); }
  }
  if (!authed) return (<div className="min-h-screen bg-slate-100 flex items-center justify-center p-4"><form onSubmit={login} className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full space-y-4"><h1 className="text-2xl font-bold text-slate-800">Admin Rekap &amp; SK (REF)</h1>{err && <p className="text-red-600 text-sm">{err}</p>}<input type="password" placeholder="Password Admin" value={pass} onChange={e => setPass(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-slate-800" required /><button type="submit" disabled={loading} className="w-full bg-blue-700 text-white font-semibold py-2.5 rounded-lg">{loading ? 'Memuat...' : 'Masuk'}</button></form></div>);
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-800">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl shadow p-6 flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-bold">Admin Rekap &amp; Generator SK (AVSEC REFRESHER)</h1><p className="text-sm text-slate-500">Total terbaca: {records.length} peserta</p></div>
          <div className="flex flex-wrap items-center gap-3"><input type="date" value={fTgl} onChange={e => { setFTgl(e.target.value); setSel([]); }} className="border rounded-lg px-3 py-2 text-sm" /><select value={fSt} onChange={e => { setFSt(e.target.value); setSel([]); if (e.target.value !== 'ALL') setStNm('Bandar Udara - ' + e.target.value); }} className="border rounded-lg px-3 py-2 text-sm"><option value="ALL">Semua Station</option>{sts.map(s => <option key={s} value={s}>{s}</option>)}</select><button onClick={() => { setFTgl(''); setFSt('ALL'); setSel([]); }} className="text-sm px-3 py-2 bg-slate-200 rounded-lg">Reset</button></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow p-5 flex items-center justify-between"><div><h2 className="font-bold text-emerald-700">Peserta LULUS (Refresher) ({mList.length})</h2><p className="text-xs text-slate-500">Terpisah otomatis &amp; siap dibuatkan SK</p></div><button onClick={() => dlXls(mList, 'Refresher_LULUS')} className="bg-emerald-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">Download Excel</button></div>
          {String('REF') === 'DST' && <div className="bg-white rounded-xl shadow p-5 flex items-center justify-between"><div><h2 className="font-bold text-amber-700">Absensi TTX ({tList.length})</h2><p className="text-xs text-slate-500">Rekap absensi Excel saja (tanpa SK)</p></div><button onClick={() => dlXls(tList, 'ABSENSI_TTX')} className="bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">Download Excel TTX</button></div>}
        </div>

        <div className="bg-white rounded-2xl shadow p-6 space-y-4">
          <h2 className="font-bold text-lg">Generator Surat Keterangan Training (.docx)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div><label>Nomor Surat</label><input value={noS} onChange={e => setNoS(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div><label>Tanggal Surat</label><input value={tglS} onChange={e => setTglS(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div><label>Lampiran</label><input value={lamp} onChange={e => setLamp(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div><label>Hari / Tanggal</label><input value={hari} onChange={e => setHari(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div><label>Waktu</label><input value={wkt} onChange={e => setWkt(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div><label>Station</label><input value={stNm} onChange={e => setStNm(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div className="md:col-span-2"><label>Media / Tempat</label><input value={med} onChange={e => setMed(e.target.value)} className="w-full border rounded-lg px-3 py-2" /></div>
            <div className="space-y-1"><label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={adaN} onChange={e => setAdaN(e.target.checked)} /> Cantumkan Narasumber</label>{adaN && <><div><input placeholder="Nama" value={nmN} onChange={e => setNmN(e.target.value)} className="w-full border rounded px-2 py-1 text-xs" /></div><div><input placeholder="Jabatan" value={jbN} onChange={e => setJbN(e.target.value)} className="w-full border rounded px-2 py-1 text-xs" /></div></>}</div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2"><p className="text-sm text-slate-600">{sel.length > 0 ? sel.length + ' peserta dipilih manual' : 'Otomatis semua ' + mList.length + ' peserta LULUS terfilter'}</p><button onClick={genSK} disabled={gen || mList.length === 0} className="bg-blue-700 hover:bg-blue-800 disabled:bg-slate-400 text-white font-semibold px-5 py-2.5 rounded-lg">{gen ? 'Membuat SK...' : 'Download SK Training (.docx)'}</button></div>
        </div>
        <div className="bg-white rounded-2xl shadow overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-slate-100"><tr><th className="p-3">Pilih</th><th className="p-3">Tanggal</th><th className="p-3">Nama</th><th className="p-3">Posisi</th><th className="p-3">Perusahaan</th><th className="p-3">Station</th><th className="p-3">Jenis</th><th className="p-3">Status</th></tr></thead><tbody>{flt.map(r => <tr key={r.id} className="border-t"><td className="p-3">{r.jenis !== 'TTX' && r.status === 'LULUS' && <input type="checkbox" checked={sel.includes(r.id)} onChange={e => setSel(e.target.checked ? [...sel, r.id] : sel.filter(x => x !== r.id))} />}</td><td className="p-3">{r.tanggalRaw}</td><td className="p-3 font-medium">{r.nama}</td><td className="p-3">{r.jabatan}</td><td className="p-3">{r.perusahaan}</td><td className="p-3">{r.station}</td><td className="p-3">{r.jenis}</td><td className="p-3">{r.status}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}
