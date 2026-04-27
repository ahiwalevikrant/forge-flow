"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";
import type { Job } from "@/lib/store";

type JobForm = {
  partName: string;
  customerName: string;
  quantity: string;
  material: string;
  priority: Job["priority"];
  currentProcess: string;
  dueDate: string;
};

const emptyForm: JobForm = {
  partName: "",
  customerName: "",
  quantity: "1",
  material: "",
  priority: "medium",
  currentProcess: "",
  dueDate: "",
};

export default function JobsPage() {
  const { data, addJob, updateJob, deleteJob } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [form, setForm] = useState<JobForm>(emptyForm);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  const selectedJob = useMemo(() => data.jobs.find(job => job.id === selectedJobId) ?? null, [data.jobs, selectedJobId]);

  const filteredJobs = data.jobs.filter(job => {
    const matchesStatus = filter === "all" || job.status === filter || job.priority === filter;
    const query = search.toLowerCase();
    const matchesSearch =
      !query ||
      job.partName.toLowerCase().includes(query) ||
      job.customerName.toLowerCase().includes(query) ||
      job.jobNumber.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  const openCreateModal = () => {
    setEditingJobId(null);
    setForm({
      ...emptyForm,
      currentProcess: data.company.processes[0]?.id ?? "",
    });
    setShowModal(true);
  };

  const openEditModal = (job: Job) => {
    setEditingJobId(job.id);
    setForm({
      partName: job.partName,
      customerName: job.customerName,
      quantity: String(job.quantity),
      material: job.material,
      priority: job.priority,
      currentProcess: job.currentProcess,
      dueDate: job.dueDate,
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!form.partName || !form.customerName || !form.currentProcess || !form.dueDate) return;

    const payload = {
      partName: form.partName.trim(),
      customerName: form.customerName.trim(),
      quantity: Number(form.quantity),
      material: form.material.trim(),
      priority: form.priority,
      currentProcess: form.currentProcess,
      dueDate: form.dueDate,
    };

    if (editingJobId) {
      updateJob(editingJobId, payload);
      setEditingJobId(null);
    } else {
      addJob({
        ...payload,
        status: "active",
        processHistory: [
          {
            process: form.currentProcess,
            status: "in-progress",
            timestamp: new Date().toISOString(),
          },
        ],
      });
    }

    setForm(emptyForm);
    setShowModal(false);
  };

  const advanceProcess = (job: Job) => {
    const index = data.company.processes.findIndex(process => process.id === job.currentProcess);

    if (index < 0) return;

    if (index < data.company.processes.length - 1) {
      const nextProcess = data.company.processes[index + 1];
      updateJob(job.id, {
        currentProcess: nextProcess.id,
        processHistory: [...job.processHistory, { process: nextProcess.id, status: "in-progress", timestamp: new Date().toISOString() }],
      });
      return;
    }

    updateJob(job.id, { status: "completed" });
  };

  return (
    <AppShell title="Job Management" action={<button className="btn btn-primary" onClick={openCreateModal}>+ New Job</button>}>
      {data.company.processes.length === 0 && (
        <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: 14, marginBottom: 20, fontSize: 13, color: "var(--text-muted)" }}>
          No processes are configured yet. Open Setup and select at least one stage so jobs can be created properly.
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <input className="input" placeholder="Search jobs..." value={search} onChange={event => setSearch(event.target.value)} style={{ width: 220 }} />
        {["all", "active", "completed", "on-hold", "critical", "high"].map(currentFilter => (
          <button key={currentFilter} className={`btn ${filter === currentFilter ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => setFilter(currentFilter)}>
            {currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}
          </button>
        ))}
        <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontSize: 13 }}>{filteredJobs.length} jobs</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Job #</th>
              <th>Part Name</th>
              <th>Customer</th>
              <th>Qty</th>
              <th>Material</th>
              <th>Priority</th>
              <th>Current Stage</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.length === 0 ? (
              <tr>
                <td colSpan={10} style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
                  No jobs found.{" "}
                  <button className="btn btn-primary" style={{ marginLeft: 12, fontSize: 12 }} onClick={openCreateModal}>
                    Create First Job
                  </button>
                </td>
              </tr>
            ) : (
              filteredJobs.map(job => {
                const process = data.company.processes.find(current => current.id === job.currentProcess);
                const index = data.company.processes.findIndex(current => current.id === job.currentProcess);
                const isLast = index === data.company.processes.length - 1;

                return (
                  <tr key={job.id}>
                    <td><span style={{ fontFamily: "'DM Mono', monospace", color: "var(--accent)", fontSize: 12 }}>{job.jobNumber}</span></td>
                    <td>
                      <button onClick={() => { setSelectedJobId(job.id); setShowDetail(true); }} style={{ background: "none", border: "none", color: "var(--text)", fontWeight: 600, cursor: "pointer", padding: 0, fontSize: 13 }}>
                        {job.partName}
                      </button>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{job.customerName}</td>
                    <td style={{ color: "var(--text-muted)" }}>{job.quantity}</td>
                    <td style={{ color: "var(--text-muted)" }}>{job.material || "-"}</td>
                    <td><span className={`badge priority-${job.priority}`}>{job.priority}</span></td>
                    <td>
                      {process ? (
                        <span style={{ background: `${process.color}18`, color: process.color, padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>
                          {process.name}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-dim)" }}>-</span>
                      )}
                    </td>
                    <td>
                      <span style={{ color: new Date(job.dueDate) < new Date() && job.status === "active" ? "var(--danger)" : "var(--text-muted)", fontSize: 12 }}>
                        {new Date(job.dueDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td><span className={`badge ${job.status === "active" ? "status-active" : job.status === "completed" ? "status-done" : "status-pending"}`}>{job.status}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {job.status === "active" && (
                          <button className="btn btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => advanceProcess(job)}>
                            {isLast ? "Complete" : "Advance"}
                          </button>
                        )}
                        {job.status === "active" && (
                          <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px" }} onClick={() => updateJob(job.id, { status: "on-hold" })}>
                            Hold
                          </button>
                        )}
                        {job.status === "on-hold" && (
                          <button className="btn btn-secondary" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => updateJob(job.id, { status: "active" })}>
                            Resume
                          </button>
                        )}
                        <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px" }} onClick={() => openEditModal(job)}>
                          Edit
                        </button>
                        <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 8px", color: "var(--danger)" }} onClick={() => deleteJob(job.id)}>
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
          <div className="modal" onClick={event => event.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{editingJobId ? "Edit Job" : "Create New Job"}</h3>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowModal(false)}>
                x
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="label">Part Name *</label>
                <input className="input" placeholder="e.g. Shaft Housing" value={form.partName} onChange={event => setForm({ ...form, partName: event.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Customer Name *</label>
                <input className="input" placeholder="Customer" value={form.customerName} onChange={event => setForm({ ...form, customerName: event.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Quantity</label>
                <input className="input" type="number" min="1" value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Material</label>
                <input className="input" placeholder="e.g. EN8 Steel, Aluminium" value={form.material} onChange={event => setForm({ ...form, material: event.target.value })} />
              </div>
              <div className="form-group">
                <label className="label">Priority *</label>
                <select className="input" value={form.priority} onChange={event => setForm({ ...form, priority: event.target.value as Job["priority"] })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Starting Process *</label>
                <select className="input" value={form.currentProcess} onChange={event => setForm({ ...form, currentProcess: event.target.value })}>
                  <option value="">Select process</option>
                  {data.company.processes.map(process => (
                    <option key={process.id} value={process.id}>
                      {process.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Due Date *</label>
                <input className="input" type="date" value={form.dueDate} onChange={event => setForm({ ...form, dueDate: event.target.value })} />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleSubmit} disabled={!form.partName || !form.customerName || !form.currentProcess || !form.dueDate}>
                {editingJobId ? "Save Job" : "Create Job"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDetail && selectedJob && (
        <div className="modal-backdrop" onClick={() => setShowDetail(false)}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={event => event.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "'DM Mono', monospace", color: "var(--accent)", fontSize: 12, marginBottom: 4 }}>{selectedJob.jobNumber}</div>
                <h3 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{selectedJob.partName}</h3>
              </div>
              <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={() => setShowDetail(false)}>
                x
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
              <InfoBox label="Customer" value={selectedJob.customerName} />
              <InfoBox label="Quantity" value={selectedJob.quantity.toString()} />
              <InfoBox label="Material" value={selectedJob.material || "-"} />
              <InfoBox label="Priority" value={<span className={`badge priority-${selectedJob.priority}`}>{selectedJob.priority}</span>} />
              <InfoBox label="Due Date" value={new Date(selectedJob.dueDate).toLocaleDateString()} />
              <InfoBox label="Status" value={<span className={`badge status-${selectedJob.status === "active" ? "active" : "done"}`}>{selectedJob.status}</span>} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Process Flow</div>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
                {data.company.processes.map((process, index) => {
                  const done = selectedJob.processHistory.some(history => history.process === process.id);
                  const current = selectedJob.currentProcess === process.id && selectedJob.status === "active";

                  return (
                    <div key={process.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      {index > 0 && <span style={{ color: done ? "var(--success)" : "var(--border)", fontSize: 18 }}>-&gt;</span>}
                      <span
                        style={{
                          padding: "5px 12px",
                          borderRadius: 8,
                          fontSize: 11,
                          fontWeight: 600,
                          background: current ? `${process.color}30` : done ? "rgba(16,185,129,0.12)" : "var(--bg)",
                          color: current ? process.color : done ? "var(--success)" : "var(--text-dim)",
                          border: `1.5px solid ${current ? process.color : done ? "var(--success)" : "var(--border)"}`,
                        }}
                      >
                        {current ? "Current: " : done ? "Done: " : ""}
                        {process.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>Process History</div>
              {selectedJob.processHistory.map((history, index) => {
                const process = data.company.processes.find(current => current.id === history.process);
                return (
                  <div key={`${history.process}-${index}`} style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: 4, background: process?.color || "var(--text-dim)", marginTop: 5, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{process?.name || history.process}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{new Date(history.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function InfoBox({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ background: "var(--bg)", borderRadius: 8, padding: "10px 12px", border: "1px solid var(--border-light)" }}>
      <div style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 500 }}>{value}</div>
    </div>
  );
}
