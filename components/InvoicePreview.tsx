import React from 'react';
import { InvoiceData } from '../types';

interface InvoicePreviewProps {
  data: InvoiceData;
  id?: string;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data, id }) => {
  const subtotal = data.items.reduce((acc, item) => acc + item.amount, 0);
  const taxAmount = (subtotal * data.taxRate) / 100;
  const total = subtotal + taxAmount;

  return (
    <div 
      id={id} 
      className="bg-white mx-auto text-slate-800 relative shadow-lg print:shadow-none print:m-0"
      style={{
        width: '210mm',
        minHeight: '297mm',
        padding: '20mm', // Standard A4 margin
        boxSizing: 'border-box'
      }}
    >
      {/* Header Section - Compact & Professional */}
      <header className="flex justify-between items-start border-b-2 border-slate-100 pb-6 mb-6">
        <div className="flex gap-4 items-center">
          {data.sender.logoUrl && (
            <img 
              src={data.sender.logoUrl} 
              alt="Logo" 
              className="w-16 h-16 object-contain rounded bg-slate-50 border border-slate-100"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
          )}
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">{data.sender.company}</h1>
            <div className="text-xs text-slate-500 mt-1 space-y-0.5">
              <p>{data.sender.name}</p>
              <p>{data.sender.address}</p>
              <p>{data.sender.email} {data.sender.website && <span>• {data.sender.website}</span>}</p>
            </div>
          </div>
        </div>

        <div className="text-right">
          <h2 className="text-3xl font-light text-blue-600 tracking-wider uppercase">Invoice</h2>
          <div className="text-sm mt-2 space-y-1">
            <div className="flex justify-end gap-3">
              <span className="text-slate-400 font-medium">No:</span>
              <span className="font-semibold text-slate-700">{data.invoiceNumber}</span>
            </div>
            <div className="flex justify-end gap-3">
              <span className="text-slate-400 font-medium">Date:</span>
              <span className="font-semibold text-slate-700">{data.date}</span>
            </div>
            <div className="flex justify-end gap-3">
              <span className="text-slate-400 font-medium">Due:</span>
              <span className="font-semibold text-slate-700">{data.dueDate}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Bill To & Details Section - Minimal Gap */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Bill To</h3>
          <div className="bg-slate-50/50 p-4 rounded-lg border border-slate-100">
            <p className="font-bold text-slate-900 text-base">{data.client.company || data.client.name}</p>
            {data.client.company && <p className="text-sm text-slate-700">{data.client.name}</p>}
            <p className="text-sm text-slate-500 mt-1 whitespace-pre-line">{data.client.address}</p>
            <p className="text-sm text-blue-600 mt-2">{data.client.email}</p>
          </div>
        </div>
        {/* Optional: Add extra info or just spacing */}
      </div>

      {/* Items Table - Clean Layout */}
      <div className="mb-8">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-blue-600/10">
              <th className="py-2 font-bold text-slate-500 text-xs uppercase tracking-wide w-[45%]">Description</th>
              <th className="py-2 font-bold text-slate-500 text-xs uppercase tracking-wide text-center">Qty</th>
              <th className="py-2 font-bold text-slate-500 text-xs uppercase tracking-wide text-right">Rate</th>
              <th className="py-2 font-bold text-slate-500 text-xs uppercase tracking-wide text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {data.items.map((item, index) => (
              <tr key={index} className="border-b border-slate-50 last:border-0 group hover:bg-slate-50/30 transition-colors">
                <td className="py-3 pr-4 align-top">
                  <p className="font-medium text-slate-800">{item.description}</p>
                </td>
                <td className="py-3 text-center align-top text-slate-600">{item.quantity}</td>
                <td className="py-3 text-right align-top text-slate-600">{data.currencySymbol}{item.rate.toFixed(2)}</td>
                <td className="py-3 text-right align-top font-semibold text-slate-800">{data.currencySymbol}{item.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals Section */}
      <div className="flex justify-end mb-10">
        <div className="w-64 space-y-2">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium">{data.currencySymbol}{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Tax ({data.taxRate}%)</span>
            <span className="font-medium">{data.currencySymbol}{taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-xl font-bold text-blue-600">{data.currencySymbol}{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer Content */}
      <div className="mt-auto">
        {data.notes && (
          <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 mb-8">
            <h4 className="text-xs font-bold text-blue-800 uppercase mb-1">Notes & Terms</h4>
            <p className="text-sm text-slate-600 leading-relaxed">{data.notes}</p>
          </div>
        )}
        
        <div className="border-t border-slate-100 pt-4 text-center">
          <p className="text-xs font-medium text-slate-900 mb-1">Thank you for your business!</p>
          <p className="text-[10px] text-slate-400 uppercase tracking-wide">
            {data.sender.company} • {data.sender.email}
          </p>
        </div>
      </div>

      {/* Print Page Number visual aid (hidden on screen, shows if supported by browser/pdf) */}
      <div className="hidden print:block fixed bottom-4 right-4 text-[10px] text-slate-300">
        Page 1
      </div>
    </div>
  );
};