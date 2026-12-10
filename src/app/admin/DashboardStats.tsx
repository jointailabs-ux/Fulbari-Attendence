"use client";

import React, { useState } from "react";

interface StaffInfo {
  id: string;
  name: string;
  extra?: string;
}

interface DashboardStatsProps {
  activeStaff: StaffInfo[];
  onBreakStaff: StaffInfo[];
  pendingAdvances: StaffInfo[];
  totalMonthlyExpense: number;
  totalAdvancesThisMonth: number;
  totalExpectedSalary: number;
  totalPendingAdvancesAmount: number;
}

// ─── Glowing SVG Icons ────────────────────────────────────────────────────────
const SVGIcons = {
  Active: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
  Break: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
      <line x1="6" y1="1" x2="6" y2="4"/>
      <line x1="10" y1="1" x2="10" y2="4"/>
      <line x1="14" y1="1" x2="14" y2="4"/>
    </svg>
  ),
  Paid: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
      <line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  ),
  AdvanceMonth: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23"/>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
    </svg>
  ),
  NetPay: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
    </svg>
  ),
  Debt: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2"/>
      <circle cx="12" cy="12" r="2"/>
      <path d="M6 12h.01M18 12h.01"/>
    </svg>
  )
};

export default function DashboardStats({
  activeStaff,
  onBreakStaff,
  pendingAdvances,
  totalMonthlyExpense,
  totalAdvancesThisMonth,
  totalExpectedSalary,
  totalPendingAdvancesAmount,
}: DashboardStatsProps) {
  const [modalData, setModalData] = useState<{
    title: string;
    staff: StaffInfo[];
  } | null>(null);

  const stats = [
    {
      label: "Active Staff Today",
      count: activeStaff.length,
      data: activeStaff,
      icon: SVGIcons.Active,
      tone: "teal",
    },
    {
      label: "On Break Today",
      count: onBreakStaff.length,
      data: onBreakStaff,
      icon: SVGIcons.Break,
      tone: "amber",
    },
    {
      label: "Salary Paid This Month",
      count: `₹${totalMonthlyExpense.toLocaleString("en-IN")}`,
      data: [],
      icon: SVGIcons.Paid,
      tone: "green",
      noModal: true
    },
    {
      label: "Advances This Month",
      count: `₹${totalAdvancesThisMonth.toLocaleString("en-IN")}`,
      data: [],
      icon: SVGIcons.AdvanceMonth,
      tone: "blue",
      noModal: true
    },
    {
      label: "Net Salary Payable",
      count: `₹${Math.max(0, totalExpectedSalary - (totalPendingAdvancesAmount || 0)).toLocaleString("en-IN")}`,
      data: [],
      icon: SVGIcons.NetPay,
      tone: "violet",
      noModal: true
    },
    {
      label: "Advances Outstanding",
      count: `₹${(totalPendingAdvancesAmount || 0).toLocaleString("en-IN")}`,
      data: pendingAdvances,
      icon: SVGIcons.Debt,
      tone: "rose",
    },
  ];

  const toneGradients: Record<string, { bg: string; shadow: string }> = {
    teal:   { bg: "linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)", shadow: "0 10px 24px rgba(13, 148, 136, 0.28)" },
    amber:  { bg: "linear-gradient(135deg, #b45309 0%, #f59e0b 100%)", shadow: "0 10px 24px rgba(217, 119, 6, 0.28)" },
    green:  { bg: "linear-gradient(135deg, #047857 0%, #10b981 100%)", shadow: "0 10px 24px rgba(5, 150, 105, 0.28)" },
    blue:   { bg: "linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)", shadow: "0 10px 24px rgba(37, 99, 235, 0.28)" },
    violet: { bg: "linear-gradient(135deg, #5b21b6 0%, #7c3aed 100%)", shadow: "0 10px 24px rgba(109, 40, 217, 0.3)" },
    rose:   { bg: "linear-gradient(135deg, #be123c 0%, #f43f5e 100%)", shadow: "0 10px 24px rgba(225, 29, 72, 0.28)" },
  };

  return (
    <>
      <div className="dashboard-stats-grid">
        {stats.map((stat) => {
          const styleTone = toneGradients[stat.tone] || toneGradients.violet;
          return (
            <div
              key={stat.label}
              className="dashboard-stat-card violet-banner"
              style={{
                cursor: stat.noModal ? "default" : "pointer",
                position: "relative",
                overflow: "hidden",
                borderRadius: "20px",
                background: styleTone.bg,
                border: "1px solid rgba(255,255,255,0.18)",
                boxShadow: styleTone.shadow,
                padding: "1.15rem 1.25rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "0.5rem",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
              }}
              onMouseEnter={e => {
                if (!stat.noModal) {
                  e.currentTarget.style.transform = "translateY(-3px)";
                }
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "";
              }}
              onClick={() => !stat.noModal && setModalData({ title: stat.label, staff: stat.data })}
            >
              {/* Decorative translucent circle */}
              <div style={{ position: "absolute", right: "-18px", top: "-18px", width: "86px", height: "86px", borderRadius: "50%", background: "rgba(255,255,255,0.12)", pointerEvents: "none" }} />

              {/* Upper row: Label + Icon */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.4rem", position: "relative", zIndex: 1 }}>
                <span style={{
                  color: "rgba(255,255,255,0.88)", fontSize: "0.68rem", fontWeight: 800,
                  textTransform: "uppercase", letterSpacing: "0.05em", lineHeight: 1.25
                }}>
                  {stat.label}
                </span>
                
                {/* Translucent White Icon Box */}
                <div style={{
                  width: "34px", height: "34px", borderRadius: "10px",
                  background: "rgba(255,255,255,0.2)",
                  border: "1px solid rgba(255,255,255,0.28)",
                  color: "#ffffff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <stat.icon />
                </div>
              </div>

              {/* Stat Value */}
              <h3 style={{
                fontSize: "clamp(1.32rem, 3.6vw, 1.9rem)", fontWeight: 900, fontFamily: "var(--font-heading)",
                color: "#ffffff", margin: "0.15rem 0 0 0", position: "relative", zIndex: 1, lineHeight: 1.1
              }}>
                {stat.count}
              </h3>

              {/* Footer View details */}
              {!stat.noModal && (
                <div style={{
                  marginTop: "0.15rem", fontSize: "0.68rem", fontWeight: 800,
                  color: "#ffffff", background: "rgba(255,255,255,0.2)",
                  padding: "0.22rem 0.6rem", borderRadius: "999px", width: "fit-content",
                  display: "inline-flex", alignItems: "center", gap: "0.25rem",
                  position: "relative", zIndex: 1
                }}>
                  View details <span>→</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalData && (
        <div className="modal-overlay" onClick={() => setModalData(null)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px", padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
              <div>
                <h2 className="text-gradient" style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.25rem" }}>
                  {modalData.title}
                </h2>
                <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                  Real-time snapshot of personnel status.
                </p>
              </div>
              <button className="modal-close" onClick={() => setModalData(null)}>
                &times;
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {modalData.staff.length > 0 ? (
                modalData.staff.map((s) => (
                  <div key={s.id} style={{ 
                    padding: "0.85rem 1rem", 
                    background: "rgba(255,255,255,0.02)", 
                    borderRadius: "12px", 
                    border: "1px solid var(--glass-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <span style={{ fontWeight: "700", fontSize: "0.9rem" }}>{s.name}</span>
                    {s.extra && (
                      <span style={{ fontSize: "0.75rem", color: "var(--brand-primary-light)", fontWeight: 700, background: "rgba(139,92,246,0.1)", padding: "0.15rem 0.5rem", borderRadius: "6px", border: "1px solid rgba(139,92,246,0.15)" }}>
                        {s.extra}
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
                  <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>🍃</div>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No records in this category.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
