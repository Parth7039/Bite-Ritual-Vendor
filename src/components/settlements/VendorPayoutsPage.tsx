"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { Wallet, RefreshCw, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";
import {
  payoutStatuses,
  getVendorPayoutBalances,
  getVendorPayouts,
  getVendorPayoutById,
  getPayoutError,
  type PayoutStatus,
  type PayoutStatusFilter,
  type PayoutBalanceSummary,
  type VendorPayoutListResponse,
  type VendorPayoutDetail,
} from "@/services/vendorPayoutService";

const card = "rounded-2xl border border-[#E7E5DC] bg-white p-5 sm:p-7";
const button = "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E5DC] bg-white px-4 py-2.5 text-sm font-medium text-[#164E41] hover:bg-[#F7F4EC] disabled:opacity-40";
const cell = "px-4 py-3 text-sm text-[#292D29]";
const head = "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-gray-500";

function money(paise: number) {
  return Number.isSafeInteger(paise) && paise >= 0
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(paise / 100)
    : "Requires review";
}
function date(value: string | null | undefined) {
  if (!value) return "—";
  const time = new Date(value);
  if (!Number.isFinite(time.getTime())) return "—";
  return time.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
const statuses: Record<PayoutStatus, { label: string; color: string }> = {
  prepared: { label: "Prepared", color: "bg-amber-100 text-amber-800" },
  transfer_in_progress: { label: "Transfer in progress", color: "bg-blue-100 text-blue-800" },
  paid: { label: "Paid", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-800" },
};
function Status({ status }: { status: PayoutStatus }) {
  const config = statuses[status];
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${config?.color ?? "bg-gray-100 text-gray-800"}`}>{config?.label ?? "Requires review"}</span>;
}
function ErrorState({ message }: { message: string }) {
  return <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertCircle size={17} className="shrink-0" />{message}</div>;
}
function Loading({ label }: { label: string }) {
  return <p role="status" className="py-10 text-center text-sm text-gray-500">{label}</p>;
}

// Parent keys each request by query and refresh version. Aborted or stale
// requests are unable to overwrite the currently selected settlement.
function useRequest<T>(request: (signal: AbortSignal) => Promise<T>) {
  const requestRef = useRef(request);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    requestRef.current(controller.signal).then((response) => {
      if (!controller.signal.aborted) setData(response);
    }).catch((err: unknown) => {
      if (!controller.signal.aborted) setError(getPayoutError(err));
    });
    return () => controller.abort();
  }, []);
  return { data, error };
}
function Balances() {
  const { data, error } = useRequest<PayoutBalanceSummary>(getVendorPayoutBalances);
  if (error) return <ErrorState message={error} />;
  if (!data) return <Loading label="Loading your earnings balances..." />;
  const cards = [
    { label: "Available for settlement", amount: data.availableEarningsPaise, caption: "Eligible and not reserved", featured: true },
    { label: "Reserved", amount: data.reservedEarningsPaise, caption: "Prepared or in progress" },
    { label: "Paid", amount: data.paidEarningsPaise, caption: "Recorded verified payouts" },
    { label: "Awaiting collection", amount: data.pendingCollectionPaise, caption: "Payment not yet confirmed" },
  ];
  return <div className="space-y-3">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((tile) => <div key={tile.label} className={`rounded-2xl border p-5 ${tile.featured ? "border-[#164E41] bg-[#164E41] text-white" : "border-[#E7E5DC] bg-white text-[#292D29]"}`}>
        <p className="text-sm font-medium">{tile.label}</p>
        <p className="mt-3 break-words text-2xl font-semibold tabular-nums">{money(tile.amount)}</p>
        <p className={`mt-2 text-xs ${tile.featured ? "text-[#D9E5D5]" : "text-gray-500"}`}>{tile.caption}</p>
      </div>)}
    </div>
    {data.reconciliationRequiredPaise > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Earnings requiring administrative review: <strong>{money(data.reconciliationRequiredPaise)}</strong>. These are not available for a payout.</div>}
    <p className="text-xs text-gray-500">Balances reflect the earnings ledger. Available does not mean a transfer has been scheduled.</p>
  </div>;
}
function History({ status, page, onPage, onOpen }: {
  status: PayoutStatusFilter; page: number; onPage: (page: number) => void; onOpen: (id: string) => void;
}) {
  const { data, error } = useRequest<VendorPayoutListResponse>((signal) => getVendorPayouts(status, page, signal));
  if (error) return <ErrorState message={error} />;
  if (!data) return <Loading label="Loading settlement history..." />;
  return <>
    {data.settlements.length === 0 ? <div className="rounded-xl bg-[#F7F4EC] px-6 py-12 text-center">
      <Wallet className="mx-auto text-[#164E41]" size={26} /><p className="mt-3 font-medium">No settlements found</p><p className="mt-1 text-sm text-gray-500">Your settlements will appear here once prepared by Bite Ritual.</p>
    </div> :
      <div className="overflow-x-auto rounded-xl border border-[#E7E5DC]">
        <table className="w-full min-w-[640px]">
          <thead className="bg-[#F7F4EC]"><tr>{["Settlement", "Vendor amount", "Status", "Prepared (IST)", "Paid (IST)", "Details"].map((label) => <th key={label} scope="col" className={head}>{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#E7E5DC]">{data.settlements.map((row) => <tr key={row.id}>
            <td className={cell}><p className="font-semibold">{row.settlementNumber}</p><p className="mt-1 text-xs text-gray-500">{row.itemCount} earnings</p></td>
            <td className={`${cell} font-semibold tabular-nums`}>{money(row.vendorAmountPaise)}</td>
            <td className={cell}><Status status={row.status} /></td>
            <td className={cell}>{date(row.preparedAt)}</td><td className={cell}>{date(row.paidAt)}</td>
            <td className={cell}><button type="button" className={button} onClick={() => onOpen(row.id)}>View</button></td>
          </tr>)}</tbody>
        </table>
      </div>}
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
      <span>{data.pagination.totalItems} settlements · Page {data.pagination.currentPage} of {data.pagination.totalPages}</span>
      <div className="flex gap-2">
        <button type="button" className={button} disabled={!data.pagination.hasPreviousPage} onClick={() => onPage(page - 1)}><ArrowLeft size={14} /> Previous</button>
        <button type="button" className={button} disabled={!data.pagination.hasNextPage} onClick={() => onPage(page + 1)}>Next <ArrowRight size={14} /></button>
      </div>
    </div>
  </>;
}
function Detail({ id }: { id: string }) {
  const { data, error } = useRequest<VendorPayoutDetail>((signal) => getVendorPayoutById(id, signal));
  if (error) return <ErrorState message={error} />;
  if (!data) return <Loading label="Loading settlement details..." />;
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-xl font-semibold text-[#164E41]">{data.settlementNumber}</h3><Status status={data.status} /></div>
    <div className="grid gap-3 sm:grid-cols-3">
      {[
        { label: "Gross merchandise", amount: data.grossAmountPaise },
        { label: "Platform commission", amount: data.commissionAmountPaise },
        { label: "Vendor amount", amount: data.vendorAmountPaise },
      ].map((tile) => <div className="rounded-xl bg-[#F7F4EC] p-4" key={tile.label}><p className="text-xs text-gray-600">{tile.label}</p><p className="mt-2 text-xl font-semibold text-[#164E41]">{money(tile.amount)}</p></div>)}
    </div>
    <dl className="grid gap-3 rounded-xl border border-[#E7E5DC] p-4 sm:grid-cols-2">
      {[["Prepared", data.preparedAt], ["Transfer intent", data.transferStartedAt], ["Paid", data.paidAt], ["Cancelled", data.cancelledAt]].map(([label, value]) => <div key={label}><dt className="text-xs text-gray-500">{label} (IST)</dt><dd className="mt-1 text-sm">{date(value)}</dd></div>)}
    </dl>
    {data.status === "transfer_in_progress" && <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800">Bite Ritual has recorded transfer intent. This does not confirm receipt of money.</p>}
    {data.status === "cancelled" && <p className="rounded-xl bg-[#F7F4EC] p-3 text-sm text-gray-700">This settlement was cancelled. Review current available earnings for the latest balance.</p>}
    <div><h3 className="mb-3 font-semibold">Included earnings ({data.items.length})</h3>
      <div className="overflow-x-auto rounded-xl border border-[#E7E5DC]">
        <table className="w-full min-w-[600px]">
          <thead className="bg-[#F7F4EC]"><tr>{["Fulfillment", "Eligible (IST)", "Gross", "Commission", "Vendor share"].map((label) => <th scope="col" key={label} className={head}>{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-[#E7E5DC]">{data.items.map((row) => <tr key={row.earningId}>
            <td className={cell}><Link href={`/orders/${row.fulfillmentId}`} className="font-mono text-xs text-[#164E41] hover:underline">{row.fulfillmentId}</Link></td>
            <td className={cell}>{date(row.eligibleAt)}</td><td className={cell}>{money(row.grossAmountPaise)}</td><td className={cell}>{money(row.commissionAmountPaise)}</td><td className={`${cell} font-semibold`}>{money(row.vendorAmountPaise)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>
  </div>;
}
export default function VendorPayoutsPage() {
  const [status, setStatus] = useState<PayoutStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState("");
  const [refresh, setRefresh] = useState(0);

  return <div className="space-y-6 text-[#292D29]">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D9E5D5] text-[#164E41]"><Wallet size={24} /></div>
        <div><h1 className="text-2xl font-semibold tracking-tight">Payouts</h1><p className="mt-1 text-sm text-gray-600">Track your available earnings and recorded settlements.</p></div>
      </div>
      <div className="flex gap-2"><Link href="/earnings" className={button}>Earnings</Link><button type="button" className={button} onClick={() => setRefresh((version) => version + 1)}><RefreshCw size={16} /> Refresh</button></div>
    </div>
    <Balances key={refresh} />
    <section className={card}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Settlement history</h2>
        <label className="flex items-center gap-2 text-sm">Status
          <select className="rounded-xl border border-[#E7E5DC] bg-white px-3 py-2.5 text-sm" value={status} onChange={(event) => { setStatus(event.target.value as PayoutStatusFilter); setPage(1); setDetailId(""); }}>
            <option value="all">All statuses</option>{payoutStatuses.map((value) => <option key={value} value={value}>{statuses[value].label}</option>)}
          </select>
        </label>
      </div>
      <History key={`${status}:${page}:${refresh}`} status={status} page={page} onPage={(next) => { setPage(next); setDetailId(""); }} onOpen={setDetailId} />
    </section>
    {detailId && <section className={card}>
      <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Settlement details</h2><button type="button" className={button} onClick={() => setDetailId("")}>Close</button></div>
      <Detail key={`${detailId}:${refresh}`} id={detailId} />
    </section>}
  </div>;
}
