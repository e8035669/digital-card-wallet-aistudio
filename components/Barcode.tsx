import React, { useEffect, useRef, useState } from 'react';
import { BarcodeFormat } from '../types';
import { LEGACY_BARCODE_FORMAT, canEncode, getBarcodeFormatLabel } from '../utils/barcodeFormat';

declare var JsBarcode: any;

interface BarcodeProps {
  value: string;
  format?: BarcodeFormat;
}

const Barcode: React.FC<BarcodeProps> = ({ value, format = LEGACY_BARCODE_FORMAT }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (svgRef.current && value) {
      const useFallback = !canEncode(value, format);
      setFallback(useFallback);
      try {
        JsBarcode(svgRef.current, value, {
          format: useFallback ? LEGACY_BARCODE_FORMAT : format,
          lineColor: "#000000",
          background: "#ffffff",
          displayValue: true,
          font: "monospace",
          fontOptions: "bold",
          fontSize: 16,
          textColor: "#000000",
          margin: 10,
        });
      } catch (e) {
        console.error("JsBarcode error:", e);
      }
    }
  }, [value, format]);

  return (
    <>
      <svg ref={svgRef} className="w-full h-auto"></svg>
      {fallback && (
        <p className="mt-1 text-xs text-yellow-400 text-center">
          此內容無法以 {getBarcodeFormatLabel(format)} 顯示，已改用 {getBarcodeFormatLabel(LEGACY_BARCODE_FORMAT)}。
        </p>
      )}
    </>
  );
};

export default Barcode;
