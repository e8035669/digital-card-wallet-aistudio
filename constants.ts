import { BarcodeFormat, CardType } from './types';

interface CardTypeConfig {
  name: string;
  barcodeCount: number;
  barcodeLabels: string[];
  defaultFormat: BarcodeFormat;
  // When set, scanning only accepts these formats (reduces misreads for known card layouts).
  scanFormats?: BarcodeFormat[];
  // Expected character count of each barcode; scans and input with other lengths are rejected.
  barcodeLengths?: number[];
}

export const CARD_TYPE_CONFIG: Record<CardType, CardTypeConfig> = {
  [CardType.SevenEleven]: {
    name: '7-Eleven 商品卡',
    barcodeCount: 2,
    barcodeLabels: ['條碼 1（31-xxxxxxxxxxxx）', '條碼 2（xxxxxxxxxxxxxxxx）'],
    defaultFormat: 'CODE128',
    scanFormats: ['CODE128'],
  },
  [CardType.Library]: {
    name: '圖書館借書證',
    barcodeCount: 1,
    barcodeLabels: ['借書證號碼'],
    defaultFormat: 'CODE128',
  },
  [CardType.Generic]: {
    name: '一般卡片',
    barcodeCount: 1,
    barcodeLabels: ['條碼'],
    defaultFormat: 'CODE128',
  },
  [CardType.FamilyMartGift]: {
    name: '全家禮物卡',
    barcodeCount: 2,
    barcodeLabels: ['條碼 1', '條碼 2'],
    defaultFormat: 'CODE39',
    scanFormats: ['CODE39'],
    barcodeLengths: [16, 16],
  },
  [CardType.GenericGift]: {
    name: '一般禮物卡',
    barcodeCount: 2,
    barcodeLabels: ['條碼 1', '條碼 2'],
    defaultFormat: 'CODE128',
  },
};