import PizZip from 'pizzip';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';
import fs from 'fs';


function capWords(s: string): string { const keep = new Set(['PT','PT.','CV','CV.','GH','AVSEC','AIC','GSE','TRC','FOO','SPV','NAM','FWM','FMW','DO','SDM','QSS']); return String(s||'').trim().replace(/\./g,'. ').replace(/\s+/g,' ').split(' ').map(w=>{const u=w.toUpperCase();if(keep.has(u))return u;return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase();}).join(' ').replace(/PT\.\s+/g,'PT. ').trim(); }
const PASS = process.env.ADMIN_PASSWORD || 'namavsec2026';
function esc(s: string) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function pDate(r: string): Date { const s = (r || '').trim(); const m = s.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/); if (m) return new Date(+m[3], +m[1] - 1, +m[2]); const d = s ? new Date(s) : new Date(); return isNaN(d.getTime()) ? new Date() : d; }
function fDate(d: Date): string { const b = ['Jan', 'Peb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nop', 'Des']; return String(d.getDate()).padStart(2, '0') + ' ' + b[d.getMonth()] + ' ' + d.getFullYear(); }
function masa(r: string, y: number): string { const s = pDate(r), e = new Date(s.getFullYear() + y, s.getMonth(), s.getDate()); return fDate(s) + ' - ' + fDate(e); }

function setP(p: string, t: string): string { const a = (p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || [''])[0], b = (p.match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [''])[0]; return '<w:p>' + a + '<w:r>' + b + '<w:t xml:space="preserve">' + esc(t) + '</w:t></w:r></w:p>'; }
function setC(c: string, t: string): string { const a = (c.match(/<w:tcPr>[\s\S]*?<\/w:tcPr>/) || [''])[0], m = c.match(/<w:p\\b[\s\S]*?<\/w:p>/), b = m ? m[0] : '<w:p><w:r><w:t></w;t></w<�></v:p>'; return '<w:tc>' + a + setP(b, t) + '</v:tc>'; }
function bRow(r: string, v: string[]): string { const a = (r.match(/<w:trPr>[\s\S]*?<\/v:trPr>/) || [''])[0], cs = r.match(/<w:tc\\b[\s\S]*?<\/w:tc>/g) || []; if (cs.length === 1) return '<w:tr>' + a + setC(cs[0], v[0] || '') + '</w:tr>'; return '<w:tr>' + a + cs.map((c, i) => setC(c, v[i] ?? '')).join('') + '</v:tr>'; }




async function genDoc(tp: string, pl: any): Promise<Buffer> {
  const zip = new PizZip(fs.readFileSync(tp));
  const xmlStr = zip.file('word/document.xml')!.asText();
  const doc = new DOMParser().parseFromString(xmlStr, 'text/xml');

  function setParaTextDom(p: any, txt: string) {
    const ts = p.getElementsByTagName('w:t');
    if (ts.length > 0) {
      ts[0].textContent = txt;
      ts[0].setAttribute('xml:space', 'preserve');
      for (let i = 1; i < ts.length; i++) ts[i].textContent = '';
    }
  }

  const paras = Array.from(doc.getElementsByTagName('W:p')).length > 0 ? Array.from(doc.getElementsByTagName('W:p')) : Array.from(doc.getElementsByTagName('w:p'));
  let inSigBlock = false;
  for (const p of paras) { const txt = (p.textContent ? p.textContent : '').replace(/\\s+/g, ' ').trim(); const ts = Array.from(p.getElementsByTagName('w:t')); function replVal(oldSub: string, newVal: string) { let full = ts.map(function(t: any) { return t.textContent ? t.textContent : ''; }).join(''); if (full.includes(oldSub)) { full = full.replace(oldSub, newVal); if (ts.length) { ts[0].textContent = full; ts[0].setAttribute('xml:space', 'preserve'); ts.slice(1).forEach(function(el: any) { el.textContent = ''; }); } return true; } return false; } if (txt.startsWith('Tangerang,')) { replVal('Nopember 2026', pl.tanggalSurat); } else if (txt.startsWith('No')) { replVal('023/QSS/SK-Training/XI-2026', pl.nomorSurat); replVal('024/QSS/SK-Training/XI-2026', pl.nomorSurat); } else if (txt.startsWith('Lampiran:')) { replVal('2(dua) lembar', pl.lampiran); replVal('1 (satu) lembar', pl.lampiran); } else if (txt.startsWith('Hari/Tanggal:')) { replVal('Selasa, 08 September 2026', pl.hariTanggal); } else if (txt.startsWith('Waktu:')) { replVal('09.00 s/d 12.00 LT', pl.waktu); } else if (txt.startsWith('Media')) { replVal('Zoom Meeting', pl.media); } else if (txt.startsWith('Station:')) { replVal('Bandar Udara Lede Kalumbang - TMC', pl.station); replVal('Bandar Udara A Yani - SRG', pl.station); } else if (txt.startsWith('Nomor:')) { replVal('023/QSS/SK-Training/XI-2026', pl.nomorSurat); replVal('024/QSS/SK-Training/XI-2026', pl.nomorSurat); } else if (txt.startsWith('Tanggal:')) { replVal('Nopember 2026', pl.tanggalSurat); } if (txt.includes('Hormat kami')) inSigBlock = true;
    if (txt.includes('Lampiran Surat')) inSigBlock = false;
    if (inSigBlock) {
      const draws = Array.from(p.getElementsByTagName('w:drawing'));
      draws.forEach((dr: any) => dr.parentNode?.removeChild(dr));
      const picts = Array.from(p.getElementsByTagName('w:pict'));
      picts.forEach((pc: any) => pc.parentNode?.removeChild(pc));
    }
    if (!pl.adaNarasumber && (txt.includes('NARASUMBER') || txt.includes('Nurhali') || txt.includes('Chief Avsec'))) {
      setParaTextDom(p, '');
    } else if (pl.adaNarasumber) {
      if (txt.includes('Nurhali')) setParaTextDom(p, pl.namaNarasumber || '');
      if (txt.includes('Chief Avsec')) setParaTextDom(p, pl.jabatanNarasumber || '');
    }
  }

  const yrs = pl.mode === 'DST' ? 2 : 1;
  function normCompany(raw: string): string {
  const u = String(raw || 'PT. NAM Air').toUpperCase().replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
  if (['CELEBI','CAI'].some(function(k){return u.includes(k)})) return 'PT. CELEBI AVIATION INDONESIA';
  if (u.includes('KOKAPORA')) return 'PT. KOKAPORA AVIA';
  if (u.includes('GAPURA')) return 'PT. GAPURA ANGKASA';
  if (u.includes('JASA ANGKASA') || u === 'JAS' || u.startsWith('PT JAS')) return 'PT. JASA ANGKASA SEMESTA';
  if (u.startsWith('PT NA') ? true : u.includes('NAM AIR') || u === 'NAM' || u.includes('NAMAIR')) return 'PT. NAM AIR';
  if (u.includes('SRIWIJAYA')) return 'PT. SRIWIJAYA AIR';
  return u;
}
function normJob(raw: string): string {
  const s = String(raw || '').trim();
  if (/^pasai$/i.test(s)) return 'Pasasi';
  if (/^avsec$/i.test(s)) return 'AVSEC';
  return s;
}
function jobRank(raw: string): number {
  const u = String(raw || '').toUpperCase();
  if (u.includes('MANAGER') || u.includes('DISTRIK') || u.includes('SPV') || u.includes('SUPERVISOR')) return 1;
  if (u.includes('KOORDINATOR') || u.includes('LEADER') || u.includes('CHIEF')) return 2;
  if (u.includes('ADMIN') || u.includes('OFFICER') || u.includes('STAFF')) return 3;
  if (u.includes('PASASI') || u.includes('PASAI') || u.includes('CHECK') || u.includes('TICKETING')) return 4;
  if (u.includes('LOADING MASTER') || u.includes('FOO') || u.includes('LOAD CONTROL') || u.includes('AIC')) return 5;
  if (u.includes('RAMP') || u.includes('LOADER') || u.includes('PORTER') || u.includes('GSE') || u.includes('MARSHAL') || u.includes('TRC') || u.includes('RED CAP')) return 6;
  if (u.includes('AVSEC') || u.includes('AVIATION SECURITY')) return 7;
  return 8;
}

  const grps: Record<string, any[]> = {};
  for (const p of (pl.peserta || [])) {
    const c = normCompany(p.perusahaan); const _x = (p.perusahaan || 'PT. NAM Air').toUpperCase().trim();
    if (!grps[c]) grps[c] = [];
    grps[c].push(p);
  }

  const tbls = Array.from(doc.getElementsByTagName('w:tbl'));
  for (const tbl of tbls) {
    const tBlTxt = tbl.textContent || '';
    if (tBlTxt.includes('NAMA') && tBlTxt.includes('POSISI')) {
      const rows = Array.from(tbl.getElementsByTagName('w:tr'));
      if (rows.length >= 3) {
        const compTpl = rows[0].cloneNode(true);
        const headTpl = rows[1].cloneNode(true);
        const dataTpl = rows[2].cloneNode(true);
        for (const r of rows) tbl.removeChild(r);

        function fillRowDom(row: any, vals: string[]) {
          const cells = Array.from(row.getElementsByTagName('w:tc'));
          cells.forEach((c: any, idx: number) => {
            const ps = Array.from(c.getElementsByTagName('w:p'));
            if (ps.length > 0) {
              setParaTextDom(ps[0], vals[idx] ?? '');
              for (let k = 1; k < ps.length; k++) setParaTextDom(ps[k], '');
            }
          });
          return row;
        }

        const ces = Object.entries(grps);
        if (ces.length === 0) {
          tbl.appendChild(fillRowDom(compTpl.cloneNode(true), ['DAFTAR PESERTA']));
          tbl.appendChild(headTpl.cloneNode(true));
        } else {
          for (const [cn, ls] of ces) {
            const lb = pl.mode === 'REF' && !cn.startsWith('AVSEC') ? 'AVSEC ' + cn + (pl.stationCode ? ' STATION ' + pl.stationCode : '') : cn + (pl.stationCode && !cn.includes('STATION') ? ' STATION ' + pl.stationCode : '');
            tbl.appendChild(fillRowDom(compTpl.cloneNode(true), [lb]));
            tbl.appendChild(headTpl.cloneNode(true));
            [...ls].sort((a,b)=>{const ra=jobRank(a.jabatan),rb=jobRank(b.jabatan);if(ra!==rb)return ra-rb;const ja=normJob(a.jabatan),jb=normJob(b.jabatan);if(ja!==jb)return ja.localeCompare(jb);return String(a.nama).localeCompare(String(b.nama));}).forEach((it, ix) => {
              tbl.appendChild(fillRowDom(dataTpl.cloneNode(true), [String(ix + 1), it.nama || '', normJob(it.jabatan) || '', masa(it.tanggalRaw, yrs)]));
            });
          }
        }
      }
      break;
    }
  }

  const newXml = new XMLSerializer().serializeToString(doc);
  zip.file('word/document.xml', newXml);
  return zip.generate({ type: 'nodebuffer', compression: 'DEFLATE' });
}
export async function GET(req: NextRequest) {
  if ((req.headers.get('x-admin-pass') || '') !== PASS) return NextResponse.json({ error: 'Password admin salah.' }, { status: 401 });
  try {
    const sc = ['https://www.googleapis.com', 'auth', 'spreadsheets.readonly'].join('/');
    const auth = process.env.GOOGLE_CREDENTIALS ? new google.auth.GoogleAuth({ credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS), scopes: [sc] }) : new google.auth.GoogleAuth({ keyFile: path.join(process.cwd(), 'credentials.json'), scopes: [sc] });
    const sh = google.sheets({ version: 'v4', auth });
    const res = await sh.spreadsheets.values.get({ spreadsheetId: process.env.GOOGLE_SHEET_ID, range: (process.env.SHEET_NAME || 'Form_Responses') + '!A:AI' });
    const rows = res.data.values || [];
    const records = rows.slice(1).map((r, idx) => {
      const ts = (r[0] || '').trim(), d = pDate(ts), st = (r[3] || '').trim().toUpperCase();
      const kr = (String(r[14] || '') + ' ' + String(r[13] || '') + ' ' + st).toUpperCase();
      const jn = (st.includes('TABLE TOP') || kr.includes('TTX')) ? 'TTX' : ((kr.includes('REFRESHER') || kr.includes('REF')) ? 'REF' : 'REF');
      const rawHp = (r[11] || '').trim(); const fixHp = rawHp.startsWith('8') ? '0' + rawHp : rawHp; return { id: idx + 1, tanggalRaw: ts, tanggalIso: ts ? d.toISOString().slice(0, 10) : '', kodeAkses: (r[1] || '').trim(), nilai: (r[2] || '').trim(), status: st, nik: (r[6] || '').trim(), nama: capWords(r[5] || ''), noHp: (r[0] ? (r[0] ? (r[11] || '') : '') : '').trim(), jabatan: capWords(r[7] || ''), perusahaan: capWords(r[8] || 'PT. NAM Air'), unitKerja: (r[9] || '').trim(), station: (r[10] || r[9] || '').trim().toUpperCase(), jenis: jn, noSertifikat: (r[0] ? (r[0] ? (r[4] || r[12] || '') : '') : '').trim() };
    }).filter((x) => x.nama);
    return NextResponse.json({ records });
  } catch (e: any) { return NextResponse.json({ error: e?.message || 'Gagal memuat data' }, { status: 500 }); }
}
export async function POST(req: NextRequest) {
  if ((req.headers.get('x-admin-pass') || '') !== PASS) return NextResponse.json({ error: 'Password admin salah.' }, { status: 401 });
  try {
    const body = await req.json(), tp = path.join(process.cwd(), 'template-sk-refresher.docx');
    if (!fs.existsSync(tp)) return NextResponse.json({ error: 'Template template-sk-refresher.docx tidak ditemukan.' }, { status: 404 });
    const db = await genDoc(tp, { ...body, mode: 'REF' });
    return new NextResponse(new Uint8Array(db), { status: 200, headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': 'attachment; filename="SK_Training_' + (body.stationCode || 'REF') + '.docx"' } });
  } catch (e: any) { return NextResponse.json({ error: e?.message || 'Gagal generate SK' }, { status: 500 }); }
}
