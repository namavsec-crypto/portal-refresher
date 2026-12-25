import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';

function getKodeBagian(unitKerjaRaw: string): { dir: string; dept: string } {
  const u = unitKerjaRaw.toUpperCase().trim();

  if (u.includes('BOD') || u.includes('DIREKSI')) return { dir: '0', dept: '00' };
  if (u.includes('QSS') || u.includes('QUALITY') || u.includes('SAFETY') || u.includes('SECURITY')) return { dir: '1', dept: '01' };
  if (u.includes('FLT') || u.includes('PILOT')) return { dir: '2', dept: '02' };
  if (u.includes('CAB') || u.includes('FLIGHT ATTENDANT') || u.includes('FA')) return { dir: '2', dept: '03' };
  if (u.includes('DSP') || u.includes('DISPATCHER') || u.includes('FOO')) return { dir: '2', dept: '04' };
  if (u.includes('OPS') || u.includes('OPERASI') || u.includes('HEAD OFFICE')) return { dir: '2', dept: '05' };
  if (u.includes('TEC') || u.includes('TEKNIK') || u.includes('TECHNICAL')) return { dir: '3', dept: '06' };
  if (u.includes('SJN') || u.includes('ANUGERAH')) return { dir: '4', dept: '07' };
  if (u.includes('GRH') || u.includes('GROUND HANDLING') || u.includes('GH')) return { dir: '5', dept: '08' };

  return { dir: '5', dept: '08' };
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const nikQuery = searchParams.get('nik')?.trim();
    const katQuery = (searchParams.get('kategori') || '').trim().toUpperCase();

    if (!nikQuery) {
      return NextResponse.json({ error: 'Nomor HP atau NIP wajib diisi.' }, { status: 400 });
    }

    const scopeReadonly = ['https://www.googleapis.com', 'auth', 'spreadsheets.readonly'].join('/');
    const auth = process.env.GOOGLE_CREDENTIALS
      ? new google.auth.GoogleAuth({
          credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
          scopes: [scopeReadonly],
        })
      : new google.auth.GoogleAuth({
          keyFile: path.join(process.cwd(), 'credentials.json'),
          scopes: [scopeReadonly],
        });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;
    const sheetName = process.env.SHEET_NAME || 'Form_Responses';

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${sheetName}!A:AI`,
    });

    const rows = response.data.values || [];
    let matchedRow: string[] | null = null;
    let lulusIndex = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const status = (row[3] || '').toUpperCase().trim();
      if (status === 'LULUS') {
        lulusIndex++;
      }
      const normHp = (v: string) => v.replace(/\D/g, '').replace(/^(62|0)/, '');
    const rowNik = (row[6] || '').trim();
    const rowHp = (row[11] || '').trim();
    const qHp = normHp(nikQuery);
    const normId = (v: string) => v.replace(/[\s-]/g, '').replace(/^0+/, '').toLowerCase();
    const qId = normId(nikQuery);
    const isNikMatch = qId.length >= 4 && rowNik !== '' && rowNik !== '-' && (normId(rowNik) === qId || normHp(rowNik) === qHp);
    const isHpMatch = qHp.length >= 8 && (normHp(rowHp) === qHp || normId(rowHp) === qId);
    const rowKatStr = (String(row[14] || '') + ' ' + String(row[13] || '')).toLowerCase();
      const rowKat = (rowKatStr.includes('refresher') || rowKatStr.includes('ref ')) ? 'REF' : 'DST';
      const isKatMatch = !katQuery || katQuery === rowKat;
      if ((isNikMatch || isHpMatch) && status === 'LULUS' && isKatMatch) {
      matchedRow = row;
      break;
    }
    }

    if (!matchedRow) {
      return NextResponse.json(
        { error: 'Data kelulusan tidak ditemukan untuk Nomor HP atau NIP tersebut.' },
        { status: 404 }
      );
    }

    const timestampRaw = matchedRow[0] || '';
    const nama = (matchedRow[5] || '').trim();
    const jabatan = (matchedRow[7] || '').trim();
    const perusahaan = (matchedRow[8] || 'PT. NAM Air').trim();
    const unitKerja = (matchedRow[9] || '').trim();

    const m=timestampRaw.trim().match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);const dateObj=m?new Date(Number(m[3]),Number(m[1])-1,Number(m[2])):(timestampRaw?new Date(timestampRaw):new Date());
    const validDate = isNaN(dateObj.getTime()) ? new Date() : dateObj;
    const formattedDate = validDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

    const kodeJenis = '02';
    const { dir, dept } = getKodeBagian(unitKerja);
    const bulan = String(validDate.getMonth() + 1);
    const tahun = String(validDate.getFullYear());
    const offset = tahun === '2026' ? 772 : 0; const nomorUrut = String(lulusIndex + offset).padStart(4, '0');

    const certNo = `${kodeJenis}.${dir}-${dept}.${bulan}/${tahun}.${nomorUrut}`;

    return NextResponse.json({
      nik: nikQuery,
      nama,
      jabatan,
      perusahaan,
      formattedDate,
      certNo,
    });
  } catch (err) {
    console.error('Error ambil data sertifikat:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data sertifikat.' },
      { status: 500 }
    );
  }
}
