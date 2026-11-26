import React from 'react';
import { BarcodeFormat } from '../types';
import { BARCODE_FORMAT_OPTIONS } from '../utils/barcodeFormat';

interface BarcodeFormatSelectProps {
  id: string;
  value: BarcodeFormat;
  onChange: (format: BarcodeFormat) => void;
}

const BarcodeFormatSelect: React.FC<BarcodeFormatSelectProps> = ({ id, value, onChange }) => (
  <div className="mt-2 flex items-center space-x-2 text-xs text-gray-400">
    <label htmlFor={id}>條碼格式</label>
    <select
      id={id}
      value={value}
      onChange={e => onChange(e.target.value as BarcodeFormat)}
      className="rounded-md bg-gray-700 text-gray-200 text-xs px-2 py-1"
    >
      {BARCODE_FORMAT_OPTIONS.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

export default BarcodeFormatSelect;
