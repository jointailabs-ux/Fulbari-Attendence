"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";

const GRAD_PALETTES = [
  ["#7c3aed", "#4c1d95"],
  ["#2563eb", "#1d4ed8"],
  ["#059669", "#047857"],
  ["#db2777", "#9d174d"],
  ["#d97706", "#b45309"],
  ["#0891b2", "#0e7490"],
];

function Avatar({ name, index, isActive }: { name: string; index: number; isActive: boolean }) {
  const [c1, c2] = GRAD_PALETTES[index % GRAD_PALETTES.length];
  const initials = name.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase();
  const dotColor = isActive ? "#10b981" : "#f43f5e";
  return (
    <div style={{ position: "relative", width: "48px", height: "48px", flexShrink: 0 }}>
      <div style={{
        width: "48px", height: "48px", borderRadius: "50%",
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 900, fontSize: "0.98rem", color: "white",
        boxShadow: `0 6px 14px ${c1}40`,
      }}>
        {initials}
      </div>
      <span style={{
        position: "absolute", right: 0, bottom: 0,
        width: "13px", height: "13px", borderRadius: "50%",
        background: dotColor,
        border: "2.5px solid var(--bg-card)",
      }} />
    </div>
  );
}

export default function StaffManagement() {
  const [staffList, setStaffList] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

  const [formData, setFormData] = useState({ name: "", phone: "", pin: "", monthlySalary: "", slotId: "" });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/v1/staff-onboard-data");
      const data = await res.json();
      if (data) {
        setStaffList(data.staffList || []);
        setSlots(data.slots || []);
        setAvailableSlots(data.availableSlots || []);
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { if (isAddModalOpen || isEditModalOpen) fetchData(); }, [isAddModalOpen, isEditModalOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setEditingStaff({ ...editingStaff, [name]: type === "checkbox" ? (e.target as any).checked : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/v1/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      setIsAddModalOpen(false);
      setFormData({ name: "", phone: "", pin: "", monthlySalary: "", slotId: "" });
      fetchData();
    } catch (e) { console.error(e); }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`/api/v1/staff/${editingStaff.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editingStaff) });
      setIsEditModalOpen(false); setEditingStaff(null); fetchData();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete ${name}? This will permanently remove all their records.`)) return;
    try { await fetch(`/api/v1/staff/${id}`, { method: "DELETE" }); fetchData(); }
    catch (e) { console.error(e); }
  };

  const filtered = useMemo(() => {
    return staffList.filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.phone || "").includes(search) ||
        (s.slot?.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (s.slot?.outlet?.name || "").toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        filterStatus === "all" ||
        (filterStatus === "active" && s.isActive) ||
        (filterStatus === "inactive" && !s.isActive);
      return matchSearch && matchStatus;
    });
  }, [staffList, search, filterStatus]);

  const activeCount = staffList.filter((s) => s.isActive).length;

  const FormLabel = ({ children }: { children: React.ReactNode }) => (
    <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {children}
    </label>
  );

  return (
    <div className="animate-slide-up" style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>

      {/* ── Deep Violet Header Banner ── */}
      <header className="violet-banner" style={{
        borderRadius: "22px",
        background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
        padding: "1.25rem 1.45rem",
        boxShadow: "0 12px 28px rgba(109, 40, 217, 0.24)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1rem"
      }}>
        <div style={{ position: "absolute", right: "-20px", top: "-25px", width: "140px", height: "140px", borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", position: "relative", zIndex: 1 }}>
          <div style={{ width: "46px", height: "46px", borderRadius: "14px", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.35rem", flexShrink: 0 }}>
            👥
          </div>
          <div>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Personnel Hub</h1>
            <p style={{ color: "rgba(255,255,255,0.88)", fontSize: "0.82rem", margin: "0.15rem 0 0 0", fontWeight: 600 }}>
              {activeCount} active · {staffList.length} total staff
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          style={{
            position: "relative", zIndex: 1,
            padding: "0.55rem 1.15rem", fontSize: "0.84rem", fontWeight: 900, whiteSpace: "nowrap",
            borderRadius: "999px", border: "none", cursor: "pointer",
            background: "rgba(255,255,255,0.95)", color: "#4c1d95",
            boxShadow: "0 4px 12px rgba(0,0,0,0.16)"
          }}
        >
          + Onboard Staff
        </button>
      </header>

      {/* ── Search + Filter Bar ── */}
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
        {/* Search */}
        <div style={{ position: "relative", flex: "1", minWidth: "220px" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            className="input-modern"
            placeholder="Search name, phone, slot, outlet..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2.5rem", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", borderRadius: "999px" }}
          />
        </div>

        {/* Status Filter Pills */}
        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
          {([
            { id: "all", label: "All", icon: "👥", activeBg: "linear-gradient(135deg, #6d28d9, #7c3aed)", activeColor: "#ffffff", dotColor: "#7c3aed" },
            { id: "active", label: "Active", icon: "✓", activeBg: "rgba(16, 185, 129, 0.14)", activeColor: "var(--status-success)", dotColor: "#10b981" },
            { id: "inactive", label: "Inactive", icon: "✕", activeBg: "rgba(244, 63, 94, 0.14)", activeColor: "var(--status-danger)", dotColor: "#f43f5e" },
          ] as const).map((f) => {
            const isActive = filterStatus === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilterStatus(f.id)}
                style={{
                  padding: "0.42rem 0.95rem", borderRadius: "999px",
                  border: isActive ? (f.id === "all" ? "1px solid transparent" : `1px solid ${f.dotColor}50`) : "1px solid var(--glass-border)",
                  cursor: "pointer", fontWeight: 800, fontSize: "0.78rem", fontFamily: "var(--font-heading)",
                  background: isActive ? f.activeBg : "var(--bg-card)",
                  color: isActive ? f.activeColor : "var(--text-muted)",
                  boxShadow: isActive && f.id === "all" ? "0 4px 12px rgba(109, 40, 217, 0.28)" : "var(--glass-shadow)",
                  display: "inline-flex", alignItems: "center", gap: "0.35rem",
                  transition: "all 0.2s ease",
                }}
              >
                <span style={{ color: isActive ? f.activeColor : f.dotColor, fontSize: "0.75rem" }}>{f.icon}</span>
                {f.label}
              </button>
            );
          })}
        </div>

        {search && (
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>
            {filtered.length} result{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* ── Staff Grid ── */}
      {filtered.length === 0 ? (
        <div className="glass" style={{ padding: "4rem 2rem", textAlign: "center", borderRadius: "20px" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔍</div>
          <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>
            {search ? `No staff matching "${search}"` : "No staff found. Start by onboarding someone."}
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "1.15rem" }}>
          {filtered.map((staff, idx) => {
            const [c1] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
            return (
              <div
                key={staff.id}
                style={{
                  borderRadius: "22px", overflow: "hidden",
                  background: "var(--bg-card)",
                  border: "1px solid var(--glass-border)",
                  boxShadow: "var(--glass-shadow)",
                  opacity: staff.isActive ? 1 : 0.62,
                  padding: "1.15rem 1.25rem",
                  display: "flex", flexDirection: "column", gap: "0.85rem",
                  transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
                  position: "relative",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; (e.currentTarget as HTMLDivElement).style.borderColor = `${c1}55`; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 14px 32px ${c1}1f, var(--glass-shadow)`; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ""; (e.currentTarget as HTMLDivElement).style.borderColor = "var(--glass-border)"; (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--glass-shadow)"; }}
              >
                {/* Top row: circular avatar + name/phone + status pill */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.65rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                    <Avatar name={staff.name} index={idx} isActive={staff.isActive} />
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 900, fontSize: "1rem", margin: 0, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{staff.name}</p>
                      <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.15rem 0 0 0", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        📞 {staff.phone}
                      </p>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: "0.1rem 0 0 0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        📍 {staff.slot?.outlet?.name || "—"}
                      </p>
                    </div>
                  </div>
                  <span style={{
                    padding: "0.28rem 0.65rem", borderRadius: "999px",
                    background: staff.isActive ? "rgba(16,185,129,0.12)" : "rgba(244,63,94,0.12)",
                    border: `1px solid ${staff.isActive ? "rgba(16,185,129,0.28)" : "rgba(244,63,94,0.28)"}`,
                    fontSize: "0.68rem", fontWeight: 800,
                    color: staff.isActive ? "var(--status-success)" : "var(--status-danger)",
                    display: "inline-flex", alignItems: "center", gap: "0.3rem",
                    flexShrink: 0, whiteSpace: "nowrap"
                  }}>
                    <span>{staff.isActive ? "●" : "○"}</span> {staff.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Inset Info Panel */}
                <div style={{ background: "var(--bg-elevated)", padding: "0.75rem 0.9rem", borderRadius: "16px", border: "1px solid var(--glass-border)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                  <div style={{ borderRight: "1px solid var(--glass-border)", paddingRight: "0.45rem", minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>☕ Assigned Slot</span>
                    <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {staff.slot?.name || "No Slot"}
                    </span>
                  </div>
                  <div style={{ paddingLeft: "0.25rem", minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>💰 Monthly Base</span>
                    <span style={{ fontSize: "0.84rem", fontWeight: 900, fontFamily: "monospace", color: "var(--status-success)" }}>
                      ₹{Number(staff.monthlySalary).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Pill Actions Row */}
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: "0.5rem", alignItems: "center" }}>
                  <Link href={`/admin/staff/${staff.id}`} style={{
                    padding: "0.52rem 0.5rem",
                    background: "linear-gradient(135deg, #6d28d9, #7c3aed)",
                    borderRadius: "999px",
                    fontSize: "0.74rem", fontWeight: 800, color: "#ffffff",
                    boxShadow: "0 4px 12px rgba(109, 40, 217, 0.25)",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem"
                  }}>
                    👤 Profile
                  </Link>
                  <button
                    onClick={() => { setEditingStaff(staff); setIsEditModalOpen(true); }}
                    style={{
                      padding: "0.52rem 0.5rem", borderRadius: "999px",
                      border: "1px solid var(--glass-border)", background: "var(--bg-elevated)",
                      color: "var(--brand-primary-light)", cursor: "pointer",
                      fontSize: "0.74rem", fontWeight: 800,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem"
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(staff.id, staff.name)}
                    style={{
                      padding: "0.52rem 0.5rem", borderRadius: "999px",
                      border: "1px solid rgba(244,63,94,0.22)", background: "rgba(244,63,94,0.08)",
                      color: "var(--status-danger)", cursor: "pointer",
                      fontSize: "0.74rem", fontWeight: 800,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem"
                    }}
                  >
                    🗑️ Drop
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Add Staff Modal ── */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px", padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
              <h2 className="text-gradient" style={{ fontSize: "1.5rem" }}>Onboard Staff</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <FormLabel>Slot Assignment</FormLabel>
                <select name="slotId" required className="input-modern" value={formData.slotId} onChange={handleInputChange}>
                  <option value="">Choose Slot</option>
                  {availableSlots.map((slot: any) => (
                    <option key={slot.id} value={slot.id}>{slot.name} ({slot.outlet?.name})</option>
                  ))}
                </select>
              </div>
              <div>
                <FormLabel>Full Name</FormLabel>
                <input name="name" required className="input-modern" placeholder="e.g. Ravi Kumar" value={formData.name} onChange={handleInputChange} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <FormLabel>Phone</FormLabel>
                  <input name="phone" required className="input-modern" placeholder="+91 98765 43210" value={formData.phone} onChange={handleInputChange} />
                </div>
                <div>
                  <FormLabel>Security PIN (6 digits)</FormLabel>
                  <input name="pin" required type="password" maxLength={6} className="input-modern" placeholder="••••••" value={formData.pin} onChange={handleInputChange} />
                </div>
              </div>
              <div>
                <FormLabel>Monthly Salary (₹)</FormLabel>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontWeight: 700 }}>₹</span>
                  <input name="monthlySalary" required type="number" step="1" className="input-modern" style={{ paddingLeft: "2rem" }} placeholder="25000" value={formData.monthlySalary} onChange={handleInputChange} />
                </div>
              </div>
              <button type="submit" className="btn-modern btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
                Finalize Onboarding
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── Edit Staff Modal ── */}
      {isEditModalOpen && editingStaff && (
        <div className="modal-overlay" onClick={() => { setIsEditModalOpen(false); setEditingStaff(null); }}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "560px", padding: "2rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
              <h2 className="text-gradient" style={{ fontSize: "1.5rem" }}>Edit · {editingStaff.name}</h2>
              <button onClick={() => { setIsEditModalOpen(false); setEditingStaff(null); }} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleUpdate} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Active toggle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid var(--glass-border)" }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "0.85rem" }}>Active Employment</p>
                  <p style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Toggle to suspend and free their slot.</p>
                </div>
                <div onClick={() => setEditingStaff({ ...editingStaff, isActive: !editingStaff.isActive })}
                  style={{ width: "46px", height: "24px", background: editingStaff.isActive ? "var(--brand-accent)" : "rgba(255,255,255,0.05)", borderRadius: "20px", position: "relative", cursor: "pointer", border: "1px solid var(--glass-border)", transition: "background 0.3s" }}>
                  <div style={{ width: "18px", height: "18px", background: "white", borderRadius: "50%", position: "absolute", top: "2px", left: editingStaff.isActive ? "24px" : "2px", transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)" }} />
                </div>
              </div>
              <div>
                <FormLabel>Slot Assignment</FormLabel>
                <select name="slotId" required className="input-modern" value={editingStaff.slotId} onChange={handleEditInputChange} disabled={!editingStaff.isActive}>
                  {slots.map((slot: any) => {
                    const isOtherAssigned = staffList.some(s => s.slotId === slot.id && s.id !== editingStaff.id && s.isActive);
                    if (isOtherAssigned) return null;
                    return <option key={slot.id} value={slot.id}>{slot.name} ({slot.outlet?.name})</option>;
                  })}
                </select>
              </div>
              <div>
                <FormLabel>Legal Name</FormLabel>
                <input name="name" required className="input-modern" value={editingStaff.name} onChange={handleEditInputChange} />
              </div>
              <div>
                <FormLabel>Security PIN (6 digits) — leave blank to keep</FormLabel>
                <input name="pin" type="password" maxLength={6} className="input-modern" placeholder="••••••" value={editingStaff.pin || ""} onChange={handleEditInputChange} />
              </div>
              <div>
                <FormLabel>Monthly Salary (₹)</FormLabel>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontWeight: 700 }}>₹</span>
                  <input name="monthlySalary" required type="number" step="1" className="input-modern" style={{ paddingLeft: "2rem" }} value={editingStaff.monthlySalary} onChange={handleEditInputChange} />
                </div>
              </div>
              <button type="submit" className="btn-modern btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>Apply Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
