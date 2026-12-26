'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FaceDetector, FilesetResolver } from '@mediapipe/tasks-vision';

interface FaceMonitorProps {
  active: boolean;
  stage?: string;
  pesertaNomor?: string;
  pesertaNama?: string;
  pesertaPosisi?: string;
  onPauseChange: (paused: boolean, reason?: string) => void;
}

export default function FaceMonitor({
  active,
  stage = 'MATERI',
  pesertaNomor = '',
  pesertaNama = '',
  pesertaPosisi = '',
  onPauseChange,
}: FaceMonitorProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'dark' | 'dark' | 'missing' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const missingSinceRef = useRef<number | null>(null);
  const detectedSinceRef = useRef<number | null>(null);
  const capturedStagesRef = useRef<Set<string>>(new Set());
  const isPausedRef = useRef<boolean>(false);
  const stageRef = useRef<string>(stage);

  useEffect(() => {
    stageRef.current = stage;
    detectedSinceRef.current = null;
  }, [stage]);

  useEffect(() => {
    if (!active) {
      onPauseChange(false);
      capturedStagesRef.current.clear();
      return;
    }

    let stream: MediaStream | null = null;
    let detector: FaceDetector | null = null;
    let rafId: number | null = null;
    let cancelled = false;
    let lastVideoTime = -1;

    const triggerPause = (paused: boolean, reason?: string) => {
      if (isPausedRef.current !== paused) {
        isPausedRef.current = paused;
        onPauseChange(paused, reason);
      }
    };

    const captureAndUpload = (video: HTMLVideoElement, currentStage: string) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 320;
        canvas.height = video.videoHeight || 240;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const wNama = (pesertaNama || 'PESERTA').toUpperCase();
      const wNip = pesertaNomor || '-';
      const wPosisi = (pesertaPosisi || '-').toUpperCase();
      const wTanggal = new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: '2-digit', year: 'numeric' });
      const maxTxtW = canvas.width - 20;
      const line1 = `${wNama} (${wNip})`;
      const line2 = `SESI ${currentStage} \u2022 ${wPosisi} \u2022 ${wTanggal}`;
      const barH = Math.max(30, Math.round(canvas.height * 0.11));
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fillRect(0, canvas.height - barH, canvas.width, barH);
      const fit = (t: string, p: number, b: boolean) => {
        let x = p;
        while (x > 7) {
          ctx.font = (b ? 'bold ' : '') + x + 'px sans-serif';
          if (ctx.measureText(t).width <= maxTxtW) break;
          x--;
        }
      };
      ctx.fillStyle = '#FFFFFF';
      fit(line1, Math.max(10, Math.round(barH * 0.34)), true);
      ctx.fillText(line1, 10, canvas.height - barH + Math.round(barH * 0.44));
      ctx.fillStyle = '#E2E8F0';
      fit(line2, Math.max(8, Math.round(barH * 0.27)), false);
      ctx.fillText(line2, 10, canvas.height - Math.round(barH * 0.16));
        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        const base64 = dataUrl.split(',')[1];
        if (!base64) return;

        const safeNik = (pesertaNomor || '0000').replace(/[^a-zA-Z0-9_-]/g, '');
        const safeNama = (pesertaNama || 'Peserta').trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
        const labelStage = currentStage;
        const fileName = `Foto_${safeNik}_${safeNama}_${labelStage}.jpg`;

        fetch('/api/arsip-sertifikat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName,
            base64,
            mimeType: 'image/jpeg',
            folderName: 'Arsip Foto Peserta DST',
          }),
        }).catch(() => {});
      } catch {}
    };
    const startMonitoring = async () => {
      try {
        setStatus('loading');
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 320, height: 240 },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );

        if (cancelled) return;

        detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          minDetectionConfidence: 0.5,
        });

        if (cancelled) {
          detector.close();
          return;
        }

        setStatus('ok');
        triggerPause(false);

        const detectLoop = () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (video && detector && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            lastVideoTime = video.currentTime;
            const now = performance.now();
            const result = detector.detectForVideo(video, now);
            const vw = video.videoWidth || 320;
          const vh = video.videoHeight || 240;
          const ok = (result.detections || []).find((d) => {
            const b = d.boundingBox;
            if (!b) return false;
            const cx = (b.originX + b.width / 2) / vw;
            const cy = (b.originY + b.height / 2) / vh;
            const wr = b.width / vw;
            return cx >= 0.22 && cx <= 0.78 && cy >= 0.18 && cy <= 0.75 && wr >= 0.16;
          });
          const hasFace = Boolean(ok); const c0=document.createElement("canvas");c0.width=32;c0.height=24;const x0=c0.getContext("2d");let br0=255;if(x0){x0.drawImage(video,0,0,32,24);const d0=x0.getImageData(6,4,20,16).data;let s0=0;for(let i=0;i<d0.length;i+=4)s0+=0.299*d0[i]+0.587*d0[i+1]+0.114*d0[i+2];br0=s0/(d0.length/4);}

            if (hasFace) { const c=document.createElement("canvas");c.width=32;c.height=24;const x=c.getContext("2d");let br=255;if(x){x.drawImage(video,0,0,32,24);const d=x.getImageData(6,4,20,16).data;let s=0;for(let i=0;i<d.length;i+=4)s+=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];br=s/(d.length/4);}if(br<65){detectedSinceRef.current=null;setStatus("dark");if(missingSinceRef.current===null)missingSinceRef.current=Date.now();else if(Date.now()-missingSinceRef.current>=2500)triggerPause(true,"Pencahayaan terlalu gelap. Silakan pindah ke tempat yang lebih terang.");}else{
              missingSinceRef.current = null;
              setStatus('ok');
              triggerPause(false);
              const currStage = stageRef.current;
              if (!capturedStagesRef.current.has(currStage)) {
                if (detectedSinceRef.current === null) {
                  detectedSinceRef.current = Date.now();
                } else if (Date.now() - detectedSinceRef.current >= 2000) {
                  capturedStagesRef.current.add(currStage);
                  captureAndUpload(video, currStage);}}}
            } else {
              detectedSinceRef.current = null;
              if (missingSinceRef.current === null) {
                missingSinceRef.current = Date.now();
              } else if (Date.now() - missingSinceRef.current >= 2500) {
                setStatus(br0  ? 'dark' : 'missing');
                triggerPause(true, br0  ? 'Pencahayaan kurang / terlalu gelap. Silakan nyalakan lampu atau pindah ke tempat yang lebih terang.' : 'Wajah Anda tidak terdeteksi di kamera selama lebih dari 2,5 detik.');
              }
            }
          }
          rafId = requestAnimationFrame(detectLoop);
        };

        rafId = requestAnimationFrame(detectLoop);
      } catch (err) {
        console.error('Kamera/FaceDetector error:', err);
        setStatus('error');
        const msg = 'Akses kamera wajib diizinkan selama membaca materi & mengerjakan kuis.';
        setErrorMsg(msg);
        triggerPause(true, msg);
      }
    };

    startMonitoring();

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (detector) detector.close();
      if (stream) stream.getTracks().forEach((t) => t.stop());
      isPausedRef.current = false;
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-44 rounded-xl overflow-hidden shadow-2xl border-2 bg-slate-900 transition-colors duration-200 border-slate-700">
      <div className="relative aspect-[4/3] bg-black">
        <video
          ref={videoRef}
          playsInline
          muted
          className="w-full h-full object-cover -scale-x-100"
        />
        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-[11px] text-white text-center px-2">
            Menyiapkan Kamera...
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-950/90 text-[10px] text-red-200 text-center px-2">
            {errorMsg}
          </div>
        )}
      </div>
      <div
        className={`px-2.5 py-1.5 text-[11px] font-semibold flex items-center gap-1.5 ${
          status === 'ok'
            ? 'bg-emerald-950 text-emerald-300'
            : status === 'loading'
            ? 'bg-slate-800 text-slate-300'
            : 'bg-red-600 text-white animate-pulse'
        }`}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            status === 'ok' ? 'bg-emerald-400' : status === 'loading' ? 'bg-amber-400' : 'bg-white'
          }`}
        />
        <span className="truncate">
          {status === 'ok'
            ? 'Wajah Terdeteksi'
            : status === 'loading'
            ? 'Memuat AI Kamera...'
            : status === 'missing'
            ? (status as string) === 'dark' ? 'Cahaya Gelap!' : 'Wajah Hilang!'
            : 'Kamera Nonaktif'}
        </span>
      </div>
    </div>
  );
}
