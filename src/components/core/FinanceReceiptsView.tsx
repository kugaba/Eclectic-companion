import React, { useState } from 'react';
import {
  Receipt as ReceiptIcon,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  Plus,
  Layers,
  ArrowRight,
  TrendingDown,
  Building,
  Check,
  RefreshCw,
  Camera,
  Trash2,
  X
} from 'lucide-react';
import { Receipt, Payment, Project } from '../../types';
import { parseReceiptOcrApi, ReceiptOcrResult } from '../../services/apiService';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface FinanceReceiptsViewProps {
  project?: Project | null;
  receipts: Receipt[];
  onAddReceipt: (receipt: Receipt) => void;
}

export const FinanceReceiptsView: React.FC<FinanceReceiptsViewProps> = ({
  project,
  receipts,
  onAddReceipt,
}) => {
  const [activeTab, setActiveTab] = useState<'RECEIPTS' | 'OCR_SCANNER' | 'MANUAL_ENTRY' | 'BUDGET_ANALYSIS'>('RECEIPTS');
  const [isScanning, setIsScanning] = useState(false);
  const [ocrResult, setOcrResult] = useState<ReceiptOcrResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Receipt['category']>('MATERIALS');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Manual Receipt State
  const [manualVendor, setManualVendor] = useState('');
  const [manualInvoiceNo, setManualInvoiceNo] = useState(`INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [manualDate, setManualDate] = useState(new Date().toISOString().slice(0, 10));
  const [manualSubtotal, setManualSubtotal] = useState(150000);
  const [manualItemDescription, setManualItemDescription] = useState('');

  const formatNgn = (val: number) => '₦' + val.toLocaleString('en-NG');

  const totalReceiptsAmount = receipts.reduce((sum, r) => sum + r.totalAmount, 0);
  const totalVat = receipts.reduce((sum, r) => sum + r.vatAmount, 0);
  const totalWht = receipts.reduce((sum, r) => sum + (r.whtAmount || 0), 0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic(30);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      setPreviewImage(base64);
      setIsScanning(true);
      try {
        const result = await parseReceiptOcrApi(base64);
        setOcrResult(result);
        confetti({ particleCount: 30, spread: 40 });
      } catch (err) {
        console.error(err);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCommitOcrReceipt = () => {
    if (!ocrResult) return;
    triggerHaptic(50);

    const newReceipt: Receipt = {
      id: 'rec-' + Date.now(),
      projectId: project?.id || 'proj-main',
      vendorName: ocrResult.vendorName,
      vendorTin: ocrResult.vendorTin,
      invoiceNumber: ocrResult.invoiceNumber,
      date: ocrResult.date,
      currency: 'NGN',
      items: ocrResult.items,
      subtotal: ocrResult.subtotal,
      vatRate: ocrResult.vatRate || 0.075,
      vatAmount: ocrResult.vatAmount,
      whtRate: ocrResult.whtRate || 0.05,
      whtAmount: ocrResult.whtAmount,
      totalAmount: ocrResult.totalAmount,
      category: selectedCategory,
      scannedImageUrl: previewImage || undefined,
      verifiedBy: 'QS / Finance Lead',
      status: 'VERIFIED',
    };

    onAddReceipt(newReceipt);
    confetti({ particleCount: 50, spread: 60 });
    setOcrResult(null);
    setPreviewImage(null);
    setActiveTab('RECEIPTS');
  };

  const handleCreateManualReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualVendor.trim()) return;

    triggerHaptic(50);
    const sub = Number(manualSubtotal) || 0;
    const vat = Math.round(sub * 0.075);
    const wht = Math.round(sub * 0.05);
    const tot = sub + vat;

    const newReceipt: Receipt = {
      id: 'rec-' + Date.now(),
      projectId: project?.id || 'proj-main',
      vendorName: manualVendor.trim(),
      invoiceNumber: manualInvoiceNo.trim() || `INV-${Date.now().toString().slice(-4)}`,
      date: manualDate,
      currency: 'NGN',
      items: [
        {
          description: manualItemDescription.trim() || 'Procurement line item',
          quantity: 1,
          unit: 'Lot',
          unitPrice: sub,
          totalPrice: sub,
        },
      ],
      subtotal: sub,
      vatRate: 0.075,
      vatAmount: vat,
      whtRate: 0.05,
      whtAmount: wht,
      totalAmount: tot,
      category: selectedCategory,
      verifiedBy: 'Authorized Site QS',
      status: 'VERIFIED',
    };

    onAddReceipt(newReceipt);
    confetti({ particleCount: 40, spread: 50 });
    setManualVendor('');
    setManualItemDescription('');
    setActiveTab('RECEIPTS');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold mb-1">
              <ReceiptIcon className="w-4 h-4" />
              <span>Financial Control & Procurement Audit</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Receipts OCR Pipeline & Nigerian Tax Ledger (7.5% VAT / 5% WHT)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Automated extraction of construction invoices, line items, and statutory withholding for {project?.name || 'your active project'}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('MANUAL_ENTRY')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Enter Receipt</span>
            </button>
            <button
              onClick={() => setActiveTab('OCR_SCANNER')}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Scan Material Receipt (AI OCR)</span>
            </button>
          </div>
        </div>

        {/* Ledger Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <div className="text-[11px] text-slate-500 uppercase font-semibold">Total Verified Invoices</div>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{formatNgn(totalReceiptsAmount)}</div>
            <div className="text-[10px] text-slate-500">{receipts.length} Procurement Receipts</div>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
            <div className="text-[11px] text-emerald-800 uppercase font-semibold">7.5% VAT Remitted</div>
            <div className="text-xl font-bold text-emerald-900 mt-0.5">{formatNgn(totalVat)}</div>
            <div className="text-[10px] text-emerald-700">FIRS National Tax Compliant</div>
          </div>
          <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
            <div className="text-[11px] text-sky-800 uppercase font-semibold">5% Withholding Tax (WHT)</div>
            <div className="text-xl font-bold text-sky-900 mt-0.5">{formatNgn(totalWht)}</div>
            <div className="text-[10px] text-sky-700">Vendor Credit Notes Tracked</div>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
            <div className="text-[11px] text-amber-800 uppercase font-semibold">Budget Disbursed</div>
            <div className="text-xl font-bold text-amber-900 mt-0.5">{formatNgn(project?.spent || 0)}</div>
            <div className="text-[10px] text-amber-700">Cap: {formatNgn(project?.budget || 0)}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-slate-200 text-xs">
        <button
          onClick={() => setActiveTab('RECEIPTS')}
          className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'RECEIPTS'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Expense Receipts ({receipts.length})
        </button>
        <button
          onClick={() => setActiveTab('OCR_SCANNER')}
          className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'OCR_SCANNER'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Camera & File OCR Scanner</span>
        </button>
        <button
          onClick={() => setActiveTab('MANUAL_ENTRY')}
          className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'MANUAL_ENTRY'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Manual Receipt Form</span>
        </button>
      </div>

      {/* Tab 1: Receipts List */}
      {activeTab === 'RECEIPTS' && (
        <div className="space-y-4">
          {receipts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 space-y-3">
              <ReceiptIcon className="w-10 h-10 text-slate-300 mx-auto" />
              <div>
                <h3 className="font-bold text-sm text-slate-800">No Receipts or Invoices Recorded</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Upload an invoice using AI OCR or manually input your site expense receipts.
                </p>
              </div>
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setActiveTab('OCR_SCANNER')}
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  Scan Receipt with Camera / File
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {receipts.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-500 font-bold">{rec.invoiceNumber}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase">
                        {rec.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 truncate">{rec.vendorName}</h3>
                    <div className="text-xs text-slate-500">{rec.date} • {rec.category}</div>

                    <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal:</span>
                        <span className="font-mono">{formatNgn(rec.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-700">
                        <span>7.5% VAT:</span>
                        <span className="font-mono">+{formatNgn(rec.vatAmount)}</span>
                      </div>
                      <div className="flex justify-between text-sky-700">
                        <span>5% WHT Deducted:</span>
                        <span className="font-mono">-{formatNgn(rec.whtAmount || 0)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 text-sm">
                        <span>Total Paid:</span>
                        <span className="font-mono">{formatNgn(rec.totalAmount)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100">
                    <span>Verified: {rec.verifiedBy}</span>
                    <span className="text-emerald-600 font-bold">FIRS Compliant</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: OCR Scanner */}
      {activeTab === 'OCR_SCANNER' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Upload or Capture Receipt</h3>
            <p className="text-xs text-slate-500">
              Snap a picture of your paper invoice or upload an image file. The intelligent vision OCR engine extracts line items, VAT, and vendor details.
            </p>

            <div className="flex gap-3">
              <label className="flex-1 py-4 px-4 border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer bg-slate-50 transition-colors">
                <Camera className="w-6 h-6 text-amber-500" />
                <span className="text-xs font-bold text-slate-700">Use Device Camera</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>

              <label className="flex-1 py-4 px-4 border-2 border-dashed border-slate-300 hover:border-amber-400 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer bg-slate-50 transition-colors">
                <Upload className="w-6 h-6 text-slate-600" />
                <span className="text-xs font-bold text-slate-700">Browse Image File</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            {previewImage && (
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-4/3 flex items-center justify-center">
                <img src={previewImage} alt="Receipt" className="max-h-full object-contain" />
                {isScanning && (
                  <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center text-white space-y-2">
                    <RefreshCw className="w-8 h-8 animate-spin text-amber-400" />
                    <span className="text-xs font-bold font-mono">EXTRACTING INVOICE METRICS...</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* OCR Result Preview */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Extracted Invoice Details</h3>

            {ocrResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Vendor:</span>
                    <span className="font-bold text-slate-900">{ocrResult.vendorName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice No:</span>
                    <span className="font-mono font-bold text-slate-900">{ocrResult.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date:</span>
                    <span className="font-mono text-slate-700">{ocrResult.date}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200">
                    <span className="font-bold text-slate-900">Total Amount:</span>
                    <span className="font-mono font-bold text-emerald-700 text-sm">
                      {formatNgn(ocrResult.totalAmount)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCommitOcrReceipt}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Verify & Commit to Financial Ledger</span>
                </button>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                Upload or capture a receipt to view AI extraction results.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Manual Entry Form */}
      {activeTab === 'MANUAL_ENTRY' && (
        <div className="max-w-lg mx-auto bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Enter Material / Site Expense Receipt</h3>

          <form onSubmit={handleCreateManualReceipt} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700">Vendor / Supplier Name *</label>
              <input
                type="text"
                required
                value={manualVendor}
                onChange={(e) => setManualVendor(e.target.value)}
                placeholder="e.g. Dangote Depot Ibeju-Lekki"
                className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Invoice Number</label>
                <input
                  type="text"
                  value={manualInvoiceNo}
                  onChange={(e) => setManualInvoiceNo(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Date</label>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="MATERIALS">Building Materials</option>
                  <option value="EQUIPMENT_RENTAL">Plant & Equipment</option>
                  <option value="ARTISAN_WAGES">Artisan Labor Wages</option>
                  <option value="LOGISTICS">Transport & Haulage</option>
                  <option value="PERMITS">Statutory Permits</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700">Subtotal Amount (₦)</label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={manualSubtotal}
                  onChange={(e) => setManualSubtotal(Number(e.target.value))}
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700">Description / Line Items</label>
              <textarea
                rows={2}
                value={manualItemDescription}
                onChange={(e) => setManualItemDescription(e.target.value)}
                placeholder="e.g. 50 Bags Dangote 42.5R Cement + 2 Trips Sharp Sand"
                className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono">{formatNgn(Number(manualSubtotal))}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>7.5% Nigerian VAT:</span>
                <span className="font-mono">+{formatNgn(Math.round(Number(manualSubtotal) * 0.075))}</span>
              </div>
              <div className="flex justify-between text-sky-700">
                <span>5% WHT Credit:</span>
                <span className="font-mono">-{formatNgn(Math.round(Number(manualSubtotal) * 0.05))}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200 text-sm">
                <span>Total Recorded:</span>
                <span className="font-mono">
                  {formatNgn(Math.round(Number(manualSubtotal) * 1.075))}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors cursor-pointer"
            >
              Save Receipt to Ledger
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
