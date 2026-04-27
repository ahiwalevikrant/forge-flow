"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";

export default function Home() {
  const { data } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (data.company.setupComplete) {
      router.replace("/dashboard");
    } else {
      router.replace("/setup");
    }
  }, [data.company.setupComplete, router]);

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ color: "var(--text-muted)", fontSize: 14 }}>Loading ForgeFlow...</div>
    </div>
  );
}
