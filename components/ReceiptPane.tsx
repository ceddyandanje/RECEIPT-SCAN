
import React from 'react';
import { ReceiptItem } from '../types';

interface ReceiptPaneProps {
  items: ReceiptItem[];
  tax: number;
  tip: number;
  isLoading: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const ReceiptPane: React.FC<ReceiptPaneProps> = ({ items, tax, tip, isLoading, onUpload }) => {
  const subtotal = items.reduce((acc, item) => acc + item.price, 0);

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <i className="fas fa-file-invoice-dollar text-indigo-600"></i>
          Receipt Details
        </h2>
        <label className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
          <i className="fas fa-camera"></i>
          Scan Receipt
          <input type="file" accept="image/*" className="hidden" onChange={onUpload} disabled={isLoading} />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <p className="font-medium">AI is reading your receipt...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center px-10">
            <div className="bg-slate-100 p-6 rounded-full mb-4">
              <i className="fas fa-receipt text-4xl"></i>
            </div>
            <p className="text-lg font-medium text-slate-600 mb-2">No receipt scanned yet</p>
            <p className="text-sm">Upload a photo to automatically extract items and prices.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div 
                key={item.id} 
                className={`p-4 rounded-xl border transition-all ${
                  item.assignedTo.length > 0 
                  ? 'border-indigo-200 bg-indigo-50/30' 
                  : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-slate-700">{item.name}</span>
                  <span className="font-mono text-indigo-600 font-bold">${item.price.toFixed(2)}</span>
                </div>
                {item.assignedTo.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {item.assignedTo.map((person) => (
                      <span key={person} className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                        {person}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic">Unassigned</span>
                )}
              </div>
            ))}

            <div className="mt-8 pt-6 border-t border-slate-200 space-y-2">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tip</span>
                <span>${tip.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-slate-800 pt-2">
                <span>Total</span>
                <span className="text-indigo-600">${(subtotal + tax + tip).toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
