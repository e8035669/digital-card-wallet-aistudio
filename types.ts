export enum CardType {
  SevenEleven = 'SEVEN_ELEVEN',
  Library = 'LIBRARY',
  Generic = 'GENERIC',
  FamilyMartGift = 'FAMILY_MART_GIFT',
  GenericGift = 'GENERIC_GIFT',
}

// JsBarcode format names.
export type BarcodeFormat = 'CODE128' | 'CODE39' | 'CODE93' | 'EAN13' | 'EAN8' | 'UPC' | 'ITF' | 'codabar';

export interface Card {
  id: string;
  name: string;
  type: CardType;
  barcode1: string;
  barcode2: string | null; // For cards that might only have one barcode
  // Absent on cards saved before formats were recorded; those are rendered as CODE128.
  barcode1Format?: BarcodeFormat;
  barcode2Format?: BarcodeFormat;
  createdAt: string;
}
