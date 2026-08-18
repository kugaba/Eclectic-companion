import React, { useState } from 'react';
import {
  Store,
  Search,
  Filter,
  MapPin,
  Truck,
  ShoppingCart,
  CheckCircle2,
  Star,
  Phone,
  MessageSquare,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Package,
  Layers,
  Building2,
  X
} from 'lucide-react';
import { MarketplaceProduct, MarketplaceVendor, PurchaseOrder, CartItem } from '../../types';
import confetti from 'canvas-confetti';
import { triggerHaptic } from '../../utils/haptics';

interface MarketplaceModuleProps {
  products: MarketplaceProduct[];
  vendors: MarketplaceVendor[];
  purchaseOrders: PurchaseOrder[];
  onCreatePurchaseOrder: (po: PurchaseOrder) => void;
  onAddProduct?: (product: MarketplaceProduct) => void;
  onAddVendor?: (vendor: MarketplaceVendor) => void;
}

export const MarketplaceModule: React.FC<MarketplaceModuleProps> = ({
  products,
  vendors,
  purchaseOrders,
  onCreatePurchaseOrder,
  onAddProduct,
  onAddVendor,
}) => {
  const [activeTab, setActiveTab] = useState<'BROWSE' | 'VENDORS' | 'CART' | 'ORDERS' | 'RADAR'>('BROWSE');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(35);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedVendorForRadar, setSelectedVendorForRadar] = useState<MarketplaceVendor | null>(
    vendors[0] || null
  );

  // New Product Modal State
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<MarketplaceProduct['category']>('CEMENT_AND_AGGREGATES');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdPrice, setNewProdPrice] = useState(8500);
  const [newProdUnit, setNewProdUnit] = useState('50kg Bag');
  const [newProdStock, setNewProdStock] = useState(500);
  const [newProdVendor, setNewProdVendor] = useState(vendors[0]?.name || 'Direct Site Supplier');

  // New Vendor Modal State
  const [showAddVendorModal, setShowAddVendorModal] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');
  const [newVendorLocation, setNewVendorLocation] = useState('Industrial Layout / Central Depot');
  const [newVendorPhone, setNewVendorPhone] = useState('+234 803 000 0000');

  const categories = [
    'ALL',
    'CEMENT_AND_AGGREGATES',
    'STEEL_AND_REBAR',
    'BLOCKS_AND_PAVERS',
    'ELECTRICAL_AND_LIGHTING',
    'PLUMBING_AND_SANITARY',
    'FINISHES_AND_TILES',
  ];

  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
    if (
      searchQuery &&
      !p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !p.vendorName.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const formatNgn = (val: number) => {
    return '₦' + val.toLocaleString('en-NG');
  };

  const addToCart = (product: MarketplaceProduct) => {
    triggerHaptic(30);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 10 } : item
        );
      }
      return [...prev, { product, quantity: 50, selectedTierPrice: product.pricePerUnit }];
    });
    confetti({ particleCount: 20, spread: 40 });
  };

  const updateCartQty = (productId: string, delta: number) => {
    triggerHaptic(20);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.pricePerUnit * item.quantity, 0);
  const cartVat = Math.round(cartSubtotal * 0.075);
  const cartDelivery = cart.length > 0 ? 120000 : 0;
  const cartGrandTotal = cartSubtotal + cartVat + cartDelivery;

  const handleCheckoutPO = () => {
    if (cart.length === 0) return;
    triggerHaptic(50);

    const vendor =
      vendors.find((v) => v.id === cart[0].product.vendorId) ||
      vendors[0] || {
        id: 'vnd-direct',
        name: cart[0].product.vendorName || 'Registered Building Supplier',
        city: 'National Direct Depot',
        rating: 4.9,
        verifiedStatus: 'COREN_VERIFIED',
        address: 'National Building Supply Depot, Nigeria',
        phone: '+234 803 000 0000',
        categories: ['CEMENT_AND_AGGREGATES'],
      };

    const newPO: PurchaseOrder = {
      id: 'po-' + Date.now(),
      orderNumber: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      projectId: 'proj-site',
      vendorId: vendor.id,
      vendorName: vendor.name,
      vendorPhone: vendor.phone || '+234 803 000 0000',
      items: cart.map((c) => ({
        productId: c.product.id,
        productName: c.product.name,
        quantity: c.quantity,
        unit: c.product.unit,
        unitPrice: c.selectedTierPrice,
        totalPrice: c.selectedTierPrice * c.quantity,
      })),
      subtotal: cartSubtotal,
      vatAmount: cartVat,
      deliveryFee: cartDelivery,
      grandTotal: cartGrandTotal,
      status: 'CONFIRMED',
      deliveryAddress: 'Project Site Location',
      deliveryCoordinates: { lat: 6.5244, lng: 3.3792 },
      estimatedDeliveryDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };

    onCreatePurchaseOrder(newPO);
    setCart([]);
    setActiveTab('ORDERS');
    confetti({ particleCount: 50, spread: 70 });
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !onAddProduct) return;

    triggerHaptic('success');
    const newProduct: MarketplaceProduct = {
      id: 'prod-' + Date.now(),
      vendorId: vendors[0]?.id || 'vnd-custom',
      vendorName: newProdVendor || 'Verified Supplier',
      name: newProdName.trim(),
      category: newProdCategory,
      brand: newProdBrand.trim() || 'Standard Industry Spec',
      unit: newProdUnit.trim() || 'Unit',
      pricePerUnit: Number(newProdPrice) || 0,
      bulkTiers: [
        { minQty: 100, pricePerUnit: Math.round(Number(newProdPrice) * 0.95) },
        { minQty: 500, pricePerUnit: Math.round(Number(newProdPrice) * 0.9) },
      ],
      availableStock: Number(newProdStock) || 100,
      rating: 4.9,
      image: '',
      specifications: {
        compliance: 'NIS 444-1:2014 / SON Certified',
        origin: 'Nigeria',
      },
    };

    onAddProduct(newProduct);
    setShowAddProductModal(false);
    setNewProdName('');
    setNewProdBrand('');
    confetti({ particleCount: 30, spread: 40 });
  };

  const handleCreateVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendorName.trim() || !onAddVendor) return;

    triggerHaptic('success');
    const newVendor: MarketplaceVendor = {
      id: 'vnd-' + Date.now(),
      name: newVendorName.trim(),
      category: 'CEMENT_AND_AGGREGATES',
      city: newVendorLocation.trim() || 'Central Materials Depot',
      address: newVendorLocation.trim() || 'Building Materials Depot, Nigeria',
      coordinates: { lat: 9.0765, lng: 7.3986 },
      distanceKm: 12,
      phone: newVendorPhone.trim() || '+234 800 000 0000',
      whatsapp: newVendorPhone.trim() || '+234 800 000 0000',
      rating: 5.0,
      reviewCount: 1,
      aspectScores: { quality: 5.0, deliverySpeed: 4.8, communication: 4.9, value: 4.9 },
      isVerified: true,
      deliveryRadiusKm: 50,
      minOrderValueNgn: 100000,
      openingHours: '7:00 AM - 6:00 PM',
      logo: '',
    };

    onAddVendor(newVendor);
    setShowAddVendorModal(false);
    setNewVendorName('');
    confetti({ particleCount: 30, spread: 40 });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 p-6 rounded-3xl border border-emerald-800/40 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold mb-1 uppercase tracking-wider">
              <Store className="w-4 h-4" />
              <span>Direct Building Materials & Depot Procurement</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Nigerian Building Materials Catalog & Requisitions
            </h1>
            <p className="text-xs text-emerald-200/80 mt-1 max-w-2xl">
              Procure certified aggregates, cement, TMT rebar, sandcrete blocks, and electrical conduit directly from registered depots with automated VAT and WHT calculation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setShowAddProductModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>+ Add Material</span>
            </button>
            <button
              onClick={() => setActiveTab('CART')}
              className="px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer relative"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Procurement Cart</span>
              {cart.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-slate-950 text-white text-[11px] font-mono flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search & Distance Radius Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-4 border-t border-emerald-800/40">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search materials, Dangote Cement, Tiger Rebar, sandcrete blocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-emerald-950/60 border border-emerald-800/60 rounded-xl text-xs text-white placeholder-emerald-300/50 focus:outline-none focus:ring-1 focus:ring-emerald-400"
            />
          </div>

          <div className="flex items-center gap-3 bg-emerald-950/60 border border-emerald-800/60 px-3 py-2 rounded-xl text-xs">
            <span className="text-emerald-300 font-semibold whitespace-nowrap">Radius:</span>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={maxDistanceKm}
              onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
            <span className="text-emerald-400 font-mono font-bold whitespace-nowrap">
              &le; {maxDistanceKm} km
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 text-xs overflow-x-auto">
        <div className="flex items-center gap-4 min-w-max">
          <button
            onClick={() => setActiveTab('BROWSE')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'BROWSE'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Catalog Products ({filteredProducts.length})
          </button>
          <button
            onClick={() => setActiveTab('VENDORS')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'VENDORS'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Verified Vendors ({vendors.length})
          </button>
          <button
            onClick={() => setActiveTab('CART')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'CART'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Procurement Cart ({cart.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('ORDERS')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'ORDERS'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Purchase Orders ({purchaseOrders.length})
          </button>
          <button
            onClick={() => setActiveTab('RADAR')}
            className={`pb-3 font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'RADAR'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Truck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Live Dispatch GPS Radar</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Product Catalog */}
      {activeTab === 'BROWSE' && (
        <div className="space-y-4">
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

          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200 space-y-3">
              <Package className="w-10 h-10 text-slate-300 mx-auto" />
              <div>
                <h3 className="font-bold text-sm text-slate-800">No Building Materials in Catalog</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Add materials from your local suppliers, batching plants, and timber depots.
                </p>
              </div>
              <button
                onClick={() => setShowAddProductModal(true)}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                + Add First Material Item
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between hover:shadow-xs transition-shadow"
                >
                  <div>
                    <div className="relative h-36 bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center text-amber-400 space-y-1">
                          <Package className="w-10 h-10 mx-auto opacity-80" />
                          <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-300">
                            {prod.category.replace(/_/g, ' ')}
                          </div>
                        </div>
                      )}

                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                        <MapPin className="w-3 h-3 text-emerald-400" />
                        <span>{prod.vendorName}</span>
                      </div>

                      <div className="absolute top-2.5 right-2.5 bg-emerald-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-md uppercase">
                        In Stock ({prod.availableStock})
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">{prod.brand}</span>
                        <span className="flex items-center gap-1 text-amber-600 font-bold">
                          <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                          {prod.rating}
                        </span>
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{prod.name}</h3>

                      <div className="pt-2 flex items-baseline justify-between">
                        <div>
                          <span className="text-lg font-bold text-slate-900 font-mono">
                            {formatNgn(prod.pricePerUnit)}
                          </span>
                          <span className="text-xs text-slate-500 ml-1">/ {prod.unit}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Bulk: {formatNgn(prod.bulkTiers[0]?.pricePerUnit || prod.pricePerUnit)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      onClick={() => addToCart(prod)}
                      className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Add to Requisition Cart</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Verified Vendors */}
      {activeTab === 'VENDORS' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowAddVendorModal(true)}
              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-amber-400" />
              <span>+ Register Vendor Depot</span>
            </button>
          </div>

          {vendors.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-2">
              <Store className="w-8 h-8 mx-auto text-slate-400" />
              <p>No vendor depots registered yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vendors.map((vendor) => (
                <div
                  key={vendor.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold flex items-center justify-center text-sm">
                        {vendor.name.charAt(0)}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        {vendor.isVerified ? 'VERIFIED VENDOR' : 'REGISTERED'}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{vendor.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {vendor.address}, {vendor.city}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600 flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono">{vendor.phone}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedVendorForRadar(vendor);
                      setActiveTab('RADAR');
                    }}
                    className="w-full py-2 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Track Logistics Dispatch</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Cart */}
      {activeTab === 'CART' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4 lg:col-span-2">
            <h3 className="font-bold text-sm text-slate-900">Procurement Requisition Items</h3>

            {cart.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <div key={item.product.id} className="py-3.5 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                        <Package className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{item.product.name}</h4>
                        <div className="text-[11px] text-slate-500">
                          {item.product.vendorName} • {formatNgn(item.product.pricePerUnit)} / {item.product.unit}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateCartQty(item.product.id, -10)}
                          className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 font-mono font-bold text-slate-900">{item.quantity}</span>
                        <button
                          onClick={() => updateCartQty(item.product.id, 10)}
                          className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono font-bold text-slate-900 w-24 text-right">
                        {formatNgn(item.product.pricePerUnit * item.quantity)}
                      </span>

                      <button
                        onClick={() => updateCartQty(item.product.id, -99999)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 border border-dashed border-slate-200 rounded-xl">
                <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Your procurement cart is empty</p>
                <button
                  onClick={() => setActiveTab('BROWSE')}
                  className="mt-3 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  Browse Building Materials
                </button>
              </div>
            )}
          </div>

          {/* Cart Summary & PO Generator */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4 lg:col-span-1 text-xs">
            <h3 className="font-bold text-sm text-slate-900">Purchase Order Summary</h3>

            <div className="space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Material Subtotal:</span>
                <span className="font-mono font-semibold text-slate-900">{formatNgn(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>7.5% Nigerian VAT:</span>
                <span className="font-mono font-semibold text-slate-900">{formatNgn(cartVat)}</span>
              </div>
              <div className="flex justify-between">
                <span>Flatbed Logistics & Haulage:</span>
                <span className="font-mono font-semibold text-slate-900">{formatNgn(cartDelivery)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Requisition:</span>
                <span className="font-mono text-emerald-700">{formatNgn(cartGrandTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutPO}
              disabled={cart.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Issue Approved Purchase Order (PO)</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Purchase Orders */}
      {activeTab === 'ORDERS' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          {purchaseOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 space-y-2">
              <Package className="w-8 h-8 mx-auto text-slate-300" />
              <p>No Purchase Orders (POs) generated yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <tr>
                    <th className="py-3 px-4">PO Number</th>
                    <th className="py-3 px-3">Vendor / Depot</th>
                    <th className="py-3 px-3">Order Items</th>
                    <th className="py-3 px-3">Total Amount</th>
                    <th className="py-3 px-3">Estimated Delivery</th>
                    <th className="py-3 px-4 text-right">PO Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchaseOrders.map((po) => (
                    <tr key={po.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">{po.orderNumber}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">{po.vendorName}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {po.items.map((it, i) => (
                          <div key={i} className="truncate max-w-xs">
                            {it.quantity} {it.unit} • {it.productName}
                          </div>
                        ))}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-700">{formatNgn(po.grandTotal)}</td>
                      <td className="py-3 px-3 font-mono text-slate-600">{po.estimatedDeliveryDate}</td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                          {po.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Live Dispatch GPS Radar */}
      {activeTab === 'RADAR' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Live Logistics & Delivery GPS Dispatch Radar</h3>
              <p className="text-xs text-slate-500">
                Tracking flatbed articulated shipment from{' '}
                {selectedVendorForRadar?.name || 'Central Batching Depot'} to Job Site.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Live Transponder Active
            </span>
          </div>

          <div className="relative w-full h-80 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center p-4">
            <svg className="w-full h-full" viewBox="0 0 600 300">
              <path
                d="M 80 180 Q 200 120, 360 160 T 520 80"
                className="stroke-slate-700 stroke-8 fill-none stroke-linecap-round"
              />
              <path
                d="M 80 180 Q 200 120, 360 160 T 520 80"
                className="stroke-emerald-400 stroke-2 fill-none stroke-dasharray-4"
              />

              <circle cx="80" cy="180" r="10" className="fill-slate-800 stroke-emerald-400 stroke-2" />
              <text x="50" y="215" className="fill-slate-300 font-sans text-[11px] font-bold">
                Depot: {selectedVendorForRadar?.city || 'Central Vendor Depot'}
              </text>

              <circle cx="340" cy="155" r="12" className="fill-emerald-500 stroke-slate-950 stroke-2 animate-pulse" />
              <text x="310" y="135" className="fill-amber-300 font-mono text-[11px] font-bold">
                Truck LAG-892-XA (In Transit)
              </text>

              <circle cx="520" cy="80" r="10" className="fill-slate-800 stroke-amber-400 stroke-2" />
              <text x="470" y="60" className="fill-amber-300 font-sans text-[11px] font-bold">
                Job Site (Active)
              </text>
            </svg>

            <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-xs p-3 rounded-xl border border-slate-800 text-xs text-slate-200 space-y-1">
              <div className="font-bold text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>30-Tonne Flatbed Delivery</span>
              </div>
              <div className="text-[11px] text-slate-400">
                ETA: 45 Mins • Driver: Tunde Alabi (+234 802 334 1199)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">+ Add Material to Catalog</h3>
              <button onClick={() => setShowAddProductModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Material / Product Name *</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Dangote 3X Portland Cement 42.5R"
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value as any)}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="CEMENT_AND_AGGREGATES">Cement & Aggregates</option>
                    <option value="STEEL_AND_REBAR">Steel & Rebar</option>
                    <option value="BLOCKS_AND_PAVERS">Blocks & Pavers</option>
                    <option value="ELECTRICAL_AND_LIGHTING">Electrical</option>
                    <option value="PLUMBING_AND_SANITARY">Plumbing</option>
                    <option value="FINISHES_AND_TILES">Finishes & Tiles</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Brand / Spec</label>
                  <input
                    type="text"
                    value={newProdBrand}
                    onChange={(e) => setNewProdBrand(e.target.value)}
                    placeholder="e.g. Dangote"
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700">Price (₦ NGN)</label>
                  <input
                    type="number"
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Unit of Measurement</label>
                  <input
                    type="text"
                    value={newProdUnit}
                    onChange={(e) => setNewProdUnit(e.target.value)}
                    placeholder="e.g. 50kg Bag / Tonne"
                    className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                Save Material to Catalog
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Vendor Modal */}
      {showAddVendorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">+ Register Vendor / Depot</h3>
              <button onClick={() => setShowAddVendorModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVendor} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Vendor / Company Name *</label>
                <input
                  type="text"
                  required
                  value={newVendorName}
                  onChange={(e) => setNewVendorName(e.target.value)}
                  placeholder="e.g. Lekki Building Materials Depot Ltd"
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Location / Depot Address</label>
                <input
                  type="text"
                  value={newVendorLocation}
                  onChange={(e) => setNewVendorLocation(e.target.value)}
                  placeholder="e.g. Plot 14, Commercial District, Airport Road"
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700">Phone Contact</label>
                <input
                  type="tel"
                  value={newVendorPhone}
                  onChange={(e) => setNewVendorPhone(e.target.value)}
                  placeholder="+234 803 000 0000"
                  className="w-full mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                Register Vendor
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
