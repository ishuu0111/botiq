"use client";

import React, { useEffect, useState } from "react";
import { AdminLogin3D } from "@/components/admin/AdminLogin3D";
import { AdminPanel3D } from "@/components/admin/AdminPanel3D";

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const checkSession = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/admin/auth/session", { cache: "no-store" });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
    } catch {
      setAuthenticated(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  if (checking) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-sm text-[#5e5045]">
        Verifying secure admin session...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin3D onSuccess={() => setAuthenticated(true)} />;
  }

  return <AdminPanel3D onLogout={() => setAuthenticated(false)} />;
}
