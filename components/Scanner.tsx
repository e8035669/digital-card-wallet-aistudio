import React, { useEffect, useRef, useState } from 'react';
import { BarcodeFormat } from '../types';
import { fromScanResult, toScannerFormats } from '../utils/barcodeFormat';

declare var Html5Qrcode: any;

// Code 39 and similar symbologies have no mandatory checksum, so a single frame can decode to
// truncated or wrong text. Only accept a value once it has been read this many times.
const REQUIRED_MATCHES = 3;

interface ScannerProps {
  onScanSuccess: (decodedText: string, format: BarcodeFormat | null) => void;
  onClose: () => void;
  // Restrict decoding to these formats; all formats when omitted.
  formats?: BarcodeFormat[];
  // Reject reads that cannot be correct (e.g. wrong length) before they count towards a match.
  isValid?: (decodedText: string) => boolean;
}

const Scanner: React.FC<ScannerProps> = ({ onScanSuccess, onClose, formats, isValid }) => {
  const scannerRef = useRef<any>(null);
  const [progress, setProgress] = useState(0);
  const [rejected, setRejected] = useState(0);

  useEffect(() => {
    const config: Record<string, unknown> = { verbose: false };
    if (formats && formats.length > 0) {
      config.formatsToSupport = toScannerFormats(formats);
    }
    const html5QrCode = new Html5Qrcode("qr-code-reader", config);
    scannerRef.current = html5QrCode;
    let cancelled = false;
    let startPromise: Promise<unknown> | null = null;
    const counts = new Map<string, number>();

    const stopScanner = async () => {
      // Wait for start() to settle so StrictMode's mount/unmount/mount doesn't race.
      try { await startPromise; } catch { /* start failure already logged */ }
      if (html5QrCode.isScanning) {
        try {
          await html5QrCode.stop();
        } catch (err) {
          console.error("Error stopping scanner", err);
        }
      }
    };

    startPromise = html5QrCode
      .start(
        { facingMode: "environment" },
        {
          fps: 10,
          // Size the scan box relative to the actual video so the frame stays inside the preview.
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const width = Math.floor(viewfinderWidth * 0.8);
            const height = Math.floor(Math.min(viewfinderHeight * 0.6, width * 0.6));
            return { width, height };
          },
        },
        (decodedText: string, decodedResult: unknown) => {
          if (cancelled) return;
          if (isValid && !isValid(decodedText)) {
            setRejected(n => n + 1);
            return;
          }
          // Count each distinct value so occasional misreads in between don't reset a good one.
          const count = (counts.get(decodedText) ?? 0) + 1;
          counts.set(decodedText, count);
          setProgress(Math.max(...counts.values()));
          if (count < REQUIRED_MATCHES) return;
          cancelled = true;
          onScanSuccess(decodedText, fromScanResult(decodedResult));
          stopScanner();
        },
        () => {}
      )
      .catch((err: unknown) => {
        console.error("Unable to start scanner", err);
      });

    return () => {
      cancelled = true;
      stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50 p-4">
      <div id="qr-code-reader" className="w-full max-w-md rounded-lg"></div>
      <p className="mt-4 text-gray-300">
        {progress > 0 ? `辨識中，請保持穩定…（${progress}/${REQUIRED_MATCHES}）` : '請將相機對準條碼'}
      </p>
      {rejected > 0 && (
        <p className="mt-1 text-xs text-yellow-400">已略過 {rejected} 次長度不符的讀取結果</p>
      )}
      <button
        onClick={onClose}
        className="mt-6 px-6 py-3 bg-red-600 text-white font-bold rounded-lg shadow-lg hover:bg-red-700 transition-colors"
      >
        取消掃描
      </button>
    </div>
  );
};

export default Scanner;
