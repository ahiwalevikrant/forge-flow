"use client";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { data } = useApp();
  const router = useRouter();
  const isGatePassOverdue = (expectedReturn?: string, status?: string) =>
    Boolean(expectedReturn && new Date(expectedReturn) < new Date() && status !== "returned");

  const jobs = data.jobs;
  const activeJobs = jobs.filter(j => j.status === "active").length;
  const completedJobs = jobs.filter(j => j.status === "completed").length;
  const criticalJobs = jobs.filter(j => j.priority === "critical" && j.status === "active").length;
  const overdueOrders = data.vendorOrders.filter(o => {
    const due = new Date(o.expectedDate);
    return due < new Date() && o.status !== "delivered" && o.status !== "cancelled";
  }).length;
  const overdueGatePasses = data.gatePasses.filter(p => p.type === "returnable" && isGatePassOverdue(p.expectedReturn, p.status)).length;
  const activeVendors = data.vendors.filter(v => v.status === "active").length;

  // Process breakdown
  const processCounts = data.company.processes.map(p => ({
    process: p,
    count: jobs.filter(j => j.currentProcess === p.id && j.status === "active").length,
  }));

  const recentJobs = jobs.slice(0, 5);
  const recentNotifications = data.notifications.filter(n => !n.read).slice(0, 4);

  return (
    <AppShell title={`Good day, ${data.company.name} 👋`}>
      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard value={activeJobs} label="Active Jobs" color="var(--accent2)" emoji="🔩" onClick={() => router.push("/jobs")} />
        <StatCard value={completedJobs} label="Completed" color="var(--success)" emoji="✅" onClick={() => router.push("/jobs")} />
        <StatCard value={criticalJobs} label="Critical" color="var(--danger)" emoji="🚨" onClick={() => router.push("/jobs")} />
        <StatCard value={overdueOrders} label="Overdue Orders" color="var(--warning)" emoji="⏰" onClick={() => router.push("/orders")} />
        <StatCard value={overdueGatePasses} label="Gate Pass Due" color="var(--purple)" emoji="📄" onClick={() => router.push("/gatepasses")} />
        <StatCard value={activeVendors} label="Vendors" color="var(--accent)" emoji="🏢" onClick={() => router.push("/vendors")} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Process Pipeline */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <span>🏭</span> Shop Floor Pipeline
          </div>
          {data.company.processes.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No processes configured</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {processCounts.map(({ process, count }) => (
                <div key={process.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ fontSize: 13, color: process.color, width: 140, flexShrink: 0, fontWeight: 500 }}>{process.name}</div>
                  <div style={{ flex: 1, height: 8, background: "var(--bg)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: count > 0 ? `${Math.min((count / Math.max(activeJobs, 1)) * 100, 100)}%` : "0%",
                      background: process.color, borderRadius: 4, transition: "width 0.5s",
                    }} />
                  </div>
                  <div style={{ width: 24, textAlign: "right", fontSize: 13, fontWeight: 700, color: count > 0 ? process.color : "var(--text-dim)" }}>{count}</div>
                </div>
              ))}
              {activeJobs === 0 && <p style={{ color: "var(--text-muted)", fontSize: 12, textAlign: "center", marginTop: 8 }}>No active jobs in pipeline</p>}
            </div>
          )}
        </div>

        {/* Alerts */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>🔔 Recent Alerts</span>
            <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => router.push("/notifications")}>View all</button>
          </div>
          {recentNotifications.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No unread alerts</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recentNotifications.map(n => (
                <div key={n.id} style={{ padding: "10px 12px", background: "var(--bg)", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{n.title}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Jobs */}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span>🔩 Recent Jobs</span>
          <button className="btn btn-primary" style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => router.push("/jobs")}>Manage Jobs</button>
        </div>
        {recentJobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🔩</div>
            <p style={{ fontSize: 13, marginBottom: 16 }}>No jobs yet. Create your first job to get started.</p>
            <button className="btn btn-primary" onClick={() => router.push("/jobs")}>Create First Job</button>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Job #</th>
                  <th>Part Name</th>
                  <th>Customer</th>
                  <th>Priority</th>
                  <th>Current Stage</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.map(job => {
                  const process = data.company.processes.find(p => p.id === job.currentProcess);
                  return (
                    <tr key={job.id} style={{ cursor: "pointer" }} onClick={() => router.push("/jobs")}>
                      <td><span style={{ fontFamily: "'DM Mono', monospace", color: "var(--accent)", fontSize: 12 }}>{job.jobNumber}</span></td>
                      <td style={{ fontWeight: 500 }}>{job.partName}</td>
                      <td style={{ color: "var(--text-muted)" }}>{job.customerName}</td>
                      <td><span className={`badge priority-${job.priority}`}>{job.priority}</span></td>
                      <td>
                        {process ? (
                          <span style={{ background: `${process.color}18`, color: process.color, padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600 }}>
                            {process.name}
                          </span>
                        ) : <span style={{ color: "var(--text-dim)" }}>—</span>}
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 12 }}>{new Date(job.dueDate).toLocaleDateString()}</td>
                      <td><span className={`badge ${job.status === "active" ? "status-active" : job.status === "completed" ? "status-done" : "status-pending"}`}>{job.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function StatCard({ value, label, color, emoji, onClick }: { value: number; label: string; color: string; emoji: string; onClick: () => void }) {
  return (
    <div className="stat-card" style={{ cursor: "pointer", transition: "transform 0.15s, border-color 0.15s" }}
      onClick={onClick}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = color; (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
    >
      <div style={{ fontSize: 22 }}>{emoji}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
