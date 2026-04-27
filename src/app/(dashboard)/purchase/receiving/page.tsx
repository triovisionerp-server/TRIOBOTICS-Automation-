'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Truck,
  PackageCheck,
  CheckCircle,
  AlertTriangle,
  Search,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import {
  subscribeToPOs,
  createGRN,
  updateMaterialStock,
  formatCurrency,
  PurchaseOrder,
  GoodsReceipt,
  GRNItem,
} from '@/lib/services/integratedProcurementService';

interface QuantityMap {
  [materialId: string]: number;
}

function getCurrentUser() {
  if (typeof window === 'undefined') return { id: 'system', name: 'System User' };
  const stored = localStorage.getItem('currentUser');
  if (!stored) return { id: 'system', name: 'System User' };
  try {
    const user = JSON.parse(stored);
    return { id: user.uid || user.id || 'system', name: user.name || user.displayName || 'System User' };
  } catch {
    return { id: 'system', name: 'System User' };
  }
}

export default function PurchaseReceivingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const poIdFromQuery = searchParams.get('poId') || '';

  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(poIdFromQuery);
  const [acceptedQuantities, setAcceptedQuantities] = useState<QuantityMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToPOs((data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (poIdFromQuery) {
      setSelectedOrderId(poIdFromQuery);
    }
  }, [poIdFromQuery]);

  const selectableOrders = useMemo(
    () => orders.filter((order) => ['approved', 'ordered', 'partially_received'].includes(order.status)),
    [orders]
  );

  const selectedOrder = useMemo(
    () => selectableOrders.find((order) => order.id === selectedOrderId) ?? selectableOrders[0] ?? null,
    [selectableOrders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrder) {
      setAcceptedQuantities({});
      return;
    }
    const initial: QuantityMap = {};
    selectedOrder.items?.forEach((item) => {
      const pending = item.pendingQty ?? Math.max(0, item.quantity - (item.receivedQty || 0));
      initial[item.materialId] = pending;
    });
    setAcceptedQuantities(initial);
  }, [selectedOrder]);

  const filteredOrders = useMemo(() => {
    if (!searchTerm.trim()) return selectableOrders;
    const lower = searchTerm.toLowerCase();
    return selectableOrders.filter((order) =>
      order.poNumber.toLowerCase().includes(lower) ||
      order.vendorName?.toLowerCase().includes(lower)
    );
  }, [selectableOrders, searchTerm]);

  const pendingTotal = useMemo(() => {
    if (!selectedOrder) return 0;
    return selectedOrder.items.reduce((sum, item) => sum + (item.pendingQty ?? Math.max(0, item.quantity - (item.receivedQty || 0))), 0);
  }, [selectedOrder]);

  const acceptedTotal = useMemo(() => {
    return selectedOrder?.items.reduce((sum, item) => {
      const qty = acceptedQuantities[item.materialId] ?? 0;
      return sum + qty;
    }, 0) ?? 0;
  }, [selectedOrder, acceptedQuantities]);

  const handleQuantityChange = (materialId: string, value: number) => {
    setAcceptedQuantities((prev) => ({
      ...prev,
      [materialId]: Math.max(0, value),
    }));
  };

  const handleCreateGRN = async () => {
    if (!selectedOrder) return;
    const user = getCurrentUser();

    const grnItems: GRNItem[] = selectedOrder.items.map((item) => {
      const acceptedQty = Math.min(item.pendingQty ?? Math.max(0, item.quantity - (item.receivedQty || 0)), acceptedQuantities[item.materialId] ?? 0);
      return {
        materialId: item.materialId,
        materialCode: item.materialCode,
        materialName: item.materialName,
        orderedQty: item.quantity,
        receivedQty: acceptedQty,
        acceptedQty,
        rejectedQty: Math.max(0, (item.pendingQty ?? Math.max(0, item.quantity - (item.receivedQty || 0))) - acceptedQty),
        unit: item.unit,
        unitPrice: item.unitPrice,
        totalValue: acceptedQty * item.unitPrice,
        qualityStatus: acceptedQty > 0 ? 'passed' : 'pending',
        remarks: '',
      };
    }).filter((item) => item.acceptedQty > 0);

    if (grnItems.length === 0) {
      alert('Enter at least one accepted quantity to receive.');
      return;
    }

    setSaving(true);
    try {
      const grnPayload = {
        poId: selectedOrder.id,
        poNumber: selectedOrder.poNumber,
        vendorId: selectedOrder.vendorId,
        vendorName: selectedOrder.vendorName,
        items: grnItems,
        totalReceivedValue: grnItems.reduce((sum, item) => sum + item.totalValue, 0),
        receivedBy: user.id,
        receivedByName: user.name,
        receivedAt: new Date().toISOString(),
        status: 'pending',
      };

      const grnId = await createGRN(grnPayload as Omit<GoodsReceipt, 'id' | 'grnNumber'>);
      await updateMaterialStock({ id: grnId, items: grnItems } as GoodsReceipt);
      setMessage(`Goods receipt created for ${selectedOrder.poNumber}. Stock updated.`);
      setTimeout(() => setMessage(null), 5000);
      router.push('/purchase/incoming');
    } catch (error) {
      console.error(error);
      alert('Failed to receive goods. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Receive Goods & Create GRN</h1>
            <p className="text-zinc-400 mt-2">Pick an ordered purchase order and record the accepted receipt quantities.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push('/purchase/incoming')}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Incoming
            </button>
            <button
              onClick={() => router.push('/purchase')}
              className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 px-5 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
            >
              Open Purchase Dashboard
            </button>
          </div>
        </div>

        {message && (
          <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
            <strong>Success:</strong> {message}
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
          <div className="space-y-4 rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-zinc-400">Select PO</p>
                <h2 className="text-xl font-semibold text-white">Ordered Purchase Orders</h2>
              </div>
              <RefreshCw className="w-5 h-5 text-zinc-500 animate-spin" />
            </div>

            <div className="rounded-2xl border border-white/10 bg-zinc-950/50 p-3">
              <div className="flex items-center gap-2 rounded-2xl bg-zinc-900/80 px-3 py-2">
                <Search className="w-4 h-4 text-zinc-500" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Filter POs..."
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
                />
              </div>

              <div className="mt-4 space-y-3">
                {loading ? (
                  <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-6 text-center text-zinc-500">
                    Loading purchase orders...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-zinc-900/80 p-6 text-center text-zinc-500">
                    No ordered purchase orders found.
                  </div>
                ) : (
                  filteredOrders.map((order) => (
                    <button
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                        router.push(`/purchase/receiving?poId=${order.id}`);
                      }}
                      className={`w-full rounded-3xl border px-4 py-4 text-left transition ${selectedOrder?.id === order.id ? 'border-cyan-500/40 bg-cyan-500/10' : 'border-white/10 bg-zinc-900/70 hover:border-cyan-500/20 hover:bg-zinc-900/90'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm text-zinc-400">{order.poNumber}</p>
                          <p className="mt-1 text-white">{order.vendorName}</p>
                        </div>
                        <div className="text-right text-sm text-zinc-400">
                          <p>{order.items.length || 0} items</p>
                          <p className="mt-1">{formatCurrency(order.totalAmount || 0)}</p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6">
            {selectedOrder ? (
              <>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-zinc-400">Receiving for</p>
                    <h2 className="text-2xl font-semibold text-white">{selectedOrder.poNumber}</h2>
                    <p className="text-sm text-zinc-400">Vendor: {selectedOrder.vendorName}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-zinc-400">
                    Pending to receive: <span className="font-semibold text-white">{pendingTotal}</span>
                  </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80">
                  <div className="grid grid-cols-[1.3fr_1fr_1fr_1fr] gap-2 bg-zinc-900/90 px-4 py-3 text-xs uppercase tracking-[0.12em] text-zinc-500">
                    <span>Material</span>
                    <span>Order Qty</span>
                    <span>Pending</span>
                    <span>Accept</span>
                  </div>
                  <div className="divide-y divide-white/5">
                    {selectedOrder.items.map((item) => {
                      const pendingQty = item.pendingQty ?? Math.max(0, item.quantity - (item.receivedQty || 0));
                      const accepted = acceptedQuantities[item.materialId] ?? pendingQty;
                      return (
                        <div key={item.materialId} className="grid grid-cols-[1.3fr_1fr_1fr_1fr] gap-2 px-4 py-4 text-sm text-zinc-300 items-center">
                          <div>
                            <p className="font-semibold text-white">{item.materialName}</p>
                            <p className="text-xs text-zinc-500">{item.materialCode}</p>
                          </div>
                          <div>{item.quantity} {item.unit}</div>
                          <div>{pendingQty} {item.unit}</div>
                          <div>
                            <input
                              type="number"
                              min={0}
                              max={pendingQty}
                              value={accepted}
                              onChange={(event) => handleQuantityChange(item.materialId, Number(event.target.value))}
                              className="w-full rounded-2xl border border-white/10 bg-zinc-900/80 px-3 py-2 text-sm text-white outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-zinc-950/80 p-4">
                    <p className="text-sm text-zinc-400">Accepted Quantity</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{acceptedTotal}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-zinc-950/80 p-4">
                    <p className="text-sm text-zinc-400">Value</p>
                    <p className="mt-2 text-3xl font-semibold text-white">{formatCurrency(selectedOrder.items.reduce((sum, item) => {
                      const acceptedQty = acceptedQuantities[item.materialId] ?? 0;
                      return sum + acceptedQty * item.unitPrice;
                    }, 0))}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="rounded-3xl border border-white/10 bg-blue-500/10 p-4 text-sm text-blue-200">
                    While receiving, only enter the quantity actually accepted into stock. Rejections are recorded automatically.
                  </div>
                  <button
                    onClick={handleCreateGRN}
                    disabled={saving || acceptedTotal === 0}
                    className="inline-flex items-center justify-center rounded-3xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? 'Receiving...' : 'Create GRN & Update Stock'}
                  </button>
                </div>
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 bg-zinc-900/80 p-10 text-center text-zinc-400">
                <PackageCheck className="mx-auto mb-4 h-10 w-10 text-cyan-400" />
                <p className="text-lg font-semibold text-white">Select a purchase order to receive</p>
                <p className="mt-2">Choose an approved or ordered PO from the left panel first.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
