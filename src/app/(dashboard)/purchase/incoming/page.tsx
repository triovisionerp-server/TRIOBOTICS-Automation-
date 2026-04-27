'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Truck,
  PackageCheck,
  ArrowRight,
  Search,
  RefreshCw,
  ClipboardList,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  subscribeToPOs,
  formatCurrency,
  PurchaseOrder,
} from '@/lib/services/integratedProcurementService';

const statusLabels: Record<string, { label: string; color: string }> = {
  approved: { label: 'Approved', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  ordered: { label: 'Ordered', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  partially_received: { label: 'Partial', color: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
  received: { label: 'Received', color: 'bg-zinc-700/20 text-zinc-300 border-zinc-700/30' },
};

export default function PurchaseIncomingPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const unsub = subscribeToPOs((data) => {
      setOrders(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const incomingOrders = useMemo(
    () => orders.filter((order) => ['approved', 'ordered', 'partially_received', 'received'].includes(order.status)),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    if (!searchTerm.trim()) return incomingOrders;
    const lower = searchTerm.toLowerCase();
    return incomingOrders.filter((order) =>
      order.poNumber.toLowerCase().includes(lower) ||
      order.vendorName?.toLowerCase().includes(lower) ||
      order.vendorContact?.toLowerCase().includes(lower)
    );
  }, [incomingOrders, searchTerm]);

  const stats = useMemo(() => ({
    approved: incomingOrders.filter((o) => o.status === 'approved').length,
    ordered: incomingOrders.filter((o) => o.status === 'ordered').length,
    partial: incomingOrders.filter((o) => o.status === 'partially_received').length,
    received: incomingOrders.filter((o) => o.status === 'received').length,
    total: incomingOrders.length,
  }), [incomingOrders]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Incoming Purchase Orders</h1>
            <p className="text-zinc-400 mt-2">Track purchase orders waiting for goods receipt and stock update.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push('/purchase')}
              className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              Open Purchase Workflow
            </button>
            <button
              onClick={() => router.push('/purchase/receiving')}
              className="px-5 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-sm font-semibold text-emerald-200 hover:bg-emerald-500/20 transition"
            >
              Receive Goods
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Approved</p>
            <p className="mt-3 text-3xl font-semibold text-white">{stats.approved}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Ordered</p>
            <p className="mt-3 text-3xl font-semibold text-white">{stats.ordered}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Partial</p>
            <p className="mt-3 text-3xl font-semibold text-white">{stats.partial}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Received</p>
            <p className="mt-3 text-3xl font-semibold text-white">{stats.received}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">Total Incoming</p>
            <p className="mt-3 text-3xl font-semibold text-white">{stats.total}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-900/70 px-4 py-3">
            <Search className="w-4 h-4 text-zinc-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search PO number or vendor..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
            />
          </div>
          <div className="flex items-center gap-2 text-zinc-400 text-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-zinc-500" />
            Live orders update automatically.
          </div>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="rounded-3xl border border-white/10 bg-zinc-900/70 p-10 text-center text-zinc-400">
              <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin" />
              Loading incoming orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-zinc-900/70 p-10 text-center text-zinc-400">
              <ClipboardList className="mx-auto mb-3 h-6 w-6 text-zinc-500" />
              No incoming purchase orders found.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const status = statusLabels[order.status] || { label: order.status, color: 'bg-zinc-700/20 text-zinc-300 border-zinc-700/30' };
              const details = order.items?.length ? `${order.items.length} item${order.items.length === 1 ? '' : 's'}` : 'No items';
              const pending = order.items?.reduce((sum, item) => sum + (item.pendingQty || 0), 0) ?? 0;

              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-sm shadow-black/20"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-2xl bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-300">{order.poNumber}</div>
                        <span className={`rounded-full border px-3 py-1 text-xs font-medium ${status.color}`}>{status.label}</span>
                      </div>
                      <p className="mt-4 text-sm text-zinc-400">Vendor: <span className="text-white">{order.vendorName}</span></p>
                      <p className="text-sm text-zinc-400">Amount: <span className="text-white">{formatCurrency(order.totalAmount || 0)}</span></p>
                      <p className="text-sm text-zinc-400">Items: <span className="text-white">{details}</span> • Pending: <span className="text-white">{pending}</span></p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => router.push(`/purchase/receiving?poId=${order.id}`)}
                        className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500/15 px-4 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
                      >
                        <PackageCheck className="w-4 h-4" />
                        Receive Items
                      </button>
                      <button
                        onClick={() => router.push('/purchase')}
                        className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
                      >
                        <ArrowRight className="w-4 h-4" />
                        Open Purchase
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
