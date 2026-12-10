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

  useEffect(() => {
    const auth = sessionStorage.getItem("admin_auth");
    if (auth === "true") setIsAuthenticated(true);
  }, []);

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

      {/* ── Desktop Sidebar ── */}
      <aside className="sidebar-modern glass" style={{ borderRadius: 0, borderTop: "none", borderBottom: "none", borderLeft: "none", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        <div style={{ padding: "0 0.35rem 1.75rem 0.35rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "13px", background: "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: "1.2rem", fontFamily: "var(--font-heading)", boxShadow: "0 6px 16px rgba(109, 40, 217, 0.35)", flexShrink: 0 }}>
            F
          </div>
          <div>
            <h2 className="text-gradient" style={{ fontSize: "1.55rem", fontWeight: "800", lineHeight: 1.05, margin: 0 }}>Fulbari</h2>
            <p style={{ fontSize: "0.66rem", color: "var(--text-muted)", fontWeight: "700", letterSpacing: "0.14em", margin: "0.15rem 0 0" }}>CONTROL CENTER</p>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
          {navLinks.map((link) => {
            const isActive = isLinkActive(link.href);
            const isKiosk = link.name === "Kiosk";
            return (
              <Link key={link.href} href={link.href}
                className={`sidebar-link ${isActive ? "active" : ""}`}
                style={isKiosk ? { background: "linear-gradient(135deg, rgba(124, 58, 237, 0.14) 0%, rgba(147, 51, 234, 0.08) 100%)", border: "1px solid rgba(124, 58, 237, 0.28)", borderRadius: "14px", marginTop: "0.85rem", color: "var(--brand-primary-light)" } : undefined}
              >
                <span style={{
                  width: "32px", height: "32px", borderRadius: "10px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: isActive ? link.color : link.bg,
                  color: isActive ? "#ffffff" : link.color,
                  boxShadow: isActive ? `0 4px 12px ${link.shadow}` : "none",
                  transition: "all 0.2s ease", flexShrink: 0
                }}>
                  <link.icon />
                </span>
                <span style={{ fontWeight: isKiosk || isActive ? 800 : 700, fontSize: "0.9rem" }}>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.9rem 1.25rem", borderRadius: "12px", border: "1px solid rgba(244,63,94,0.2)",
              background: "rgba(244,63,94,0.06)", color: "var(--brand-secondary)",
              cursor: "pointer", fontWeight: 700, fontSize: "0.9rem",
              transition: "all 0.2s ease", fontFamily: "var(--font-heading)"
            }}
          >
            <Icons.Logout />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Mobile Floating Bottom Nav Bar (Colorful Glassmorphic Pill) ── */}
      <div className="bottom-nav-modern">
        {bottomBarLinks.map((link) => {
          const isActive = isLinkActive(link.href);
          return (
            <Link 
              key={link.href} 
              href={link.href} 
              className={`mobile-nav-item ${isActive ? "active" : ""}`}
            >
              <div 
                className="mobile-nav-icon-box"
                style={{
                  background: isActive ? "var(--brand-primary)" : link.bg,
                  border: `1px solid ${isActive ? "rgba(255,255,255,0.4)" : `${link.color}33`}`,
                  color: isActive ? "var(--text-on-primary)" : link.color,
                  boxShadow: isActive ? `0 4px 16px ${link.shadow}` : "none",
                }}
              >
                <link.icon />
              </div>
              <span 
                className="mobile-nav-label" 
                style={{ 
                  color: isActive ? "var(--brand-primary)" : link.color,
                  fontWeight: isActive ? 900 : 700,
                  opacity: isActive ? 1 : 0.85
                }}
              >
                {link.short}
              </span>
              {isActive && (
                <div 
                  className="active-dot" 
                  style={{ 
                    background: link.color, 
                    boxShadow: `0 0 8px ${link.color}` 
                  }} 
                />
              )}
            </Link>
          );
        })}
        {/* Mobile Menu Toggle Button */}
        <button 
          onClick={() => setIsMobileMenuOpen(true)} 
          className={`mobile-nav-item ${isMobileMenuOpen ? "active" : ""}`}
        >
          <div 
            className="mobile-nav-icon-box"
            style={{
              background: isMobileMenuOpen ? "var(--brand-primary)" : "var(--glass-hover)",
              border: "1px solid var(--glass-border)",
              color: isMobileMenuOpen ? "var(--text-on-primary)" : "var(--brand-primary-light)",
              boxShadow: "none",
            }}
          >
            <Icons.Menu />
          </div>
          <span 
            className="mobile-nav-label" 
            style={{ 
              color: isMobileMenuOpen ? "var(--brand-primary)" : "var(--brand-primary-light)",
              fontWeight: isMobileMenuOpen ? 900 : 700,
              opacity: isMobileMenuOpen ? 1 : 0.85
            }}
          >
            MENU
          </span>
          {isMobileMenuOpen && (
            <div 
              className="active-dot" 
              style={{ background: "var(--brand-primary)", boxShadow: "none" }}
            />
          )}
        </button>
      </div>

      {/* ── Mobile Main Menu Overlay Popup Modal ── */}
      {isMobileMenuOpen && (
        <div 
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
            background: "rgba(0, 0, 0, 0.8)", backdropFilter: "blur(16px)",
            zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center",
            padding: "1rem",
            animation: "fadeIn 0.25s ease-out"
          }}
        >
          {/* Modal Content Box */}
          <div 
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%", maxWidth: "400px",
              background: "var(--surface-overlay)",
              border: "1px solid var(--glass-border)",
              borderRadius: "28px", padding: "1.75rem 1.4rem",
              boxShadow: "var(--glass-shadow)",
              display: "flex", flexDirection: "column", gap: "1.35rem"
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <div style={{ width: "38px", height: "38px", borderRadius: "12px", background: "var(--brand-primary)", color: "var(--text-on-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>
                  ⚡
                </div>
                <div>
                  <h2 style={{ fontSize: "1.35rem", fontWeight: 900, color: "var(--text-main)", margin: 0, letterSpacing: "-0.01em" }}>
                    ADMIN MENU
                  </h2>
                  <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    Quick Navigation
                  </p>
                </div>
              </div>
              
              {/* Close Button */}
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                style={{
                  width: "34px", height: "34px", borderRadius: "50%",
                  background: "var(--glass-hover)", border: "1px solid var(--glass-border)",
                  color: "var(--text-main)", display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", transition: "all 0.2s"
                }}
              >
                <Icons.Close />
              </button>
            </div>

            {/* Grid Menu Content */}
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1rem 0.5rem"
            }}>
              {navLinks.map((link) => {
                const isActive = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center",
                      gap: "0.45rem", textDecoration: "none", color: "inherit"
                    }}
                  >
                    <div style={{
                      width: "64px", height: "64px", borderRadius: "20px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: isActive ? "var(--brand-primary)" : link.bg,
                      border: `1px solid ${isActive ? "rgba(255,255,255,0.4)" : `${link.color}40`}`,
                      color: isActive ? "var(--text-on-primary)" : link.color,
                      boxShadow: isActive ? `0 8px 24px ${link.shadow}` : "var(--glass-shadow)",
                      transition: "all 0.2s ease"
                    }}>
                      <link.icon />
                    </div>
                    <span style={{
                      fontSize: "0.62rem", fontWeight: 800,
                      textTransform: "uppercase", letterSpacing: "0.05em",
                      color: isActive ? "var(--brand-primary)" : link.color
                    }}>
                      {link.short}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Terminate Session Footer Button */}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleLogout();
              }}
              style={{
                width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
                gap: "0.6rem", padding: "0.85rem", borderRadius: "16px",
                border: "1px solid rgba(244,63,94,0.25)",
                background: "rgba(244,63,94,0.08)", color: "#fb7185",
                cursor: "pointer", fontWeight: 800, fontSize: "0.8rem",
                textTransform: "uppercase", letterSpacing: "0.08em",
                transition: "all 0.2s"
              }}
            >
              <Icons.Logout />
              Sign Out
            </button>
          </div>
        </div>
      )}


      {/* ── Main Content ── */}
      <main className="main-content animate-slide-up">
        <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
          {children}
        </div>
      </main>
    </div>
  );
}
