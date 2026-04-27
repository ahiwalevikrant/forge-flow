"use client";

import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/context";

const NAV = [
  { href: "/dashboard", icon: "DB", label: "Dashboard" },
  { href: "/jobs", icon: "JB", label: "Jobs" },
  { href: "/vendors", icon: "VN", label: "Vendors" },
  { href: "/orders", icon: "PO", label: "Vendor Orders" },
  { href: "/gatepasses", icon: "GP", label: "Gate Passes" },
  { href: "/notifications", icon: "AL", label: "Alerts" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, unreadCount } = useApp();

  return (
    <div className="sidebar">
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            FF
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>ForgeFlow</div>
            <div style={{ fontSize: 10, color: "var(--text-dim)" }}>Shop Floor Control</div>
          </div>
        </div>
        {data.company.name && (
          <div style={{ background: "var(--bg)", borderRadius: 8, padding: "8px 10px", marginTop: 10 }}>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 1 }}>Company</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {data.company.name}
            </div>
          </div>
        )}
      </div>

      <nav style={{ flex: 1, padding: "8px 0", overflowY: "auto" }}>
        {NAV.map(item => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <a
              key={item.href}
              className={`nav-item${active ? " active" : ""}`}
              onClick={() => router.push(item.href)}
              style={{ position: "relative" }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, width: 18 }}>{item.icon}</span>
              <span>{item.label}</span>
              {item.href === "/notifications" && unreadCount > 0 && (
                <span
                  style={{
                    marginLeft: "auto",
                    background: "var(--danger)",
                    color: "white",
                    borderRadius: 20,
                    padding: "1px 7px",
                    fontSize: 10,
                    fontWeight: 700,
                    minWidth: 18,
                    textAlign: "center",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </a>
          );
        })}

        {data.company.processes.length > 0 && (
          <div style={{ margin: "16px 8px 0", padding: "12px", background: "var(--bg)", borderRadius: 8, border: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
              Processes
            </div>
            {data.company.processes.map(process => (
              <div key={process.id} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: process.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{process.name}</span>
              </div>
            ))}
          </div>
        )}
      </nav>

      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <button className="btn btn-ghost" style={{ width: "100%", justifyContent: "center", fontSize: 12 }} onClick={() => router.push("/setup")}>
          Setup
        </button>
      </div>
    </div>
  );
}
