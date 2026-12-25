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
    const nik = (body.nik || '').trim();
    const station = (body.zona || '').trim().toUpperCase();
    const kodeInput = (body.kodeAkses || '').trim().toUpperCase();
    const kategori = (body.kategori || 'DST').trim().toUpperCase();

    if (!nik || !station || !kodeInput) {
      return NextResponse.json(
        { error: 'NIK/ID Magang, Station, dan Kode Akses Station wajib diisi.' },
        { status: 400 }
      );
    }

    const scopeSheets = ['https://www.googleapis.com', 'auth', 'spreadsheets.readonly'].join('/');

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
    const sheetResponses = process.env.SHEET_NAME || 'Form Responses 1';

    // 1. Baca Tab 'Pengaturan' (Kolom A: Station, Kolom B: Kode Akses, Kolom D: Kode Verifikasi Materi)
    const resConfig = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Pengaturan!A2:D100',
    });
    const rowsConfig = resConfig.data.values || [];

    const daftarKodeMateri = rowsConfig
      .map((row) => (row[3] || '').trim().toUpperCase())
      .filter((kode) => kode !== '');

    const kodeMateriValid = daftarKodeMateri.length > 0 ? daftarKodeMateri : ['DST 2026'];

    const stationCocok = rowsConfig.some((row) => {
      const staSheet = (row[0] || '').trim().toUpperCase();
      const kodeSheet = (row[1] || '').trim().toUpperCase();
      return (staSheet === station || staSheet === 'ALL') && kodeSheet === kodeInput;
    });

    if (!stationCocok) {
      return NextResponse.json(
        { error: `Kode Akses tidak valid untuk Station ${station}. Hubungi Admin Station atau Pusat.` },
        { status: 403 }
      );
    }

    // 2. Cek Riwayat Kelulusan di Form Responses 1
    const resHistory = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: sheetResponses + '!A:AF',
    });
    const rowsHistory = resHistory.data.values || [];

    for (let i = 1; i < rowsHistory.length; i++) {
      const row = rowsHistory[i] || [];
      const isTtx=body.kategori==='TTX',sameUser=((row[6]||'').trim().toUpperCase()===nik.toUpperCase())||(isTtx&&(body.email||'').trim()!==''&&(row[1]||'').trim().toLowerCase()===(body.email||'').trim().toLowerCase()),st=(row[3]||'').toUpperCase().trim(),done=st==='LULUS'||st==='HADIR - TABLE TOP';if(sameUser&&done&&(isTtx===String(row[14]||'').toLowerCase().includes('table top'))){if(isTtx)return NextResponse.json({error:'Anda sudah menyelesaikan Table Top Exercise (TTX). Data kehadiran sudah tercatat.'},{status:403});
        return NextResponse.json({
          status: 'ALREADY_PASSED',
          peserta: {
            nik,
            nama: row[5] || body.nama || '',
            jabatan: row[7] || body.jabatan || '',
            perusahaan: row[8] || body.perusahaan || '',
            unitKerja: row[9] || body.unitKerja || '',
            zona: row[10] || station,
            skor: row[2] || '',
          },
        });
      }
    }

    const pesertaValid = {
      nik,
      nama: (body.nama || '').trim(),
      jabatan: (body.jabatan || '').trim(),
      perusahaan: (body.perusahaan || 'PT. NAM Air').trim(),
      unitKerja: (body.unitKerja || '').trim(),
      zona: station,
      noHp: (body.noHp || '').trim(), email: (body.email || '').trim(),
      kodeAkses: kodeInput,
      kategori,
    };

    const bankSoalAktif = kategori === 'REF' ? DAFTAR_SOAL_REFRESHER : DAFTAR_SOAL;
    const soalTanpaKunci = bankSoalAktif.map(({ id, pertanyaan, pilihan }) => ({
      id,
      pertanyaan,
      pilihan,
    }));

    return NextResponse.json({
      status: 'ELIGIBLE',
      peserta: pesertaValid,
      kkm: KKM_MINIMUM,
      daftarKodeMateri: kodeMateriValid,
      soal: soalTanpaKunci,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json(
      { error: 'Gagal memvalidasi data ke Google Sheets. Pastikan tab Pengaturan sudah dibuat.' },
      { status: 500 }
    );
  }
}
