"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/context";
import AppShell from "@/components/AppShell";

export default function NotificationsPage() {
  const { data, markAllRead } = useApp();
  const [filter, setFilter] = useState("all");
  const now = useMemo(() => new Date(), []);

  const notifications = data.notifications.filter(notification => filter === "all" || (filter === "unread" && !notification.read) || notification.type === filter);
  const overdueOrders = data.vendorOrders.filter(order => new Date(order.expectedDate) < now && !["delivered", "cancelled"].includes(order.status));
  const overdueGatePasses = data.gatePasses.filter(pass => pass.type === "returnable" && pass.expectedReturn && new Date(pass.expectedReturn) < now && pass.status === "issued");
  const criticalJobs = data.jobs.filter(job => job.priority === "critical" && job.status === "active");
  const dueSoonJobs = data.jobs.filter(job => {
    const diff = (new Date(job.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 2 && job.status === "active";
  });

  return (
    <AppShell
      title="Notifications & Alerts"
      action={
        <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={markAllRead}>
          Mark all read
        </button>
      }
    >
      {(overdueOrders.length > 0 || overdueGatePasses.length > 0 || criticalJobs.length > 0) && (
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: 20, marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "var(--danger)", marginBottom: 12 }}>Active System Alerts</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {overdueOrders.length > 0 && (
              <Alert type="danger" title={`${overdueOrders.length} Overdue Vendor Order${overdueOrders.length > 1 ? "s" : ""}`} message={`Orders from: ${overdueOrders.map(order => order.vendorName).slice(0, 3).join(", ")}${overdueOrders.length > 3 ? "..." : ""}`} />
            )}
            {overdueGatePasses.length > 0 && (
              <Alert type="warning" title={`${overdueGatePasses.length} Gate Pass Return Overdue`} message={`From: ${overdueGatePasses.map(pass => pass.vendorName).join(", ")}`} />
            )}
            {criticalJobs.length > 0 && (
              <Alert type="danger" title={`${criticalJobs.length} Critical Job${criticalJobs.length > 1 ? "s" : ""} Active`} message={criticalJobs.map(job => `${job.jobNumber} - ${job.partName}`).slice(0, 3).join(", ")} />
            )}
            {dueSoonJobs.length > 0 && (
              <Alert type="warning" title={`${dueSoonJobs.length} Job${dueSoonJobs.length > 1 ? "s" : ""} Due in 48hrs`} message={dueSoonJobs.map(job => job.partName).join(", ")} />
            )}
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "unread", "alert", "warning", "info", "success"].map(currentFilter => (
          <button key={currentFilter} className={`btn ${filter === currentFilter ? "btn-primary" : "btn-ghost"}`} style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => setFilter(currentFilter)}>
            {currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}
            {currentFilter === "unread" && data.notifications.filter(notification => !notification.read).length > 0 && (
              <span style={{ background: "var(--danger)", color: "white", borderRadius: 20, padding: "0 6px", fontSize: 10, marginLeft: 4 }}>
                {data.notifications.filter(notification => !notification.read).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0", color: "var(--text-muted)" }}>
            <div style={{ fontSize: 14 }}>No notifications here</div>
          </div>
        ) : (
          notifications.map(notification => (
            <div
              key={notification.id}
              style={{
                padding: "14px 18px",
                background: notification.read ? "var(--bg-card)" : "var(--bg-card2)",
                border: `1px solid ${notification.read ? "var(--border)" : notification.type === "alert" ? "rgba(239,68,68,0.3)" : notification.type === "warning" ? "rgba(245,158,11,0.3)" : "var(--border)"}`,
                borderRadius: 10,
                display: "flex",
                gap: 14,
                alignItems: "flex-start",
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, flexShrink: 0, marginTop: 3 }}>
                {notification.type === "alert" ? "AL" : notification.type === "warning" ? "WR" : notification.type === "success" ? "OK" : "IN"}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{notification.title}</span>
                  {!notification.read && <span style={{ width: 6, height: 6, borderRadius: 3, background: "var(--accent)", flexShrink: 0 }} />}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{notification.message}</div>
              </div>
              <div style={{ fontSize: 11, color: "var(--text-dim)", flexShrink: 0, marginTop: 2 }}>{formatTime(notification.createdAt)}</div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}

function Alert({ type, title, message }: { type: string; title: string; message: string }) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span>{type === "danger" ? "AL" : "WR"}</span>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{message}</div>
      </div>
    </div>
  );
}

function formatTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  return `${days}d ago`;
}
