import React, { useState, useRef } from 'react';
import { Sparkles, Printer, Download, FileText, Plus, Trash2, ArrowRight, FileType } from 'lucide-react';
import { InvoiceData, INITIAL_INVOICE, InvoiceItem } from './types';
import { Input, TextArea, Select } from './components/Input';
import { InvoicePreview } from './components/InvoicePreview';
import { generateInvoiceFromText } from './services/geminiService';

function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(INITIAL_INVOICE);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit'); // For mobile view

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const updates = await generateInvoiceFromText(aiPrompt, invoice);
      setInvoice(prev => ({ ...prev, ...updates }));
      // On mobile, switch to preview automatically to show result
      if (window.innerWidth < 768) setActiveTab('preview');
    } catch (error) {
      alert("Something went wrong with the AI generation. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById('invoice-area');
    if (!printContent) return;

    const printWindow = window.open('', '', 'height=1123,width=794'); // A4 dimensions in px approx
    if (!printWindow) return;

    printWindow.document.write('<html><head><title>Print Invoice</title>');
    // Include Tailwind from CDN
    printWindow.document.write('<script src="https://cdn.tailwindcss.com"></script>');
    // Include Font
    printWindow.document.write('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">');
    printWindow.document.write(`
      <style>
        @page { size: A4; margin: 0; }
        body { 
          font-family: 'Inter', sans-serif; 
          background: white; 
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact; 
          print-color-adjust: exact;
        }
        /* Ensure the invoice container fits exactly */
        .invoice-container {
           width: 210mm;
           min-height: 297mm;
           margin: 0 auto;
           background: white;
           box-sizing: border-box;
        }
      </style>
    `);
    printWindow.document.write('</head><body>');
    printWindow.document.write('<div class="invoice-container">');
    printWindow.document.write(printContent.innerHTML);
    printWindow.document.write('</div>');
    printWindow.document.write('</body></html>');
    printWindow.document.close();

    // Wait for Tailwind/Fonts
    printWindow.setTimeout(() => {
        printWindow.focus();
        printWindow.print();
    }, 1000);
  };

  const handleDownloadPdf = () => {
    const element = document.getElementById('invoice-area');
    if (!element) return;

    const opt = {
      margin: 0,
      filename: `Invoice-${invoice.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore - html2pdf is loaded via CDN in index.html
    if (window.html2pdf) {
      // @ts-ignore
      window.html2pdf().set(opt).from(element).save();
    } else {
      alert("PDF library not loaded. Please use Print -> Save as PDF.");
      window.print();
    }
  };

  const handleSaveDoc = () => {
    const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Invoice</title></head><body>";
    const postHtml = "</body></html>";
    const element = document.getElementById('invoice-area');
    const html = preHtml + (element?.innerHTML || "") + postHtml;

    const blob = new Blob(['\ufeff', html], {
        type: 'application/msword'
    });
    
    const downloadLink = document.createElement("a");
    document.body.appendChild(downloadLink);
    
    const nav = (navigator as any);
    if(nav.msSaveOrOpenBlob ){
        nav.msSaveOrOpenBlob(blob, `Invoice-${invoice.invoiceNumber}.doc`);
    } else {
        const url = URL.createObjectURL(blob);
        downloadLink.href = url;
        downloadLink.download = `Invoice-${invoice.invoiceNumber}.doc`;
        downloadLink.click();
        URL.revokeObjectURL(url);
    }
    
    document.body.removeChild(downloadLink);
  };

  const addItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, { description: "New Item", quantity: 1, rate: 0, amount: 0 }]
    }));
  };

  const removeItem = (index: number) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...invoice.items];
    const item = { ...newItems[index], [field]: value };
    if (field === 'quantity' || field === 'rate') {
      item.amount = Number(item.quantity) * Number(item.rate);
    }
    newItems[index] = item;
    setInvoice(prev => ({ ...prev, items: newItems }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <FileText size={20} />
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">SmartInvoice<span className="text-blue-600">AI</span></span>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={handlePrint}
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                title="Print Invoice"
              >
                <Printer size={16} />
                Print
              </button>
              <button 
                onClick={handleDownloadPdf}
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                title="Download PDF"
              >
                <FileType size={16} />
                PDF
              </button>
              <button 
                onClick={handleSaveDoc}
                className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                title="Download Word Doc"
              >
                <Download size={16} />
                DOC
              </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Panel: Controls & Editor */}
        <section className={`lg:w-[45%] flex flex-col gap-6 ${activeTab === 'preview' ? 'hidden lg:flex' : 'flex'} no-print`}>
          
          {/* AI Input Section */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-xl shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-blue-600" size={20} />
              <h2 className="text-lg font-bold text-slate-800">AI Assistant</h2>
            </div>
            <p className="text-sm text-slate-600 mb-4">
              Type naturally to fill the invoice. <br/>
              <span className="text-slate-400 text-xs">Try: "Bill TechCorp for 10 hours of consulting at $150/hr and 2 software licenses at $500 each."</span>
            </p>
            <div className="relative">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your invoice here..."
                className="w-full h-24 p-4 pr-12 text-sm text-slate-800 bg-white border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none shadow-sm placeholder-slate-400"
              />
              <button
                onClick={handleAiGenerate}
                disabled={isGenerating || !aiPrompt.trim()}
                className="absolute bottom-3 right-3 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                title="Generate Invoice"
              >
                {isGenerating ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ArrowRight size={20} />
                )}
              </button>
            </div>
          </div>

          {/* Manual Editing Section */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <h3 className="font-semibold text-slate-700">Invoice Details</h3>
            </div>
            
            <div className="p-6 space-y-6 h-[600px] overflow-y-auto scrollbar-thin">
              
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Invoice No." 
                  value={invoice.invoiceNumber} 
                  placeholder="INV-001"
                  onChange={(e) => setInvoice(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                />
                <Input 
                  label="Date" 
                  type="date"
                  value={invoice.date} 
                  onChange={(e) => setInvoice(prev => ({ ...prev, date: e.target.value }))}
                />
                <Input 
                  label="Due Date" 
                  type="date"
                  value={invoice.dueDate} 
                  onChange={(e) => setInvoice(prev => ({ ...prev, dueDate: e.target.value }))}
                />
                <div className="flex gap-2">
                    <div className="flex-1">
                         <Input 
                          label="Tax Rate (%)" 
                          type="number"
                          value={invoice.taxRate} 
                          placeholder="0"
                          onChange={(e) => setInvoice(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
                        />
                    </div>
                    <div className="w-28">
                         <Select
                            label="Currency"
                            value={invoice.currencySymbol}
                            onChange={(e) => setInvoice(prev => ({ ...prev, currencySymbol: e.target.value }))}
                        >
                            <option value="$">USD ($)</option>
                            <option value="€">EUR (€)</option>
                            <option value="£">GBP (£)</option>
                        </Select>
                    </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Client Info */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Client Information
                </h4>
                <div className="grid grid-cols-1 gap-4">
                  <Input 
                    label="Client Company / Name" 
                    value={invoice.client.company} 
                    placeholder="e.g. Acme Corp"
                    onChange={(e) => setInvoice(prev => ({ ...prev, client: { ...prev.client, company: e.target.value } }))}
                  />
                   <Input 
                    label="Contact Person" 
                    value={invoice.client.name} 
                    placeholder="e.g. John Doe"
                    onChange={(e) => setInvoice(prev => ({ ...prev, client: { ...prev.client, name: e.target.value } }))}
                  />
                  <TextArea 
                    label="Address" 
                    value={invoice.client.address} 
                    placeholder="e.g. 123 Business Rd, Tech City"
                    rows={2}
                    onChange={(e) => setInvoice(prev => ({ ...prev, client: { ...prev.client, address: e.target.value } }))}
                  />
                  <Input 
                    label="Email" 
                    value={invoice.client.email} 
                    placeholder="e.g. billing@client.com"
                    onChange={(e) => setInvoice(prev => ({ ...prev, client: { ...prev.client, email: e.target.value } }))}
                  />
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Line Items */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                   <h4 className="text-sm font-bold text-slate-900">Line Items</h4>
                </div>
                
                <div className="space-y-3">
                  {invoice.items.map((item, idx) => (
                    <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 relative group">
                      <button 
                        onClick={() => removeItem(idx)}
                        className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={16} />
                      </button>
                      <div className="grid grid-cols-12 gap-3 mb-2">
                        <div className="col-span-12">
                           <Input 
                            placeholder="Description (e.g. Web Design)" 
                            className="bg-white"
                            value={item.description}
                            onChange={(e) => updateItem(idx, 'description', e.target.value)}
                           />
                        </div>
                      </div>
                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-3">
                           <Input 
                            type="number"
                            placeholder="Qty" 
                            value={item.quantity}
                            onChange={(e) => updateItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                           />
                        </div>
                        <div className="col-span-4">
                           <Input 
                            type="number"
                            placeholder="Rate" 
                            value={item.rate}
                            onChange={(e) => updateItem(idx, 'rate', parseFloat(e.target.value) || 0)}
                           />
                        </div>
                        <div className="col-span-5 flex items-center justify-end text-sm font-mono text-slate-700 font-medium">
                          {invoice.currencySymbol}{item.amount.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <button 
                    onClick={addItem}
                    className="w-full py-2 flex items-center justify-center gap-2 border border-dashed border-blue-300 rounded-lg text-blue-600 hover:bg-blue-50 hover:border-blue-400 transition-colors text-sm font-medium"
                  >
                    <Plus size={16} /> Add Item
                  </button>
                </div>
              </div>
              
               <hr className="border-slate-100" />
               
               {/* Notes */}
               <TextArea 
                  label="Notes / Terms" 
                  value={invoice.notes} 
                  placeholder="e.g. Payment due within 14 days."
                  rows={4}
                  onChange={(e) => setInvoice(prev => ({ ...prev, notes: e.target.value }))}
                />
            </div>
          </div>
        </section>

        {/* Right Panel: Preview */}
        <section className={`lg:w-[55%] bg-slate-200/50 rounded-xl border border-slate-200 p-4 sm:p-8 overflow-auto flex flex-col items-center justify-start ${activeTab === 'edit' ? 'hidden lg:flex' : 'flex'} no-print`}>
           {/* 
              This container #invoice-area is the specific target for:
              1. CSS @media print (visibility: visible)
              2. html2pdf generation
              3. Doc save
           */}
           <div className="w-full max-w-[210mm] scale-[0.85] sm:scale-100 origin-top transition-transform">
             <div id="invoice-area">
                <InvoicePreview data={invoice} />
             </div>
           </div>
        </section>

      </main>
      
      {/* Mobile Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 z-50 flex no-print">
        <button 
          onClick={() => setActiveTab('edit')}
          className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === 'edit' ? 'text-blue-600 bg-blue-50' : 'text-slate-500'}`}
        >
          <Sparkles size={18} /> Editor
        </button>
        <button 
          onClick={() => setActiveTab('preview')}
          className={`flex-1 py-4 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === 'preview' ? 'text-blue-600 bg-blue-50' : 'text-slate-500'}`}
        >
          <FileText size={18} /> Preview
        </button>
      </div>
      
       {/* Mobile Floating Action Button for Print/PDF when in preview */}
       {activeTab === 'preview' && (
         <div className="lg:hidden fixed bottom-20 right-4 flex flex-col gap-3 no-print">
            <button 
              onClick={handleSaveDoc}
              className="w-12 h-12 bg-white text-blue-600 rounded-full shadow-lg flex items-center justify-center border border-slate-200"
              title="Save DOC"
            >
              <Download size={20} />
            </button>
             <button 
              onClick={handleDownloadPdf}
              className="w-12 h-12 bg-white text-blue-600 rounded-full shadow-lg flex items-center justify-center border border-slate-200"
              title="Save PDF"
            >
              <FileType size={20} />
            </button>
            <button 
              onClick={handlePrint}
              className="w-12 h-12 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center"
              title="Print"
            >
              <Printer size={20} />
            </button>
         </div>
       )}

    </div>
  );
}

export default App;