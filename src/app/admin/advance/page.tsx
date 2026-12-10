"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import AdvanceTargetMonthField from "../../../components/AdvanceTargetMonthField";

const GRAD_PALETTES = [
  ["#7c3aed", "#4c1d95"],
  ["#2563eb", "#1d4ed8"],
  ["#059669", "#047857"],
  ["#db2777", "#9d174d"],
  ["#d97706", "#b45309"],
  ["#0891b2", "#0e7490"],
];

function Avatar({ name, index }: { name: string; index: number }) {
  const [c1, c2] = GRAD_PALETTES[index % GRAD_PALETTES.length];
  const initials = name.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{
      width: "40px", height: "40px", borderRadius: "12px", flexShrink: 0,
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 900, fontSize: "0.9rem", color: "white",
      boxShadow: `0 4px 10px ${c1}40`,
    }}>
      {initials}
    </div>
  );
}

export default function FinancialsManagement() {
  const [advances, setAdvances] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({ staffId: "", amount: "", targetMonthYear: "" });
  const [editingAdv, setEditingAdv] = useState<any>(null);

  // Month calculation helpers for quick owner selection
  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthStr = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const formatYM = (ym?: string | null) => {
    if (!ym) return null;
    const [y, m] = ym.split("-");
    if (!y || !m) return ym;
    return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  };
  
  // Filters
  const [filterStaffId, setFilterStaffId] = useState("");
  const [filterMonth, setFilterMonth] = useState(""); // YYYY-MM
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = async () => {
    try {
      const [advRes, staffRes] = await Promise.all([
        fetch("/api/v1/advance"),
        fetch("/api/v1/staff")
      ]);
      const [advData, staffData] = await Promise.all([
        advRes.json(),
        staffRes.json()
      ]);
      setAdvances(advData);
      setStaffList(staffData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/v1/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: formData.staffId,
          amount: formData.amount,
          targetMonthYear: formData.targetMonthYear || null
        })
      });
      setIsModalOpen(false);
      setFormData({ staffId: "", amount: "", targetMonthYear: "" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`/api/v1/advance/${editingAdv.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: editingAdv.amount,
          targetMonthYear: editingAdv.targetMonthYear || null
        })
      });
      setIsEditModalOpen(false);
      setEditingAdv(null);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const toggleActive = async (adv: any) => {
    try {
      await fetch(`/api/v1/advance/${adv.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !adv.isActive })
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const activeAdvances = advances
    .filter((a: any) => a.isActive && a.status === 'PENDING')
    .filter((a: any) => a.staff?.name?.toLowerCase().includes(searchQuery.toLowerCase()));
  
  const historyAdvances = useMemo(() => {
    return advances.filter((a: any) => {
      const matchesStaff = filterStaffId ? a.staffId === filterStaffId : true;
      const matchesMonth = filterMonth ? a.date.startsWith(filterMonth) : true;
      const matchesSearch = a.staff?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStaff && matchesMonth && matchesSearch;
    });
  }, [advances, filterStaffId, filterMonth, searchQuery]);

  const totalOutstanding = activeAdvances.reduce((sum, a) => sum + a.amount, 0);

  const FormLabel = ({ children }: { children: React.ReactNode }) => (
    <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {children}
    </label>
  );

  return (
    <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* ── Deep Violet Header Banner ── */}
      <header className="violet-banner" style={{
        borderRadius: "22px",
        background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
        padding: "1.25rem 1.45rem",
        boxShadow: "0 12px 28px rgba(109, 40, 217, 0.24)",
        position: "relative", overflow: "hidden",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem"
      }}>
        <div style={{ position: "absolute", right: "-20px", top: "-25px", width: "140px", height: "140px", borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", position: "relative", zIndex: 1 }}>
          <div style={{ width: "46px", height: "46px", borderRadius: "14px", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.35rem", flexShrink: 0 }}>
            💳
          </div>
          <div>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Advance Ledger</h1>
            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: "0.82rem", margin: "0.15rem 0 0 0", fontWeight: 600 }}>
              Outstanding: <strong style={{ color: "#fecdd3" }}>₹{totalOutstanding.toLocaleString("en-IN")}</strong> across {activeAdvances.length} active settlements
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
          <Link href="/admin/payroll" style={{
            padding: "0.52rem 1rem", fontSize: "0.82rem", fontWeight: 800,
            borderRadius: "999px", border: "1px solid rgba(255,255,255,0.32)",
            background: "rgba(255,255,255,0.16)", color: "#ffffff"
          }}>
            Payroll Engine
          </Link>
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              padding: "0.52rem 1.15rem", fontSize: "0.82rem", fontWeight: 900,
              borderRadius: "999px", border: "none", cursor: "pointer",
              background: "rgba(255,255,255,0.95)", color: "#4c1d95",
              boxShadow: "0 4px 12px rgba(0,0,0,0.16)"
            }}
          >
            + Log Advance
          </button>
        </div>
      </header>

      {/* ── Global Search Filter Bar ── */}
      <div style={{ position: "relative", width: "100%", maxWidth: "450px" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          className="input-modern"
          placeholder="Search personnel by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: "2.5rem", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", borderRadius: "999px" }}
        />
      </div>

      {/* ── Outstanding Advances Grid ── */}
      <section>
        <div style={{ marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Pending Settlements</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Outstanding advances that will be auto-deducted in the next payroll run.</p>
        </div>

        
        {activeAdvances.length === 0 ? (
          <div className="glass" style={{ padding: '3.5rem 2rem', textAlign: 'center', borderRadius: '20px' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>💎</div>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>All settled! No pending advances at the moment.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.15rem' }}>
            {activeAdvances.map((adv: any, idx) => {
              const [c1, c2] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
              return (
                <div
                  key={adv.id}
                  style={{
                    borderRadius: "20px", overflow: "hidden",
                    background: "var(--bg-card)",
                    border: "1px solid var(--glass-border)",
                    boxShadow: "var(--glass-shadow)",
                    padding: "1.1rem 1.25rem",
                    display: "flex", flexDirection: "column", gap: "0.75rem",
                    position: "relative",
                    transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease"
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.borderColor = `${c1}55`;
                    e.currentTarget.style.boxShadow = `0 14px 32px ${c1}1f, var(--glass-shadow)`;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = "";
                    e.currentTarget.style.borderColor = "var(--glass-border)";
                    e.currentTarget.style.boxShadow = "var(--glass-shadow)";
                  }}
                >
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: `linear-gradient(90deg, ${c1}, ${c2})` }} />
                  
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <Avatar name={adv.staff?.name || "Unknown"} index={idx} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 800, fontSize: "0.95rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{adv.staff?.name}</p>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                        Issued: {new Date(adv.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", background: "rgba(244,63,94,0.04)", border: "1px solid rgba(244,63,94,0.12)", padding: "0.6rem 0.85rem", borderRadius: "10px" }}>
                    <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--brand-secondary)" }}>OUTSTANDING</span>
                    <span style={{ fontSize: "1.3rem", fontWeight: 950, color: "var(--brand-secondary)" }}>-₹{adv.amount}</span>
                  </div>

                  {/* Deduction Target Month Display */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.5rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "12px", border: "1px solid var(--glass-border)", fontSize: "0.72rem" }}>
                    <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>CUTS FROM PAYSLIP:</span>
                    <span style={{ fontWeight: 800, color: adv.targetMonthYear ? "var(--brand-primary-light)" : "var(--status-info)", background: adv.targetMonthYear ? "rgba(124,58,237,0.12)" : "rgba(56,189,248,0.12)", padding: "0.2rem 0.55rem", borderRadius: "999px" }}>
                      {adv.targetMonthYear ? formatYM(adv.targetMonthYear) : `Auto (${new Date(adv.date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })})`}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={() => { setEditingAdv(adv); setIsEditModalOpen(true); }}
                      style={{
                        flex: 1, padding: "0.5rem", borderRadius: "999px", border: "none",
                        background: "linear-gradient(135deg, #6d28d9, #7c3aed)", color: "#ffffff", cursor: "pointer",
                        fontSize: "0.75rem", fontWeight: 800, boxShadow: "0 4px 12px rgba(109, 40, 217, 0.25)"
                      }}
                    >
                      ✏️ Adjust / Change Month
                    </button>
                    <button
                      onClick={() => toggleActive(adv)}
                      style={{
                        padding: "0.5rem 0.9rem", borderRadius: "999px", border: "1px solid rgba(244,63,94,0.25)",
                        background: "rgba(244,63,94,0.08)", color: "var(--status-danger)", cursor: "pointer",
                        fontSize: "0.75rem", fontWeight: 800
                      }}
                    >
                      Void
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Transaction History List ── */}
      <section>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
             <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Transaction Log</h2>
             <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Historical archive of all advances.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select className="input-modern" style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={filterStaffId} onChange={(e) => setFilterStaffId(e.target.value)}>
              <option value="">All Personnel</option>
              {staffList.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="month" className="input-modern" style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} />
          </div>
        </div>
        
        {historyAdvances.length === 0 ? (
          <div className="glass" style={{ padding: '3.5rem 2rem', textAlign: 'center', borderRadius: '20px' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>📭</div>
            <p style={{ color: 'var(--text-muted)' }}>No transactions match the selected filters.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {historyAdvances.map((adv: any, idx) => {
              const [c1, c2] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
              return (
                <div
                  key={adv.id}
                  style={{
                    display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem",
                    padding: "0.85rem 1.1rem", borderRadius: "14px",
                    background: "rgba(10,10,15,0.45)", border: "1px solid var(--glass-border)",
                    opacity: adv.isActive ? 1 : 0.45
                  }}
                >
                  <Avatar name={adv.staff?.name || "Unknown"} index={idx} />
                  <div style={{ flex: 1, minWidth: "150px" }}>
                    <p style={{ fontWeight: 800, fontSize: "0.95rem" }}>{adv.staff?.name}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      Disbursed on {new Date(adv.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      <span style={{ marginLeft: "0.5rem", color: adv.targetMonthYear ? "var(--brand-primary-light)" : "var(--status-info)", fontWeight: 700 }}>
                        • Cuts from: {adv.targetMonthYear ? formatYM(adv.targetMonthYear) : `Auto (${new Date(adv.date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })})`}
                      </span>
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                    <div style={{ textAlign: "right" }}>
                      <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Amount</p>
                      <p style={{ fontWeight: 900, fontSize: "1.1rem", color: adv.isActive ? "var(--status-danger)" : "var(--text-muted)" }}>
                        ₹{adv.amount}
                      </p>
                    </div>
                    <div>
                      <div style={{
                        display: "flex", alignItems: "center", gap: "0.3rem",
                        padding: "0.25rem 0.6rem", borderRadius: "6px",
                        background: adv.isActive ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${adv.isActive ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.08)"}`
                      }}>
                        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: adv.isActive ? "#10b981" : "rgba(255,255,255,0.3)" }} />
                        <span style={{ fontSize: "0.65rem", fontWeight: 800, color: adv.isActive ? "#10b981" : "var(--text-muted)", textTransform: "uppercase" }}>
                          {adv.isActive ? 'Active' : 'Voided'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Add Advance Modal ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: "2rem" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
               <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>Log Advance</h2>
               <button onClick={() => setIsModalOpen(false)} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <FormLabel>Personnel Selection</FormLabel>
                <select name="staffId" required className="input-modern" value={formData.staffId} onChange={(e) => setFormData({...formData, staffId: e.target.value})}>
                  <option value="">Choose Staff Member...</option>
                  {staffList.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <FormLabel>Advance Amount (₹)</FormLabel>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 700 }}>₹</span>
                  <input name="amount" required type="number" step="0.01" className="input-modern" style={{ paddingLeft: '2rem' }} placeholder="0.00" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} />
                </div>
              </div>

              <AdvanceTargetMonthField
                targetMonthYear={formData.targetMonthYear}
                onChange={(targetMonthYear) => setFormData({ ...formData, targetMonthYear })}
              />

              <button type="submit" className="btn-modern btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Authorize Disbursement
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Advance Modal ── */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={() => { setIsEditModalOpen(false); setEditingAdv(null); }}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', padding: "2rem" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
               <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>Adjust Record</h2>
               <button onClick={() => { setIsEditModalOpen(false); setEditingAdv(null); }} className="modal-close">&times;</button>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid var(--glass-border)', marginBottom: '1rem' }}>
               <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.2rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: "0.05em" }}>Target Personnel</p>
               <p style={{ fontWeight: '800', fontSize: '1.05rem' }}>{editingAdv?.staff?.name}</p>
            </div>
            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <FormLabel>Revised Amount (₹)</FormLabel>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 700 }}>₹</span>
                  <input 
                    name="amount" 
                    required 
                    type="number" 
                    step="0.01" 
                    className="input-modern" 
                    style={{ paddingLeft: '2rem' }}
                    value={editingAdv?.amount || ""} 
                    onChange={(e) => setEditingAdv({...editingAdv, amount: e.target.value})} 
                  />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.4rem" }}>
                  <FormLabel>Deduct From Payslip Month</FormLabel>
                  <span style={{ fontSize: "0.68rem", color: "var(--brand-primary-light)", fontWeight: 700 }}>Change Target Month</span>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.6rem" }}>
                  <button
                    type="button"
                    onClick={() => setEditingAdv({ ...editingAdv, targetMonthYear: prevMonthStr })}
                    style={{
                      flex: 1, padding: "0.45rem 0.5rem", borderRadius: "10px", fontSize: "0.74rem", fontWeight: 800,
                      background: editingAdv?.targetMonthYear === prevMonthStr ? "var(--brand-primary)" : "var(--glass-hover)",
                      border: `1px solid ${editingAdv?.targetMonthYear === prevMonthStr ? "var(--brand-primary)" : "var(--glass-border)"}`,
                      color: editingAdv?.targetMonthYear === prevMonthStr ? "var(--text-on-primary)" : "var(--text-muted)", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "0.15rem", transition: "all 0.15s"
                    }}
                  >
                    <span>⬅️ Prev Month</span>
                    <span style={{ color: editingAdv?.targetMonthYear === prevMonthStr ? "var(--text-on-primary)" : "var(--brand-primary-light)", fontSize: "0.68rem", opacity: 0.9 }}>{formatYM(prevMonthStr)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAdv({ ...editingAdv, targetMonthYear: currentMonthStr })}
                    style={{
                      flex: 1, padding: "0.45rem 0.5rem", borderRadius: "10px", fontSize: "0.74rem", fontWeight: 800,
                      background: editingAdv?.targetMonthYear === currentMonthStr ? "var(--status-success)" : "var(--glass-hover)",
                      border: `1px solid ${editingAdv?.targetMonthYear === currentMonthStr ? "var(--status-success)" : "var(--glass-border)"}`,
                      color: editingAdv?.targetMonthYear === currentMonthStr ? "var(--text-on-primary)" : "var(--text-muted)", cursor: "pointer",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "0.15rem", transition: "all 0.15s"
                    }}
                  >
                    <span>📅 Current Month</span>
                    <span style={{ color: editingAdv?.targetMonthYear === currentMonthStr ? "var(--text-on-primary)" : "var(--status-success)", fontSize: "0.68rem", opacity: 0.9 }}>{formatYM(currentMonthStr)}</span>
                  </button>
                </div>

                <input 
                  type="month" 
                  className="input-modern"
                  value={editingAdv?.targetMonthYear || ""} 
                  onChange={(e) => setEditingAdv({ ...editingAdv, targetMonthYear: e.target.value })} 
                />
                <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "0.4rem", lineHeight: 1.4 }}>
                  Change which payslip will deduct this advance. It will strictly be deducted in that month only.
                </p>
              </div>

              <button type="submit" className="btn-modern btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                Update Ledger Record
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
