// helper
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


import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';
import { DAFTAR_SOAL, KKM_MINIMUM } from '@/data/soal-cbt';
import { DAFTAR_SOAL_REFRESHER } from '@/data/soal-refresher';

export async function POST(req: NextRequest) {
  const isUnlocked = req.nextUrl.searchParams.get('unlock') === 'namair';
  const closeTimeEnv = process.env.NEXT_PUBLIC_PORTAL_CLOSE_TIME;
  if (!isUnlocked && closeTimeEnv && new Date() > new Date(closeTimeEnv)) {
    return NextResponse.json({ success: false, message: "Akses pendaftaran dan evaluasi telah ditutup sesuai jadwal." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { peserta, jawaban } = body;

    if (!peserta?.nik || (!jawaban && !body.isTableTop)) {
      return NextResponse.json({ error: 'Data pengiriman kuis tidak lengkap.' }, { status: 400 });
    }

    let jumlahBenar = 0;
    const detailJawabanKolom: string[] = [];

    if (!body.isTableTop && jawaban) {
    (peserta.kategori === 'REF' ? DAFTAR_SOAL_REFRESHER : DAFTAR_SOAL).forEach((soal) => {
      const jwbUser = jawaban[soal.id];
      if (jwbUser === soal.kunci) {
        jumlahBenar++;
      }
      detailJawabanKolom.push(
        jwbUser ? `${jwbUser}. ${soal.pilihan[jwbUser as 'A' | 'B' | 'C' | 'D']}` : '-'
      );
    });

    const isTTX = Boolean(body.isTableTop); }
  const isTTX = Boolean(body.isTableTop);
  const totalSoal = (peserta.kategori === 'REF' ? DAFTAR_SOAL_REFRESHER : DAFTAR_SOAL).length;
    const nilaiAkhir = isTTX ? "HADIR (TTX)" : Math.round((jumlahBenar / totalSoal) * 100);
    const lulus = isTTX ? true : Number(nilaiAkhir) >= KKM_MINIMUM;
    const statusTeks = isTTX ? 'HADIR - TABLE TOP' : (lulus ? 'LULUS' : 'REMIDIAL');

    if (lulus) {
      const scopeSheets = ['https://www.googleapis.com', 'auth', 'spreadsheets'].join('/');
      const auth = process.env.GOOGLE_CREDENTIALS
        ? new google.auth.GoogleAuth({
            credentials: JSON.parse(process.env.GOOGLE_CREDENTIALS),
            scopes: [scopeSheets],
          })
        : new google.auth.GoogleAuth({
            keyFile: path.join(process.cwd(), 'credentials.json'),
            scopes: [scopeSheets],
          });

      const sheets = google.sheets({ version: 'v4', auth });
      const spreadsheetId = process.env.GOOGLE_SHEET_ID;
      const sheetName = process.env.SHEET_NAME || 'Form_Responses';

      const now = new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
      
      let noSertifikat = '-';
    if (statusTeks === 'LULUS' && !isTTX) {
      const ex = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${sheetName}!A:E` });
      const rows = ex.data.values || [];
      let cnt = 0;
      for (let i = 1; i < rows.length; i++) if ((rows[i][3] || '').toUpperCase().trim() === 'LULUS') cnt++;
      cnt++;
      const jkt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
      const { dir, dept } = getKodeBagian(peserta.unitKerja || '');
      const bln = String(jkt.getMonth() + 1);
      const thn = String(jkt.getFullYear());
      const off = thn === '2026' ? 772 : 0;
      noSertifikat = `02.${dir}-${dept}.${bln}/${thn}.${String(cnt + off).padStart(4, '0')}`;
    }
    const rowValues = new Array(34).fill('-');
    rowValues[0] = now; rowValues[1] = peserta.email || '-'; rowValues[2] = `${nilaiAkhir} / 100`; rowValues[3] = statusTeks; rowValues[4] = noSertifikat;
    rowValues[5] = peserta.nama || '-'; rowValues[6] = String(peserta.nik || '-').trim(); rowValues[7] = peserta.jabatan || '-'; rowValues[8] = peserta.perusahaan || '-';
    rowValues[9] = peserta.unitKerja || '-'; rowValues[10] = peserta.station || '-'; rowValues[11] = peserta.noHp || peserta.nomorHp || '-'; rowValues[12] = peserta.kodeAkses || '-';
    rowValues[13] = peserta.kodeSlide || 'DST 2026'; rowValues[14] = isTTX ? 'Table Top Exercise' : (peserta.jenisPelatihan || peserta.zona || 'Duty Security Training');
    for (let i = 0; i < Math.min(detailJawabanKolom.length, 19); i++) rowValues[15 + i] = detailJawabanKolom[i];

    await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: `${sheetName}!A1:AH1`,
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: {
          values: [rowValues],
        },
      });
    }

    return NextResponse.json({
      lulus,
      nilai: nilaiAkhir,
      benar: jumlahBenar,
      total: totalSoal,
      kkm: KKM_MINIMUM,
      status: statusTeks,
    });
  } catch (err) {
    console.error('Submit quiz error:', err);
    return NextResponse.json({ error: 'Gagal menyimpan hasil evaluasi.' }, { status: 500 });
  }
}
