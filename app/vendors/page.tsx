"use client";
import { useState } from "react";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";
import type { Vendor } from "@/lib/store";

type VendorForm = Omit<Vendor, "id" | "createdAt">;
const emptyForm: VendorForm = { name: "", contact: "", email: "", phone: "", category: "", status: "active", rating: 5 };

export default function VendorsPage() {
  const { data, addVendor, updateVendor, deleteVendor } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<VendorForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);

  const filtered = data.vendors.filter(v =>
    !search || v.name.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    if (editing) {
      updateVendor(editing, form);
      setEditing(null);
    } else {
      addVendor(form);
    }
    setForm(emptyForm);
    setShowModal(false);
  };

  const openEdit = (v: Vendor) => {
    setForm({ name: v.name, contact: v.contact, email: v.email, phone: v.phone, category: v.category, status: v.status, rating: v.rating });
    setEditing(v.id);
    setShowModal(true);
  };

  const CATEGORIES = ["Raw Material", "Tooling", "Consumables", "Sub-contracting", "Hardware", "Packaging", "Services"];

  return (
    <AppShell title="Vendor Management" action={<button className="btn btn-primary" onClick={() => { setForm(emptyForm); setEditing(null); setShowModal(true); }}>+ Add Vendor</button>}>
      <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center" }}>
        <input className="input" placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 260 }} />
        <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontSize: 13 }}>{filtered.length} vendors</span>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "var(--success)" }}>{data.vendors.filter(v => v.status === "active").length}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>ACTIVE VENDORS</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "var(--warning)" }}>{data.vendors.filter(v => v.status === "inactive").length}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>INACTIVE</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: "var(--danger)" }}>{data.vendors.filter(v => v.status === "blacklisted").length}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>BLACKLISTED</div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vendor Name</th>
              <th>Contact</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Category</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>No vendors yet. Add your first vendor.</td></tr>
            ) : filtered.map(v => (
              <tr key={v.id}>
                <td style={{ fontWeight: 600 }}>{v.name}</td>
                <td style={{ color: "var(--text-muted)" }}>{v.contact || "—"}</td>
                <td style={{ color: "var(--text-muted)" }}>{v.email || "—"}</td>
                <td style={{ color: "var(--text-muted)" }}>{v.phone || "—"}</td>
                <td><span style={{ background: "var(--accent2-dim)", color: "var(--accent2)", padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>{v.category || "—"}</span></td>
                <td>
                  <span style={{ color: "var(--warning)" }}>{"★".repeat(v.rating)}{"☆".repeat(5 - v.rating)}</span>
                </td>
                <td>
                  <span className={`badge ${v.status === "active" ? "status-active" : v.status === "blacklisted" ? "status-danger" : "status-pending"}`}>{v.status}</span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => openEdit(v)}>Edit</button>
                    {v.status === "active" && (
                      <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px", color: "var(--danger)" }} onClick={() => updateVendor(v.id, { status: "blacklisted" })}>Block</button>
                    )}
                    {v.status !== "active" && (
                      <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px", color: "var(--success)" }} onClick={() => updateVendor(v.id, { status: "active" })}>Activate</button>
                    )}
                    <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px", color: "var(--danger)" }} onClick={() => deleteVendor(v.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{editing ? "Edit Vendor" : "Add New Vendor"}</h3>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Vendor Name *</label>
                <input className="input" placeholder="Company name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Contact Person</label>
                <input className="input" placeholder="Name" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Phone</label>
                <input className="input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="vendor@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Rating (1-5)</label>
                <select className="input" value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}>
                  {[1,2,3,4,5].map(r => <option key={r} value={r}>{"★".repeat(r)} ({r})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Vendor["status"] })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="blacklisted">Blacklisted</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={!form.name.trim()}>
                {editing ? "Update Vendor" : "Add Vendor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
