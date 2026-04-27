"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { generateId } from "@/lib/store";
import type { Process } from "@/lib/store";

const INDUSTRY_OPTIONS = [
  "Precision Machining",
  "Sheet Metal Fabrication",
  "CNC Manufacturing",
  "Injection Molding",
  "Casting & Forging",
  "Electronics Assembly",
  "Welding & Fabrication",
  "Tool & Die Making",
  "General Manufacturing",
  "Other",
];

const DEFAULT_PROCESSES: Omit<Process, "id">[] = [
  { name: "Inward / Receiving", color: "#6366f1", icon: "in" },
  { name: "Machining", color: "#f59e0b", icon: "mc" },
  { name: "Production", color: "#3b82f6", icon: "pd" },
  { name: "Heat Treatment", color: "#ef4444", icon: "ht" },
  { name: "Surface Finishing", color: "#8b5cf6", icon: "sf" },
  { name: "Quality Assurance", color: "#10b981", icon: "qa" },
  { name: "Assembly", color: "#06b6d4", icon: "as" },
  { name: "Dispatch", color: "#f97316", icon: "dp" },
];

const COLORS = ["#6366f1", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6", "#10b981", "#06b6d4", "#f97316", "#ec4899", "#84cc16"];

function makeInitialProcesses() {
  return DEFAULT_PROCESSES.map((process, index) => ({
    ...process,
    id: generateId(),
    color: COLORS[index % COLORS.length],
  }));
}

export default function SetupPage() {
  const { updateCompany } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [processes, setProcesses] = useState<Process[]>(() => makeInitialProcesses());
  const [newProcessName, setNewProcessName] = useState("");
  const [newProcessColor, setNewProcessColor] = useState(COLORS[0]);
  const [newProcessIcon, setNewProcessIcon] = useState("np");
  const [selectedProcesses, setSelectedProcesses] = useState<string[]>(() => makeInitialProcesses().slice(0, 4).map(process => process.id));

  const toggleProcess = (id: string) => {
    setSelectedProcesses(previous => (previous.includes(id) ? previous.filter(processId => processId !== id) : [...previous, id]));
  };

  const addCustomProcess = () => {
    if (!newProcessName.trim()) return;

    const process: Process = {
      id: generateId(),
      name: newProcessName.trim(),
      color: newProcessColor,
      icon: newProcessIcon.trim() || "np",
    };

    setProcesses(previous => [...previous, process]);
    setSelectedProcesses(previous => [...previous, process.id]);
    setNewProcessName("");
    setNewProcessIcon("np");
  };

  const removeProcess = (id: string) => {
    setProcesses(previous => previous.filter(process => process.id !== id));
    setSelectedProcesses(previous => previous.filter(processId => processId !== id));
  };

  const handleFinish = () => {
    const finalProcesses = processes.filter(process => selectedProcesses.includes(process.id));

    updateCompany({
      name: companyName.trim(),
      industry,
      processes: finalProcesses,
      setupComplete: true,
    });

    router.push("/dashboard");
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--bg)" }}>
      <div style={{ width: "100%", maxWidth: 620 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700 }}>
              FF
            </div>
            <span style={{ fontSize: 24, fontWeight: 700 }}>ForgeFlow</span>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: 14, margin: 0 }}>Your shop floor command center. Let&apos;s get it set up.</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 32, justifyContent: "center" }}>
          {[1, 2, 3].map(currentStep => (
            <div key={currentStep} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  background: step >= currentStep ? "var(--accent)" : "var(--bg-card2)",
                  color: step >= currentStep ? "white" : "var(--text-muted)",
                  border: `2px solid ${step >= currentStep ? "var(--accent)" : "var(--border)"}`,
                  transition: "all 0.3s",
                }}
              >
                {step > currentStep ? "OK" : currentStep}
              </div>
              {currentStep < 3 && <div style={{ width: 60, height: 2, background: step > currentStep ? "var(--accent)" : "var(--border)", transition: "all 0.3s" }} />}
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 32 }}>
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Company Details</h2>
              <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 28 }}>Tell us about your manufacturing company.</p>

              <div className="form-group">
                <label className="label">Company Name *</label>
                <input className="input" placeholder="e.g. Precision Parts Pvt Ltd" value={companyName} onChange={event => setCompanyName(event.target.value)} style={{ fontSize: 15, padding: "12px 14px" }} />
              </div>

              <div className="form-group">
                <label className="label">Industry Type *</label>
                <select className="input" value={industry} onChange={event => setIndustry(event.target.value)} style={{ fontSize: 14, padding: "12px 14px" }}>
                  <option value="">Select your industry</option>
                  {INDUSTRY_OPTIONS.map(option => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>

              <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 20px", fontSize: 14, marginTop: 8 }} onClick={() => setStep(2)} disabled={!companyName.trim() || !industry}>
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Your Manufacturing Processes</h2>
              <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 8 }}>Select the stages your shop floor actually uses.</p>
              <p style={{ color: "var(--text-muted)", fontSize: 12, marginBottom: 24 }}>Each selected stage shows a clear highlight and is included in your job flow.</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
                {processes.map(process => {
                  const selected = selectedProcesses.includes(process.id);

                  return (
                    <div
                      key={process.id}
                      onClick={() => toggleProcess(process.id)}
                      style={{
                        padding: "12px 14px",
                        borderRadius: 10,
                        border: `2px solid ${selected ? process.color : "var(--border)"}`,
                        background: selected ? `${process.color}18` : "var(--bg)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        transition: "all 0.15s",
                        userSelect: "none",
                        position: "relative",
                      }}
                    >
                      <span style={{ fontSize: 11, fontWeight: 700, width: 28, textAlign: "center", color: process.color, background: `${process.color}20`, borderRadius: 6, padding: "6px 0" }}>
                        {process.icon.slice(0, 2).toUpperCase()}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: selected ? process.color : "var(--text)" }}>{process.name}</span>
                      {selected && <span style={{ marginLeft: "auto", color: process.color, fontSize: 11, fontWeight: 700 }}>Selected</span>}
                      <button
                        onClick={event => {
                          event.stopPropagation();
                          removeProcess(process.id);
                        }}
                        style={{ position: "absolute", top: 4, right: 4, background: "none", border: "none", color: "var(--text-dim)", cursor: "pointer", fontSize: 12, padding: 2 }}
                      >
                        x
                      </button>
                    </div>
                  );
                })}
              </div>

              <div style={{ background: "var(--bg)", border: "1px dashed var(--border)", borderRadius: 10, padding: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Add Custom Process</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <input className="input" placeholder="Process name" value={newProcessName} onChange={event => setNewProcessName(event.target.value)} style={{ flex: 1 }} />
                  <input className="input" placeholder="tag" value={newProcessIcon} onChange={event => setNewProcessIcon(event.target.value)} style={{ width: 60, textAlign: "center" }} />
                  <input type="color" value={newProcessColor} onChange={event => setNewProcessColor(event.target.value)} style={{ width: 40, height: 38, borderRadius: 8, border: "1px solid var(--border)", cursor: "pointer", background: "var(--bg)", padding: 2 }} />
                  <button className="btn btn-secondary" onClick={addCustomProcess} disabled={!newProcessName.trim()}>
                    Add
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                <button className="btn btn-ghost" onClick={() => setStep(1)}>
                  Back
                </button>
                <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }} onClick={() => setStep(3)} disabled={selectedProcesses.length === 0}>
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Ready to Launch</h2>
              <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 24 }}>Here is your configuration summary.</p>

              <div style={{ background: "var(--bg)", borderRadius: 10, padding: 20, marginBottom: 24, border: "1px solid var(--border)" }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Company</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{companyName}</div>
                  <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{industry}</div>
                </div>
                <div className="divider" />
                <div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>
                    Process Flow ({selectedProcesses.length} stages)
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {processes
                      .filter(process => selectedProcesses.includes(process.id))
                      .map(process => (
                        <span key={process.id} style={{ background: `${process.color}20`, color: process.color, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, border: `1px solid ${process.color}40` }}>
                          {process.name}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>Jobs, vendors, gate passes, and alerts are ready to go.</p>

              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-ghost" onClick={() => setStep(2)}>
                  Back
                </button>
                <button className="btn btn-primary" style={{ flex: 1, justifyContent: "center", padding: "12px 20px", fontSize: 14 }} onClick={handleFinish}>
                  Launch ForgeFlow
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
