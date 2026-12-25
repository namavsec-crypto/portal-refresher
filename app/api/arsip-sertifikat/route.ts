import { NextRequest, NextResponse } from 'next/server';

const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzHA4r7ire4Tfrf3M_lFBMKDLvC8gwekw-tJvduFXZ-pAlGGqAFVRQD1tZiM07kW34wog/exec';

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let fileName = '';
    let base64 = '';
    let mimeType = 'application/pdf';
    let folderName = 'Arsip Sertifikat DST NAM Air';

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file') as File | null;
      fileName = (form.get('filename') as string) || file?.name || 'Sertifikat_DST.pdf';
      if (!file) {
        return NextResponse.json({ error: 'File wajib diisi' }, { status: 400 });
      }
      const buf = Buffer.from(await file.arrayBuffer());
      base64 = buf.toString('base64');
      mimeType = file.type || 'application/pdf';
    } else {
      const body = await req.json();
      fileName = body.fileName || body.filename || 'Arsip_DST.pdf';
      base64 = body.base64 || '';
      mimeType = body.mimeType || 'application/pdf';
      folderName = body.folderName || (mimeType.startsWith('image/') ? 'Arsip Foto Peserta DST' : 'Arsip Sertifikat DST NAM Air');
    }

    if (!fileName || !base64) {
      return NextResponse.json({ error: 'fileName dan base64 wajib diisi' }, { status: 400 });
    }

    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, base64, mimeType, folderName }),
    });

    const text = await res.text();
    return NextResponse.json({ success: true, result: text });
  } catch (err) {
    console.error('Arsip error:', err);
    return NextResponse.json({ error: 'Gagal mengirim arsip ke Google Drive' }, { status: 500 });
  }
}
