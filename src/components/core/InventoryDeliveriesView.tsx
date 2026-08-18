import React, { useState } from 'react';
import {
  Package,
  Truck,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Barcode,
  Search,
  Check,
  ShieldCheck,
  ShoppingBag
} from 'lucide-react';
import { InventoryItem, DeliveryRecord } from '../../types';
import confetti from 'canvas-confetti';

interface InventoryDeliveriesViewProps {
  materials: InventoryItem[];
  deliveries: DeliveryRecord[];
  onNavigateToMarketplace: () => void;
  onReceiveDelivery: (deliveryId: string) => void;
}

export const InventoryDeliveriesView: React.FC<InventoryDeliveriesViewProps> = ({
  materials,
  deliveries,
  onNavigateToMarketplace,
  onReceiveDelivery,
}) => {
  const [activeTab, setActiveTab] = useState<'INVENTORY' | 'DELIVERIES'>('INVENTORY');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const formatNgn = (val: number) => {
    return '₦' + val.toLocaleString('en-NG');
  };

  const categories = ['ALL', 'CEMENT', 'STEEL_REBAR', 'AGGREGATE', 'BLOCKS', 'TIMBER', 'PLUMBING', 'ELECTRICAL', 'FINISHES'];

  const filteredMaterials = materials.filter((item) => {
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
    if (searchQuery && !item.name.toLowerCase().includes(searchQuery.toLowerCase()) && !item.itemCode.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const lowStockItems = materials.filter((item) => item.currentStock <= item.minimumThreshold);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Site Inventory & Delivery Waybills
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track site stock levels, reorder thresholds, and verify incoming vendor waybills with quality checks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNavigateToMarketplace}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order from National Marketplace</span>
          </button>
        </div>
      </div>

      {/* Low Stock Warning Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-rose-900">
                {lowStockItems.length} Materials Below Minimum Threshold
              </div>
              <div className="text-xs text-rose-700">
                Critical materials require urgent replenishment to prevent CPM work stoppages.
              </div>
            </div>
          </div>
          <button
            onClick={onNavigateToMarketplace}
            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>Procure Now</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 text-xs">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('INVENTORY')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'INVENTORY'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Site Stock Ledger ({materials.length})
          </button>
          <button
            onClick={() => setActiveTab('DELIVERIES')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'DELIVERIES'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Delivery Waybills ({deliveries.length})</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Inventory Table */}
      {activeTab === 'INVENTORY' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search stock code, material name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Material Name</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 font-mono">Current Stock</th>
                    <th className="py-3 px-3 font-mono">Min Threshold</th>
                    <th className="py-3 px-3 font-mono">Unit Cost</th>
                    <th className="py-3 px-3">Location On Site</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredMaterials.map((item) => {
                    const isLow = item.currentStock <= item.minimumThreshold;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">{item.itemCode}</td>
                        <td className="py-3 px-4 font-semibold text-slate-900">{item.name}</td>
                        <td className="py-3 px-3">
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {item.category.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">
                          {item.currentStock.toLocaleString()} {item.unit}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-500">
                          {item.minimumThreshold.toLocaleString()} {item.unit}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-700">{formatNgn(item.unitCost)}</td>
                        <td className="py-3 px-3 text-slate-600">{item.locationOnSite}</td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              isLow
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isLow ? 'LOW STOCK' : 'ADEQUATE'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Delivery Waybills */}
      {activeTab === 'DELIVERIES' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3 px-4">Waybill Number</th>
                  <th className="py-3 px-4">Supplier</th>
                  <th className="py-3 px-3">Delivered Material</th>
                  <th className="py-3 px-3 font-mono">Qty</th>
                  <th className="py-3 px-3">Vehicle & Driver</th>
                  <th className="py-3 px-3">QA Check</th>
                  <th className="py-3 px-3">Received Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {deliveries.map((del) => (
                  <tr key={del.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{del.waybillNumber}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{del.supplierName}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{del.materialName}</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">
                      {del.quantity.toLocaleString()} {del.unit}
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <div>{del.vehicleRegNumber}</div>
                      <div className="text-[10px] text-slate-400">{del.driverName} ({del.driverPhone})</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          del.qualityCheck === 'PASSED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : del.qualityCheck === 'CONDITIONAL'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {del.qualityCheck}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">{del.deliveredAt}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          onReceiveDelivery(del.id);
                          confetti({ particleCount: 30, spread: 40 });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[11px] cursor-pointer"
                      >
                        Verify & Stamp
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
