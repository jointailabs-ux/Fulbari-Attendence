"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// ─── SVG Icon Components ─────────────────────────────────────────────────────
const Icons = {
  Dashboard: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  Staff: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Slots: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C8.5 2 6 5 6 8c0 4 6 13 6 13s6-9 6-13c0-3-2.5-6-6-6z"/>
      <circle cx="12" cy="8" r="2.5"/>
    </svg>
  ),
  Finance: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  Payroll: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  ),
  Settings: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  Kiosk: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  ),
  Logout: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Menu: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  Close: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
  Leaves: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14,2 14,8 20,8"/>
      <line x1="9" y1="15" x2="15" y2="15"/>
      <line x1="9" y1="11" x2="15" y2="11"/>
    </svg>
  ),
  Attendance: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Occasions: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  )
};

const navLinks = [
  { name: "Dashboard", short: "HUB", href: "/admin", icon: Icons.Dashboard, color: "#7c3aed", bg: "rgba(124, 58, 237, 0.12)", shadow: "rgba(124, 58, 237, 0.35)" },
  { name: "Staff", short: "STAFF", href: "/admin/staff", icon: Icons.Staff, color: "#2563eb", bg: "rgba(37, 99, 235, 0.12)", shadow: "rgba(37, 99, 235, 0.35)" },
  { name: "Attendance", short: "ATTEND", href: "/admin/attendance", icon: Icons.Attendance, color: "#059669", bg: "rgba(5, 150, 105, 0.12)", shadow: "rgba(5, 150, 105, 0.35)" },
  { name: "Payroll", short: "PAYROLL", href: "/admin/payroll", icon: Icons.Payroll, color: "#9333ea", bg: "rgba(147, 51, 234, 0.12)", shadow: "rgba(147, 51, 234, 0.35)" },
  { name: "Occasions", short: "OCCASIONS", href: "/admin/occasions", icon: Icons.Occasions, color: "#d97706", bg: "rgba(217, 119, 6, 0.12)", shadow: "rgba(217, 119, 6, 0.35)" },
  { name: "Slots", short: "SLOTS", href: "/admin/qr", icon: Icons.Slots, color: "#0891b2", bg: "rgba(8, 145, 178, 0.12)", shadow: "rgba(8, 145, 178, 0.35)" },
  { name: "Advance", short: "ADVANCE", href: "/admin/advance", icon: Icons.Finance, color: "#e11d48", bg: "rgba(225, 29, 72, 0.12)", shadow: "rgba(225, 29, 72, 0.35)" },
  { name: "Leaves", short: "LEAVES", href: "/admin/leaves", icon: Icons.Leaves, color: "#4f46e5", bg: "rgba(79, 70, 229, 0.12)", shadow: "rgba(79, 70, 229, 0.35)" },
  { name: "Settings", short: "SETTINGS", href: "/admin/settings", icon: Icons.Settings, color: "#64748b", bg: "rgba(100, 116, 139, 0.12)", shadow: "rgba(100, 116, 139, 0.3)" },
  { name: "Kiosk", short: "KIOSK", href: "/kiosk?from=admin", icon: Icons.Kiosk, color: "#7c3aed", bg: "rgba(124, 58, 237, 0.14)", shadow: "rgba(124, 58, 237, 0.4)" },
];


export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinEntry, setPinEntry] = useState("");
  const [error, setError] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; type: string; title: string; detail: string; time: string; href: string }>>([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [lastSeenAt, setLastSeenAt] = useState<string>("");

  useEffect(() => {
    const auth = sessionStorage.getItem("admin_auth");
    if (auth === "true") setIsAuthenticated(true);
    const saved = localStorage.getItem("admin_notif_seen_at") || "";
    setLastSeenAt(saved);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/v1/admin/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch {
      // ignore background poll errors
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 30000);
    return () => clearInterval(timer);
  }, [isAuthenticated]);

  const unreadCount = lastSeenAt
    ? notifications.filter((n) => new Date(n.time).getTime() > new Date(lastSeenAt).getTime()).length
    : notifications.length;

  const openNotifications = () => {
    setIsNotifOpen(true);
    fetchNotifications();
    const nowIso = new Date().toISOString();
    setLastSeenAt(nowIso);
    localStorage.setItem("admin_notif_seen_at", nowIso);
  };

  useEffect(() => {
    if (isAuthenticated) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") handlePinKeyPress(e.key);
      else if (e.key === "Backspace") handlePinKeyPress("backspace");
      else if (e.key === "Delete" || e.key.toLowerCase() === "c") handlePinKeyPress("clear");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthenticated, pinEntry]);

  const handlePinKeyPress = (key: string) => {
    setError("");
    if (key === "clear") {
      setPinEntry("");
    } else if (key === "backspace") {
      setPinEntry((prev) => prev.slice(0, -1));
    } else if (pinEntry.length < 6) {
      const nextPin = pinEntry + key;
      setPinEntry(nextPin);
      if (nextPin.length === 6) verifyPin(nextPin);
    }
  };

  const verifyPin = async (pin: string) => {
    try {
      const res = await fetch("/api/v1/auth-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portal: "admin", pin }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem("admin_auth", "true");
        setError("");
      } else {
        setError(data.error || "Access Denied: Invalid Admin PIN");
        setPinEntry("");
      }
    } catch {
      setError("Network error. Please try again.");
      setPinEntry("");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_auth");
    router.push("/");
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-shell" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <div className="bg-mesh" />
        <div className="glass animate-slide-up" style={{ padding: "3rem 2.5rem", borderRadius: "24px", textAlign: "center", maxWidth: "400px", width: "90%", zIndex: 10 }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <h2 className="text-gradient" style={{ fontSize: "1.75rem", marginBottom: "0.5rem" }}>Access Code</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Enter the 6-digit code for the Admin Dashboard.</p>
          </div>
          {error && (
            <div style={{ color: "var(--brand-secondary)", fontSize: "0.85rem", fontWeight: "600", marginBottom: "1rem", padding: "0.5rem 1rem", background: "rgba(244, 63, 94, 0.08)", borderRadius: "8px", border: "1px solid rgba(244, 63, 94, 0.15)", width: "100%" }}>
              ⚠️ {error}
            </div>
          )}
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginBottom: "2rem", width: "100%" }}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const filled = pinEntry.length > i;
              return (
                <div key={i} style={{ width: "42px", height: "42px", borderRadius: "10px", border: `2px solid ${filled ? "var(--brand-primary-light)" : "var(--glass-border)"}`, background: filled ? "rgba(12, 12, 18, 0.4)" : "rgba(255,255,255,0.01)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", fontWeight: 700, color: "var(--text-main)", boxShadow: filled ? "0 0 10px rgba(124, 58, 237, 0.15)" : "none", transition: "all 0.15s ease" }}>
                  {filled ? "•" : ""}
                </div>
              );
            })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.6rem", width: "100%", marginBottom: "1.5rem" }}>
            {["1","2","3","4","5","6","7","8","9"].map((n) => (
              <button key={n} type="button" onClick={() => handlePinKeyPress(n)} style={{ height: "50px", borderRadius: "12px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)", cursor: "pointer", transition: "all 0.2s" }} className="glass-hover">{n}</button>
            ))}
            <button type="button" onClick={() => handlePinKeyPress("clear")} style={{ height: "50px", borderRadius: "12px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", fontSize: "0.8rem", fontWeight: 700, color: "var(--brand-secondary)", cursor: "pointer", transition: "all 0.2s" }} className="glass-hover">CLR</button>
            <button type="button" onClick={() => handlePinKeyPress("0")} style={{ height: "50px", borderRadius: "12px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", fontSize: "1.1rem", fontWeight: 700, color: "var(--text-main)", cursor: "pointer", transition: "all 0.2s" }} className="glass-hover">0</button>
            <button type="button" onClick={() => handlePinKeyPress("backspace")} style={{ height: "50px", borderRadius: "12px", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", fontSize: "1.1rem", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} className="glass-hover">⌫</button>
          </div>
          <a href="/"><button className="btn-modern btn-secondary" style={{ width: "100%", padding: "0.7rem", borderRadius: "10px", fontSize: "0.85rem" }}>Cancel</button></a>
        </div>
      </div>
    );
  }

  // Helper to check if a route link is active
  const isLinkActive = (href: string) => {
    const route = href.split("?")[0];
    return pathname === route || (route !== "/admin" && pathname.startsWith(route));
  };

  // Bottom primary floating links (Hub, Staff, Slots, Finance)
  const bottomBarLinks = navLinks.slice(0, 4);

  return (
    <div className="admin-shell">
      <div className="bg-mesh" />

      {/* ── Desktop Sidebar (Matching Deep Violet Dock Design) ── */}
      <aside className="sidebar-modern violet-banner" style={{
        borderRadius: 0,
        borderTop: "none",
        borderBottom: "none",
        borderLeft: "none",
        borderRight: "1px solid rgba(255,255,255,0.16)",
        background: "linear-gradient(180deg, #3b0764 0%, #4c1d95 48%, #5b21b6 100%)",
        boxShadow: "6px 0 28px rgba(59, 7, 100, 0.25)",
        position: "sticky",
        top: 0,
        height: "100vh",
        overflowY: "auto",
        padding: "1.65rem 1.05rem"
      }}>
        <div style={{ padding: "0 0.35rem 1.5rem 0.35rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "42px", height: "42px", borderRadius: "14px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontWeight: 900, fontSize: "1.25rem", fontFamily: "var(--font-heading)", boxShadow: "0 6px 16px rgba(0,0,0,0.2)", flexShrink: 0 }}>
            F
          </div>
          <div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 900, lineHeight: 1.05, margin: 0, color: "#ffffff" }}>Fulbari</h2>
            <p style={{ fontSize: "0.64rem", color: "rgba(255,255,255,0.78)", fontWeight: 700, letterSpacing: "0.14em", margin: "0.15rem 0 0" }}>CONTROL CENTER</p>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href);
            const isKiosk = link.name === "Kiosk";
            return (
              <Link key={link.href} href={link.href}
                style={{
                  padding: "0.62rem 0.85rem",
                  borderRadius: "999px",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.8rem",
                  textDecoration: "none",
                  background: isActive
                    ? "rgba(255,255,255,0.96)"
                    : isKiosk
                      ? "rgba(255,255,255,0.14)"
                      : "transparent",
                  border: isActive
                    ? "1px solid transparent"
                    : isKiosk
                      ? "1px solid rgba(255,255,255,0.26)"
                      : "1px solid transparent",
                  boxShadow: isActive ? "0 6px 18px rgba(0,0,0,0.22)" : "none",
                  marginTop: isKiosk ? "0.75rem" : 0,
                  color: isActive ? "#5b21b6" : "rgba(255,255,255,0.9)",
                  transition: "all 0.2s ease",
                }}
              >
                <span style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: isActive ? "rgba(109, 40, 217, 0.14)" : "rgba(255,255,255,0.14)",
                  color: isActive ? "#5b21b6" : "#ffffff",
                  flexShrink: 0,
                }}>
                  <link.icon />
                </span>
                <span style={{ fontWeight: isActive || isKiosk ? 900 : 700, fontSize: "0.88rem", color: isActive ? "#5b21b6" : "#ffffff" }}>
                  {link.name}
                </span>
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", paddingTop: "1rem" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.65rem",
              padding: "0.78rem 1.1rem", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.24)",
              background: "rgba(244,63,94,0.22)", color: "#ffffff",
              cursor: "pointer", fontWeight: 800, fontSize: "0.86rem",
              transition: "all 0.2s ease", fontFamily: "var(--font-heading)"
            }}
          >
            <Icons.Logout />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Mobile Floating Bottom Nav Bar (Deep Violet Pill Dock) ── */}
      <div className="bottom-nav-modern violet-banner">
        {bottomBarLinks.map((link) => {
          const isActive = isLinkActive(link.href);
          return (
            <Link 
              key={link.href} 
              href={link.href} 
              className={`mobile-nav-item ${isActive ? "active" : ""}`}
              style={{
                height: "52px",
                borderRadius: "999px",
                background: isActive ? "rgba(255,255,255,0.96)" : "transparent",
                boxShadow: isActive ? "0 4px 14px rgba(0,0,0,0.22)" : "none",
                padding: "0.25rem 0.4rem",
                gap: "2px",
              }}
            >
              <div 
                style={{
                  color: isActive ? "#5b21b6" : "rgba(255,255,255,0.85)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transform: isActive ? "scale(0.95)" : "scale(0.9)",
                }}
              >
                <link.icon />
              </div>
              <span 
                className="mobile-nav-label" 
                style={{ 
                  color: isActive ? "#5b21b6" : "rgba(255,255,255,0.78)",
                  fontWeight: isActive ? 900 : 700,
                  fontSize: "0.56rem",
                }}
              >
                {link.short}
              </span>
            </Link>
          );
        })}
        {/* Mobile Menu Toggle Button */}
        <button 
          onClick={() => setIsMobileMenuOpen(true)} 
          className={`mobile-nav-item ${isMobileMenuOpen ? "active" : ""}`}
          style={{
            height: "52px",
            borderRadius: "999px",
            background: isMobileMenuOpen ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.12)",
            padding: "0.25rem 0.4rem",
            gap: "2px",
          }}
        >
          <div 
            style={{
              color: isMobileMenuOpen ? "#5b21b6" : "#ffffff",
              display: "flex", alignItems: "center", justifyContent: "center",
              transform: "scale(0.9)",
            }}
          >
            <Icons.Menu />
          </div>
          <span 
            className="mobile-nav-label" 
            style={{ 
              color: isMobileMenuOpen ? "#5b21b6" : "#ffffff",
              fontWeight: 800,
              fontSize: "0.56rem",
            }}
          >
            MENU
          </span>
        </button>
      </div>

      {/* ── Mobile Main Menu Overlay Popup Modal ── */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
            background: "rgba(15, 10, 30, 0.75)", backdropFilter: "blur(16px)",
            zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
            padding: "1rem",
            animation: "fadeIn 0.25s ease-out"
          }}
        >
          {/* Modal Content Box */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%", maxWidth: "410px",
              background: "var(--surface-overlay)",
              border: "1px solid var(--glass-border)",
              borderRadius: "26px",
              overflow: "hidden",
              boxShadow: "0 24px 64px rgba(15, 10, 30, 0.45)",
              display: "flex", flexDirection: "column"
            }}
          >
            {/* Deep Violet Header Banner */}
            <div className="violet-banner" style={{
              background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
              padding: "1.15rem 1.3rem",
              display: "flex", justifyContent: "space-between", alignItems: "center",
              position: "relative", overflow: "hidden"
            }}>
              <div style={{ position: "absolute", right: "-18px", top: "-22px", width: "110px", height: "110px", borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", position: "relative", zIndex: 1 }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem" }}>
                  ⚡
                </div>
                <div>
                  <h2 style={{ fontSize: "1.2rem", fontWeight: 900, color: "#ffffff", margin: 0, letterSpacing: "-0.01em" }}>
                    ADMIN MENU
                  </h2>
                  <p style={{ fontSize: "0.64rem", color: "rgba(255,255,255,0.84)", margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Quick Navigation
                  </p>
                </div>
              </div>
              
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  position: "relative", zIndex: 1,
                  width: "32px", height: "32px", borderRadius: "50%",
                  background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.28)",
                  color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer"
                }}
              >
                <Icons.Close />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: "1.15rem 1.15rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.95rem" }}>
              {/* 2-Column Easy-to-Tap Action Cards for 9 Admin Sections */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem" }}>
                {navLinks.filter(l => l.name !== "Kiosk").map((link) => {
                  const isActive = isLinkActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={isActive ? "violet-banner" : undefined}
                      style={{
                        display: "flex", alignItems: "center", gap: "0.65rem",
                        padding: "0.65rem 0.75rem",
                        borderRadius: "16px",
                        background: isActive ? "linear-gradient(135deg, #6d28d9, #7c3aed)" : "var(--bg-elevated)",
                        border: isActive ? "1px solid transparent" : "1px solid var(--glass-border)",
                        boxShadow: isActive ? "0 6px 16px rgba(109, 40, 217, 0.3)" : "none",
                        textDecoration: "none",
                        transition: "all 0.18s ease"
                      }}
                    >
                      <div style={{
                        width: "36px", height: "36px", borderRadius: "11px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: isActive ? "rgba(255,255,255,0.2)" : link.bg,
                        color: isActive ? "#ffffff" : link.color,
                        flexShrink: 0,
                      }}>
                        <link.icon />
                      </div>
                      <span style={{
                        fontSize: "0.84rem", fontWeight: 800,
                        color: isActive ? "#ffffff" : "var(--text-main)",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                      }}>
                        {link.name}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Featured Kiosk Terminal Pill */}
              <Link
                href="/kiosk?from=admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="violet-banner"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "0.75rem 1rem", borderRadius: "16px",
                  background: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)",
                  color: "#ffffff", textDecoration: "none",
                  boxShadow: "0 6px 18px rgba(109, 40, 217, 0.28)"
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontWeight: 800, fontSize: "0.84rem" }}>
                  <Icons.Kiosk /> Open Attendance Kiosk
                </span>
                <span style={{ fontWeight: 900, fontSize: "0.9rem" }}>→</span>
              </Link>

              {/* Sign Out Footer Pill */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
                  gap: "0.55rem", padding: "0.75rem", borderRadius: "999px",
                  border: "1px solid rgba(244,63,94,0.28)",
                  background: "rgba(244,63,94,0.08)", color: "var(--status-danger)",
                  cursor: "pointer", fontWeight: 800, fontSize: "0.8rem",
                  textTransform: "uppercase", letterSpacing: "0.07em"
                }}
              >
                <Icons.Logout />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Live App Notifications Modal ── */}
      {isNotifOpen && (
        <div className="modal-overlay" onClick={() => setIsNotifOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%", maxWidth: "460px", maxHeight: "86vh",
              background: "var(--surface-overlay)", border: "1px solid var(--glass-border)",
              borderRadius: "24px", overflow: "hidden",
              boxShadow: "0 24px 64px rgba(15, 10, 30, 0.45)",
              display: "flex", flexDirection: "column"
            }}
          >
            <div className="violet-banner" style={{
              background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
              padding: "1.15rem 1.35rem", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem" }}>🔔</div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 900, margin: 0, color: "#ffffff" }}>Live Notifications</h3>
                  <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.84)", margin: 0, fontWeight: 600 }}>Punches, advances, leaves & payroll activity</p>
                </div>
              </div>
              <button onClick={() => setIsNotifOpen(false)} style={{ width: "30px", height: "30px", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.16)", color: "#ffffff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>✕</button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "1rem 1.2rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {notifications.length === 0 ? (
                <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  No recent activity notifications yet.
                </div>
              ) : (
                notifications.map((n) => {
                  const badgeMap: Record<string, { icon: string; color: string; bg: string }> = {
                    ATTENDANCE: { icon: "🕒", color: "#059669", bg: "rgba(16,185,129,0.12)" },
                    BREAK:      { icon: "☕", color: "#d97706", bg: "rgba(245,158,11,0.14)" },
                    ADVANCE:    { icon: "💳", color: "#e11d48", bg: "rgba(244,63,94,0.12)" },
                    LEAVE:      { icon: "📝", color: "#4f46e5", bg: "rgba(79,70,229,0.12)" },
                    PAYROLL:    { icon: "💸", color: "#7c3aed", bg: "rgba(124,58,237,0.14)" },
                    AUDIT:      { icon: "✏️", color: "#0891b2", bg: "rgba(8,145,178,0.12)" },
                  };
                  const s = badgeMap[n.type] || badgeMap.ATTENDANCE;
                  const timeStr = new Date(n.time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
                  return (
                    <Link
                      key={n.id}
                      href={n.href}
                      onClick={() => setIsNotifOpen(false)}
                      style={{
                        display: "flex", alignItems: "center", gap: "0.75rem",
                        padding: "0.7rem 0.85rem", borderRadius: "14px",
                        background: "var(--bg-elevated)", border: "1px solid var(--glass-border)",
                        textDecoration: "none", transition: "transform 0.15s ease"
                      }}
                    >
                      <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: s.bg, color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>
                        {s.icon}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: "0.82rem", fontWeight: 800, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.title}</p>
                        <p style={{ margin: "0.1rem 0 0", fontSize: "0.72rem", color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.detail}</p>
                      </div>
                      <span style={{ fontSize: "0.66rem", color: "var(--text-muted)", fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>{timeStr}</span>
                    </Link>
                  );
                })
              )}
            </div>

            <div style={{ padding: "0.8rem 1.2rem", borderTop: "1px solid var(--glass-border)", background: "var(--bg-card)", display: "flex", justifyContent: "flex-end" }}>
              <button onClick={() => setIsNotifOpen(false)} style={{ padding: "0.55rem 1.35rem", borderRadius: "999px", border: "none", background: "linear-gradient(135deg, #6d28d9, #7c3aed)", color: "#ffffff", fontWeight: 800, fontSize: "0.8rem", cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ── Main Content ── */}
      <main className="main-content animate-slide-up">
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          {/* Top Website Header with Notification Bell */}
          <div className="violet-banner" style={{
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem",
            padding: "0.75rem 1.15rem", marginBottom: "1.35rem",
            borderRadius: "18px",
            background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
            boxShadow: "0 10px 26px rgba(109, 40, 217, 0.22)",
            position: "relative", overflow: "hidden"
          }}>
            <div style={{ position: "absolute", right: "-15px", top: "-20px", width: "100px", height: "100px", borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", position: "relative", zIndex: 1 }}>
              <div style={{ width: "34px", height: "34px", borderRadius: "10px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontWeight: 900, fontSize: "0.95rem" }}>
                F
              </div>
              <div>
                <p style={{ margin: 0, fontSize: "0.92rem", fontWeight: 900, color: "#ffffff", lineHeight: 1.1 }}>
                  {navLinks.find(l => isLinkActive(l.href))?.name || "Fulbari"}
                </p>
                <p style={{ margin: 0, fontSize: "0.66rem", color: "rgba(255,255,255,0.82)", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                  Fulbari Control Center
                </p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", position: "relative", zIndex: 1 }}>
              <button
                type="button"
                onClick={openNotifications}
                aria-label="Open notifications"
                style={{
                  position: "relative",
                  height: "38px", padding: "0 0.85rem",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.18)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  color: "#ffffff",
                  cursor: "pointer",
                  display: "inline-flex", alignItems: "center", gap: "0.4rem",
                  fontWeight: 800, fontSize: "0.78rem"
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                <span>Alerts</span>
                {unreadCount > 0 && (
                  <span style={{
                    minWidth: "18px", height: "18px", padding: "0 5px",
                    borderRadius: "999px", background: "#f43f5e", color: "#ffffff",
                    fontSize: "0.66rem", fontWeight: 900,
                    display: "inline-flex", alignItems: "center", justifyContent: "center"
                  }}>
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
