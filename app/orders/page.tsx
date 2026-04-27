"use client";
import { useState } from "react";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";
import type { VendorOrder } from "@/lib/store";

type OrderForm = Omit<VendorOrder, "id" | "createdAt" | "vendorName">;
const emptyForm: OrderForm = {
  vendorId: "", material: "", quantity: 1, unit: "pcs",
  expectedDate: "", status: "pending", amount: 0, notes: "",
};

const STATUS_FLOW: VendorOrder["status"][] = ["pending", "confirmed", "shipped", "delivered"];

export default function OrdersPage() {
  const { data, addVendorOrder, updateVendorOrder, deleteVendorOrder } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<OrderForm>(emptyForm);
  const [filter, setFilter] = useState("all");

  const filtered = data.vendorOrders.filter(o => filter === "all" || o.status === filter);

  const handleSubmit = () => {
    if (!form.vendorId || !form.material || !form.expectedDate) return;
    const vendor = data.vendors.find(v => v.id === form.vendorId);
    addVendorOrder({ ...form, vendorName: vendor?.name || "" });
    setForm(emptyForm);
    setShowModal(false);
  };

  const advanceStatus = (order: VendorOrder) => {
    const idx = STATUS_FLOW.indexOf(order.status);
    if (idx < STATUS_FLOW.length - 1) {
      updateVendorOrder(order.id, { status: STATUS_FLOW[idx + 1] });
    }
  };

  const totalValue = data.vendorOrders.reduce((s, o) => s + (o.amount || 0), 0);
  const pendingCount = data.vendorOrders.filter(o => o.status === "pending").length;
  const overdueCount = data.vendorOrders.filter(o => new Date(o.expectedDate) < new Date() && !["delivered", "cancelled"].includes(o.status)).length;

  return (
    <AppShell title="Vendor Orders" action={<button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Place Order</button>}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent2)" }}>{data.vendorOrders.length}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Total Orders</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--warning)" }}>{pendingCount}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Pending</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--danger)" }}>{overdueCount}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Overdue</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "var(--success)" }}>₹{totalValue.toLocaleString()}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Total Value</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "pending", "confirmed", "shipped", "delivered", "cancelled"].map(f => (
          <button key={f} className={`btn ${filter === f ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Material</th>
              <th>Qty</th>
              <th>Amount</th>
              <th>Expected Date</th>
              <th>Status</th>
              <th>Notes</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>No orders found.</td></tr>
            ) : filtered.map(order => {
              const overdue = new Date(order.expectedDate) < new Date() && !["delivered", "cancelled"].includes(order.status);
              const canAdvance = STATUS_FLOW.includes(order.status) && order.status !== "delivered";
              return (
                <tr key={order.id}>
                  <td style={{ fontWeight: 600 }}>{order.vendorName}</td>
                  <td>{order.material}</td>
                  <td style={{ color: "var(--text-muted)" }}>{order.quantity} {order.unit}</td>
                  <td style={{ color: "var(--success)", fontWeight: 500 }}>₹{order.amount.toLocaleString()}</td>
                  <td>
                    <span style={{ color: overdue ? "var(--danger)" : "var(--text-muted)", fontSize: 12, fontWeight: overdue ? 600 : 400 }}>
                      {overdue ? "⚠️ " : ""}{new Date(order.expectedDate).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      order.status === "delivered" ? "status-done" :
                      order.status === "shipped" ? "status-active" :
                      order.status === "cancelled" ? "status-danger" : "status-pending"
                    }`}>{order.status}</span>
                  </td>
                  <td style={{ color: "var(--text-muted)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{order.notes || "—"}</td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      {canAdvance && (
                        <button className="btn btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => advanceStatus(order)}>
                          {order.status === "pending" ? "Confirm" : order.status === "confirmed" ? "Shipped" : "Delivered"} →
                        </button>
                      )}
                      {order.status !== "cancelled" && order.status !== "delivered" && (
                        <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px", color: "var(--danger)" }} onClick={() => updateVendorOrder(order.id, { status: "cancelled" })}>Cancel</button>
                      )}
                      <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px", color: "var(--danger)" }} onClick={() => deleteVendorOrder(order.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Place Vendor Order</h3>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowModal(false)}>✕</button>
            </div>

            {data.vendors.length === 0 && (
              <div style={{ background: "var(--accent-dim)", border: "1px solid rgba(249,115,22,0.3)", borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>
                ⚠️ No vendors added yet. Go to Vendors to add vendors first.
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Vendor *</label>
                <select className="input" value={form.vendorId} onChange={e => setForm({ ...form, vendorId: e.target.value })}>
                  <option value="">Select vendor</option>
                  {data.vendors.filter(v => v.status === "active").map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Material / Item *</label>
                <input className="input" placeholder="e.g. EN8 Round Bar, M10 Bolts" value={form.material} onChange={e => setForm({ ...form, material: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Quantity</label>
                <input className="input" type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="label">Unit</label>
                <select className="input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {["pcs", "kg", "m", "litre", "box", "set", "nos"].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Amount (₹)</label>
                <input className="input" type="number" min="0" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="label">Expected Delivery *</label>
                <input className="input" type="date" value={form.expectedDate} onChange={e => setForm({ ...form, expectedDate: e.target.value })} />
              </div>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Notes</label>
                <input className="input" placeholder="Special instructions..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={!form.vendorId || !form.material || !form.expectedDate}>
                Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
