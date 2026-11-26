import { BarcodeFormat, Card, CardType } from '../types';
import { CARD_TYPE_CONFIG } from '../constants';

declare var JsBarcode: any;
declare var Html5QrcodeSupportedFormats: Record<string, number>;

export const LEGACY_BARCODE_FORMAT: BarcodeFormat = 'CODE128';

export const BARCODE_FORMAT_OPTIONS: { value: BarcodeFormat; label: string }[] = [
  { value: 'CODE128', label: 'Code 128' },
  { value: 'CODE39', label: 'Code 39' },
  { value: 'CODE93', label: 'Code 93' },
  { value: 'EAN13', label: 'EAN-13' },
  { value: 'EAN8', label: 'EAN-8' },
  { value: 'UPC', label: 'UPC-A' },
  { value: 'ITF', label: 'ITF' },
  { value: 'codabar', label: 'Codabar' },
];

const FORMAT_VALUES = new Set<string>(BARCODE_FORMAT_OPTIONS.map(o => o.value));

export const isBarcodeFormat = (value: unknown): value is BarcodeFormat =>
  typeof value === 'string' && FORMAT_VALUES.has(value);

export const getBarcodeFormatLabel = (format: BarcodeFormat): string =>
  BARCODE_FORMAT_OPTIONS.find(o => o.value === format)?.label ?? format;

// html5-qrcode formatName -> JsBarcode format; unsupported formats (e.g. QR_CODE) map to null.
const SCANNED_FORMAT_MAP: Record<string, BarcodeFormat> = {
  CODE_128: 'CODE128',
  CODE_39: 'CODE39',
  CODE_93: 'CODE93',
  EAN_13: 'EAN13',
  EAN_8: 'EAN8',
  UPC_A: 'UPC',
  ITF: 'ITF',
  CODABAR: 'codabar',
};

export const toScannerFormats = (formats: BarcodeFormat[]): number[] =>
  Object.entries(SCANNED_FORMAT_MAP)
    .filter(([, format]) => formats.includes(format))
    .map(([name]) => Html5QrcodeSupportedFormats[name]);

// Returns null when the value matches the card type's expected barcode length.
export const getBarcodeLengthError = (type: CardType, index: 0 | 1, value: string): string | null => {
  const expected = CARD_TYPE_CONFIG[type].barcodeLengths?.[index];
  if (expected === undefined || value.length === expected) return null;
  return `「${CARD_TYPE_CONFIG[type].barcodeLabels[index]}」應為 ${expected} 個字元，目前為 ${value.length} 個。`;
};

export const fromScanResult = (decodedResult: any): BarcodeFormat | null => {
  const name = decodedResult?.result?.format?.formatName;
  return (typeof name === 'string' && SCANNED_FORMAT_MAP[name]) || null;
};

export const getCardBarcodeFormat = (card: Card, index: 1 | 2): BarcodeFormat =>
  (index === 1 ? card.barcode1Format : card.barcode2Format) ?? LEGACY_BARCODE_FORMAT;

export const canEncode = (value: string, format: BarcodeFormat): boolean => {
  if (!value) return false;
  // JsBarcode silently upper-cases CODE39 input, which would encode different content.
  if (format === 'CODE39' && value !== value.toUpperCase()) return false;
  let ok = false;
  try {
    JsBarcode(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), value, {
      format,
      valid: (v: boolean) => { ok = v; },
    });
  } catch {
    return false;
  }
  return ok;
};
