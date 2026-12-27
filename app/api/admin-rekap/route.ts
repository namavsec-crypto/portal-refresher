import JSZip from 'jszip';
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
  const zip = await JSZip.loadAsync(fs.readFileSync(tp));
  const docFile = zip.file('word/document.xml');
  if (!docFile) throw new Error('word/document.xml tidak ditemukan');
  let xml = await docFile.async('string');
  const bodyStart = xml.indexOf('<w:body>'), bodyEnd = xml.lastIndexOf('</w:body>');
  const head = xml.slice(0, bodyStart + 8), tail = xml.slice(bodyEnd), body = xml.slice(bodyStart + 8, bodyEnd);
  const blocks: string[] = [];
  let pos = 0;
  const re = /<(w:p|w:tbl|w:sectPr)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body)) !== null) {
    if (m.index < pos) continue;
    const tag = m[1], closeTag = '</' + tag + '>';
    let depth = 1, scan = m.index + m[0].length;
    while (depth > 0 && scan < body.length) {
      const no = body.indexOf('<' + tag, scan), nc = body.indexOf(closeTag, scan);
      if (nc === -1) break;
      if (no !== -1 && no < nc) {
        const af = body[no + tag.length + 1];
        if (af === ' ' || af === '>' || af === '/') depth++;
        scan = no + tag.length + 1;
      } else { depth--; scan = nc + closeTag.length; }
    }
    blocks.push(body.slice(m.index, scan));
    pos = scan; re.lastIndex = scan;
  }
  const yrs = pl.mode === 'DST' ? 2 : 1;
  const grps: Record<string, any[]> = {};
  for (const p of (pl.peserta || [])) {
    const c = (p.perusahaan || 'PT. NAM Air').toUpperCase().trim();
    if (!grps[c]) grps[c] = [];
    grps[c].push(p);
  }
  let fTbl = false;
  const uBlks = blocks.map(b => {
    const plain = b.replace(/<[�>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (b.startsWith('<w:p')) {
      if (b.includes('<w:drawing>') || b.includes('<w:pict>')) { const cl = b.replace(/<w:drawing>[\s\S]*?<\/w:drawing>/g,'').replace(/<w:pict>[\s\S]*?<\/w:pict>/g,''); return cl.includes('<w:t') ? cl : '<w:p/>'; }
      if (plain.startsWith('Tangerang,')) return setP(b, 'Tangerang, ' + pl.tanggalSurat);
      if (plain.startsWith('No:')) return setP(b, 'No: ' + pl.nomorSurat);
      if (plain.startsWith('Lampiran:')) return setP(b, 'Lampiran: ' + pl.lampiran);
      if (plain.startsWith('Hari/Tanggal:')) return setP(b, 'Hari/Tanggal\t: ' + pl.hariTanggal);
      if (plain.startsWith('Waktu:')) return setP(b, 'Waktu\t\t: ' + pl.waktu);
      if (plain.startsWith('Media')) return setP(b, 'Media \t\t: ' + pl.media);
      if (plain.startsWith('Station:')) return setP(b, 'Station\t\t: ' + pl.station);
      if (plain.startsWith('Nomor:')) return setP(b, 'Nomor\t\t: ' + pl.nomorSurat);
      if (plain.startsWith('Tanggal:')) return setP(b, 'Tanggal\t: ' + pl.tanggalSurat);
      if (!pl.adaNarasumber && (plain.includes('NARASUMBER') || plain.includes('Nurhali') || plain.includes('Chief Avsec'))) return '<w:p/>';
      if (pl.adaNarasumber) {
        if (plain.includes('Nurhali')) return setP(b, pl.namaNarasumber || '');
        if (plain.includes('Chief Avsec')) return setP(b, pl.jabatanNarasumber || '');
      }
      return b;
    }
    if (b.startsWith('<w:tbl')) {
      if (!fTbl && plain.includes('NAMA') && plain.includes('POSISI')) {
        fTbl = true;
        const tp2 = (b.match(/<w:tblPr>[\s\S]*?<\/w:tblPr>/) || [''])[0], tg2 = (b.match(/<w:tblGrid>[\\s\S]*?<\/w:tblGrid>/) || [''])[0];
        const rWs = b.match(/<w:tr\b[\\s\S]*?<\/v:tr>/g) || [];
        const cR = rWs[0] || '', hR = rWs[1] || '', dR = rWs[2] || rWs[rWs.length - 1] || '';
        const nR: string[] = [], ces = Object.entries(grps);
        if (ces.length === 0) nR.push(bRow(cR, ['DAFTAR PESERTA']), hR);
        else {
          for (const [cn, ls] of ces) {
            const lb = pl.mode === 'REF' && !cn.startsWith('AVSEC') ? 'AVSEC ' + cn + (pl.stationCode ? ' STATION ' + pl.stationCode : '') : cn + (pl.stationCode && !cn.includes('STATION') ? ' STATION ' + pl.stationCode : '');
            nR.push(bRow(cR, [lb]), hR);
            ls.forEach((it, ix) => nR.push(bRow(dR, [String(ix + 1), it.nama || '', it.jabatan || '', masa(it.tanggalRaw, yrs)])));
          }
        }
        return '<w:tbl>' + tp2 + tg2 + nR.join('') + '</v:tbl>';
      }
      if (plain.includes('NARASUMBER')) {
        if (!pl.adaNarasumber) return '<w:p/>';
        const rWs_ = b.match(/<w:tr\b[\\s\S]*?<\/v:tr>/g) || [];
        const ur = rWs_.map(r => {
          const rp = r.replace(/<[^>]+>/g, '').trim();
          if (rp.includes('Nurhali')) return bRow(r, [pl.namaNarasumber || '']);
          if (rp.includes('Chief Avsec')) return bRow(r, [pl.jabatanNarasumber || '']);
          return r;
        });
        return b.replace(/<w:tr\b[\\s\S]*?<\/w:tr>/g, () => ur.shift() || '');
      }
    }
    return b;
  });
  zip.file('word/document.xml', head + uBlks.join('') + tail);
  return await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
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
