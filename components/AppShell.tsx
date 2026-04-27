"use client";
import Sidebar from "./Sidebar";

export default function AppShell({ children, title, action }: {
  children: React.ReactNode;
  title?: string;
  action?: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
        {title && (
          <div style={{
            padding: "16px 28px",
            borderBottom: "1px solid var(--border)",
            background: "var(--bg-card)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}>
            <h1 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h1>
            {action && <div style={{ display: "flex", gap: 8 }}>{action}</div>}
          </div>
        )}
        <div style={{ flex: 1, padding: 28, overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
