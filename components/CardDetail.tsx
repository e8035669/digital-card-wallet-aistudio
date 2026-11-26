
import React from 'react';
import { BarcodeFormat, Card } from '../types';
import { CARD_TYPE_CONFIG } from '../constants';
import { getCardBarcodeFormat } from '../utils/barcodeFormat';
import Barcode from './Barcode';
import BarcodeFormatSelect from './BarcodeFormatSelect';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import TrashIcon from './icons/TrashIcon';

interface CardDetailProps {
  card: Card;
  onBack: () => void;
  onDelete: (id: string) => void;
  onUpdate: (card: Card) => void;
}

const CardDetail: React.FC<CardDetailProps> = ({ card, onBack, onDelete, onUpdate }) => {
  const handleDelete = () => {
    if (window.confirm(`確定要刪除「${card.name}」嗎？此操作無法復原。`)) {
      onDelete(card.id);
    }
  };

  const cardConfig = CARD_TYPE_CONFIG[card.type];
  const format1 = getCardBarcodeFormat(card, 1);
  const format2 = getCardBarcodeFormat(card, 2);

  const handleFormatChange = (index: 1 | 2, format: BarcodeFormat) => {
    onUpdate(index === 1 ? { ...card, barcode1Format: format } : { ...card, barcode2Format: format });
  };

  return (
    <div className="p-4 md:p-6 min-h-screen">
       <header className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="flex items-center space-x-2 text-indigo-400 hover:text-indigo-300">
          <ChevronLeftIcon className="h-6 w-6" />
          <span className="font-bold">返回</span>
        </button>
        <button onClick={handleDelete} className="text-red-500 hover:text-red-400">
          <TrashIcon className="h-6 w-6" />
        </button>
      </header>

      <div className="bg-gray-800 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
        <h2 className="text-2xl font-bold text-center mb-2 text-white">{card.name}</h2>
        <p className="text-sm text-gray-400 text-center mb-6">{cardConfig.name}</p>

        <div className="space-y-8">
          <div>
            <p className="text-gray-300 text-sm font-semibold mb-2 ml-2">{cardConfig.barcodeLabels[0]}</p>
            <div className="bg-gray-900 rounded-lg p-2">
              <Barcode value={card.barcode1} format={format1} />
            </div>
            <BarcodeFormatSelect id="detail-barcode1-format" value={format1} onChange={f => handleFormatChange(1, f)} />
          </div>

          {card.barcode2 && cardConfig.barcodeCount > 1 && (
            <div>
              <p className="text-gray-300 text-sm font-semibold mb-2 ml-2">{cardConfig.barcodeLabels[1]}</p>
              <div className="bg-gray-900 rounded-lg p-2">
                <Barcode value={card.barcode2} format={format2} />
              </div>
              <BarcodeFormatSelect id="detail-barcode2-format" value={format2} onChange={f => handleFormatChange(2, f)} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CardDetail;
