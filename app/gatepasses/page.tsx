"use client";

import { useState } from "react";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";
import type { GatePass } from "@/lib/store";

type PassItem = { name: string; quantity: number; unit: string };

const isPassOverdue = (pass: GatePass) =>
  pass.type === "returnable" &&
  Boolean(pass.expectedReturn && new Date(pass.expectedReturn) < new Date() && pass.status !== "returned");

export default function GatePassesPage() {
  const { data, addGatePass, updateGatePass, deleteGatePass } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const [vendorName, setVendorName] = useState("");
  const [passType, setPassType] = useState<GatePass["type"]>("returnable");
  const [items, setItems] = useState<PassItem[]>([{ name: "", quantity: 1, unit: "pcs" }]);
  const [sentDate, setSentDate] = useState(new Date().toISOString().split("T")[0]);
  const [expectedReturn, setExpectedReturn] = useState("");
  const [purpose, setPurpose] = useState("");
  const [authorizedBy, setAuthorizedBy] = useState("");
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [challengePass, setChallengePass] = useState<GatePass | null>(null);
  const [returnedItems, setReturnedItems] = useState<Record<number, number>>({});

  const filtered = data.gatePasses.filter(pass => {
    if (filter === "all") return true;
    if (filter === "overdue") return isPassOverdue(pass);
    return pass.status === filter || pass.type === filter;
  });

  const addItem = () => setItems(previous => [...previous, { name: "", quantity: 1, unit: "pcs" }]);
  const removeItem = (index: number) => setItems(previous => previous.filter((_, currentIndex) => currentIndex !== index));
  const updateItem = (index: number, field: keyof PassItem, value: string | number) =>
    setItems(previous => previous.map((item, currentIndex) => (currentIndex === index ? { ...item, [field]: value } : item)));

  const handleSubmit = () => {
    if (!vendorName.trim() || items.some(item => !item.name.trim())) return;

    addGatePass({
      type: passType,
      vendorName: vendorName.trim(),
      items,
      sentDate,
      expectedReturn: passType === "returnable" ? expectedReturn : undefined,
      status: "issued",
      purpose: purpose.trim(),
      authorizedBy: authorizedBy.trim(),
    });

    setVendorName("");
    setItems([{ name: "", quantity: 1, unit: "pcs" }]);
    setPurpose("");
    setAuthorizedBy("");
    setExpectedReturn("");
    setShowModal(false);
  };

  const openChallenge = (pass: GatePass) => {
    const initialReturnedItems: Record<number, number> = {};
    pass.items.forEach((item, index) => {
      initialReturnedItems[index] = item.quantity;
    });
    setReturnedItems(initialReturnedItems);
    setChallengePass(pass);
    setShowChallengeModal(true);
  };

  const confirmReturn = () => {
    if (!challengePass) return;

    const allReturned = challengePass.items.every((item, index) => (returnedItems[index] ?? 0) >= item.quantity);
    updateGatePass(challengePass.id, {
      status: allReturned ? "returned" : "partially-returned",
      returnDate: new Date().toISOString(),
    });
    setShowChallengeModal(false);
    setChallengePass(null);
  };

  const overdueCount = data.gatePasses.filter(isPassOverdue).length;

  return (
    <AppShell title="Gate Pass Management" action={<button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Issue Gate Pass</button>}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--accent2)" }}>{data.gatePasses.filter(pass => pass.status === "issued").length}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Issued</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--warning)" }}>{data.gatePasses.filter(pass => pass.status === "partially-returned").length}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Partial Return</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--danger)" }}>{overdueCount}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Overdue</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "var(--success)" }}>{data.gatePasses.filter(pass => pass.status === "returned").length}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase" }}>Returned</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "returnable", "non-returnable", "issued", "partially-returned", "returned", "overdue"].map(currentFilter => (
          <button key={currentFilter} className={`btn ${filter === currentFilter ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => setFilter(currentFilter)}>
            {currentFilter.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pass #</th>
              <th>Type</th>
              <th>Vendor</th>
              <th>Items</th>
              <th>Issued Date</th>
              <th>Expected Return</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>No gate passes found.</td></tr>
            ) : (
              filtered.map(pass => {
                const overdue = isPassOverdue(pass);
                return (
                  <tr key={pass.id}>
                    <td><span style={{ fontFamily: "'DM Mono', monospace", color: "var(--purple)", fontSize: 12 }}>{pass.passNumber}</span></td>
                    <td><span className={`badge ${pass.type === "returnable" ? "status-purple" : "status-done"}`}>{pass.type}</span></td>
                    <td style={{ fontWeight: 600 }}>{pass.vendorName}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{pass.items.length === 1 ? pass.items[0].name : `${pass.items.length} items`}</td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{new Date(pass.sentDate).toLocaleDateString()}</td>
                    <td>
                      {pass.expectedReturn ? (
                        <span style={{ color: overdue ? "var(--danger)" : "var(--text-muted)", fontSize: 12, fontWeight: overdue ? 600 : 400 }}>
                          {overdue ? "Overdue: " : ""}
                          {new Date(pass.expectedReturn).toLocaleDateString()}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-dim)" }}>N/A</span>
                      )}
                    </td>
                    <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{pass.purpose || "-"}</td>
                    <td>
                      <span className={`badge ${pass.status === "returned" ? "status-done" : pass.status === "partially-returned" ? "status-pending" : overdue ? "status-danger" : "status-purple"}`}>
                        {overdue ? "overdue" : pass.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {pass.type === "returnable" && pass.status !== "returned" && (
                          <button className="btn btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => openChallenge(pass)}>
                            Return Check
                          </button>
                        )}
                        <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px", color: "var(--danger)" }} onClick={() => deleteGatePass(pass.id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={event => event.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Issue Gate Pass</h3>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowModal(false)}>x</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Pass Type</label>
                <div style={{ display: "flex", gap: 10 }}>
                  {(["returnable", "non-returnable"] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setPassType(type)}
                      style={{
                        flex: 1,
                        padding: "10px",
                        borderRadius: 8,
                        border: `2px solid ${passType === type ? "var(--accent)" : "var(--border)"}`,
                        background: passType === type ? "var(--accent-dim)" : "var(--bg)",
                        color: passType === type ? "var(--accent)" : "var(--text-muted)",
                        cursor: "pointer",
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      {type === "returnable" ? "Returnable" : "Non-Returnable"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Vendor Name *</label>
                <input className="input" placeholder="Vendor company name" value={vendorName} onChange={event => setVendorName(event.target.value)} list="vendor-list" />
                <datalist id="vendor-list">
                  {data.vendors.map(vendor => <option key={vendor.id} value={vendor.name} />)}
                </datalist>
              </div>
              <div className="form-group">
                <label className="label">Sent Date</label>
                <input className="input" type="date" value={sentDate} onChange={event => setSentDate(event.target.value)} />
              </div>
              {passType === "returnable" && (
                <div className="form-group">
                  <label className="label">Expected Return *</label>
                  <input className="input" type="date" value={expectedReturn} onChange={event => setExpectedReturn(event.target.value)} />
                </div>
              )}
              <div className="form-group">
                <label className="label">Purpose</label>
                <input className="input" placeholder="e.g. Job work, Repair" value={purpose} onChange={event => setPurpose(event.target.value)} />
              </div>
              <div className="form-group">
                <label className="label">Authorized By</label>
                <input className="input" placeholder="Manager name" value={authorizedBy} onChange={event => setAuthorizedBy(event.target.value)} />
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <label className="label" style={{ margin: 0 }}>Items *</label>
                <button className="btn btn-ghost" style={{ fontSize: 12, padding: "4px 10px" }} onClick={addItem}>+ Add Item</button>
              </div>
              {items.map((item, index) => (
                <div key={index} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                  <input className="input" placeholder="Item name" value={item.name} onChange={event => updateItem(index, "name", event.target.value)} style={{ flex: 2 }} />
                  <input className="input" type="number" min="1" value={item.quantity} onChange={event => updateItem(index, "quantity", Number(event.target.value))} style={{ width: 80 }} />
                  <select className="input" value={item.unit} onChange={event => updateItem(index, "unit", event.target.value)} style={{ width: 90 }}>
                    {["pcs", "kg", "m", "nos", "set", "box"].map(unit => <option key={unit}>{unit}</option>)}
                  </select>
                  {items.length > 1 && (
                    <button onClick={() => removeItem(index)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", fontSize: 16, padding: "0 4px" }}>
                      x
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={!vendorName || items.some(item => !item.name) || (passType === "returnable" && !expectedReturn)}>
                Issue Gate Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {showChallengeModal && challengePass && (
        <div className="modal-backdrop" onClick={() => setShowChallengeModal(false)}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={event => event.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <div style={{ fontFamily: "'DM Mono', monospace", color: "var(--purple)", fontSize: 12, marginBottom: 4 }}>{challengePass.passNumber}</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Return Check</h3>
              </div>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowChallengeModal(false)}>x</button>
            </div>

            <div style={{ background: "var(--bg)", borderRadius: 8, padding: 14, marginBottom: 20, border: "1px solid var(--border)" }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Vendor</div>
              <div style={{ fontWeight: 600 }}>{challengePass.vendorName}</div>
            </div>

            <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>Verify and record the quantity of each item returned by the vendor.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              {challengePass.items.map((item, index) => {
                const returned = returnedItems[index] ?? item.quantity;
                const full = returned >= item.quantity;

                return (
                  <div key={index} style={{ padding: "14px 16px", borderRadius: 10, background: full ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)", border: `1px solid ${full ? "rgba(16,185,129,0.3)" : "rgba(245,158,11,0.3)"}` }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                      <span style={{ fontSize: 12, color: full ? "var(--success)" : "var(--warning)", fontWeight: 600 }}>{full ? "Complete" : "Partial"}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Issued</div>
                        <div style={{ fontWeight: 600 }}>{item.quantity} {item.unit}</div>
                      </div>
                      <div style={{ fontSize: 20, color: "var(--border)" }}>-&gt;</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>Returned</div>
                        <input className="input" type="number" min="0" max={item.quantity} value={returned} onChange={event => setReturnedItems(previous => ({ ...previous, [index]: Number(event.target.value) }))} style={{ width: "100%" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowChallengeModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={confirmReturn}>Confirm Return</button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
