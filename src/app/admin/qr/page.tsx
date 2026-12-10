"use client";

import React, { useEffect, useState } from "react";

const GRAD_PALETTES = [
  ["#7c3aed", "#4c1d95"],
  ["#2563eb", "#1d4ed8"],
  ["#059669", "#047857"],
  ["#db2777", "#9d174d"],
  ["#d97706", "#b45309"],
  ["#0891b2", "#0e7490"],
];

const TerminalIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
);

export default function SlotManagement() {
  const [slots, setSlots] = useState<any[]>([]);
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newSlotName, setNewSlotName] = useState("");
  const [editingSlot, setEditingSlot] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const slotsRes = await fetch("/api/v1/slots");
      setSlots(await slotsRes.json());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/v1/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSlotName })
      });
      setIsSlotModalOpen(false);
      setNewSlotName("");
      fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch(`/api/v1/slots/${editingSlot.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingSlot.name })
      });
      setIsEditModalOpen(false);
      setEditingSlot(null);
      fetchData();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlot = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? All associated staff assignment history for this slot will be lost.`)) {
      return;
    }
    try {
      await fetch(`/api/v1/slots/${id}`, { method: "DELETE" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const FormLabel = ({ children }: { children: React.ReactNode }) => (
    <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
      {children}
    </label>
  );

  return (
    <div className="animate-slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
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
            📍
          </div>
          <div>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Staff Slots</h1>
            <p style={{ color: "rgba(255,255,255,0.86)", fontSize: "0.82rem", margin: "0.15rem 0 0 0" }}>Manage slots and terminal designations for the attendance roster.</p>
          </div>
        </div>
        <button
          onClick={() => setIsSlotModalOpen(true)}
          style={{
            position: "relative", zIndex: 1,
            padding: "0.55rem 1.15rem", fontSize: "0.84rem", fontWeight: 900, whiteSpace: "nowrap",
            borderRadius: "999px", border: "none", cursor: "pointer",
            background: "rgba(255,255,255,0.95)", color: "#4c1d95",
            boxShadow: "0 4px 12px rgba(0,0,0,0.16)"
          }}
        >
          + Add Slot
        </button>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.15rem" }}>
        {slots.map((slot: any, idx) => {
          const [c1, c2] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
          const hasActiveStaff = slot.profiles?.some((p: any) => p.isActive);
          const assignedStaffName = slot.profiles?.filter((p: any) => p.isActive)[0]?.name;

          return (
            <div 
              key={slot.id} 
              style={{
                borderRadius: "20px", overflow: "hidden",
                background: "var(--bg-card)",
                border: "1px solid var(--glass-border)",
                boxShadow: "var(--glass-shadow)",
                padding: "1.25rem 1.4rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
                position: "relative",
                transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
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
              {/* Colored top accent bar */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px", background: `linear-gradient(90deg, ${c1}, ${c2})` }} />

              {/* Upper Section: Icon + Edit */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{
                  width: "46px", height: "46px", borderRadius: "50%",
                  background: `linear-gradient(135deg, ${c1}, ${c2})`,
                  color: "#ffffff",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 6px 14px ${c1}38`
                }}>
                  <TerminalIcon />
                </div>

                <button 
                  onClick={() => { setEditingSlot(slot); setIsEditModalOpen(true); }}
                  style={{
                    background: "var(--bg-elevated)", border: "1px solid var(--glass-border)",
                    color: "var(--brand-primary-light)", borderRadius: "999px", padding: "0.35rem 0.85rem",
                    cursor: "pointer", fontSize: "0.7rem", fontWeight: "800", transition: "all 0.2s"
                  }}
                >
                  ✏️ Edit
                </button>
              </div>

              {/* Designation Name */}
              <div style={{ background: "var(--bg-elevated)", padding: "0.75rem 0.9rem", borderRadius: "14px", border: "1px solid var(--glass-border)" }}>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 900, margin: 0, color: "var(--text-main)" }}>{slot.name}</h3>
                <code style={{ fontSize: "0.68rem", color: "var(--text-muted)", fontWeight: 700 }}>
                  ID: {slot.id.slice(0, 8)}
                </code>
              </div>

              {/* Assignment Status Pill */}
              <div style={{ 
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                padding: "0.32rem 0.8rem", borderRadius: "999px", width: "fit-content",
                background: hasActiveStaff ? "rgba(16,185,129,0.12)" : "var(--bg-elevated)",
                border: `1px solid ${hasActiveStaff ? "rgba(16,185,129,0.28)" : "var(--glass-border)"}`
              }}>
                <div style={{
                  width: "7px", height: "7px", borderRadius: "50%",
                  background: hasActiveStaff ? "#10b981" : "var(--text-muted)"
                }} />
                <span style={{ fontSize: "0.74rem", fontWeight: 800, color: hasActiveStaff ? "var(--status-success)" : "var(--text-muted)" }}>
                  {hasActiveStaff ? `Assigned: ${assignedStaffName}` : "Unassigned"}
                </span>
              </div>
            </div>
          );
        })}

        {slots.length === 0 && (
          <div className="glass" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '6rem 2rem', borderRadius: "20px" }}>
             <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏗️</div>
            <h2 style={{ marginBottom: '0.5rem' }}>No Slots Provisioned</h2>
            <p style={{ color: 'var(--text-muted)' }}>Start by adding your first slot.</p>
          </div>
        )}
      </div>

      {/* Modern New Slot Modal */}
      {isSlotModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSlotModalOpen(false)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: "2rem" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
              <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>New Slot</h2>
              <button onClick={() => setIsSlotModalOpen(false)} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleCreateSlot} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <FormLabel>Slot Designation</FormLabel>
                <input name="name" required className="input-modern" placeholder="e.g. Front Counter, Bar Terminal" value={newSlotName} onChange={(e) => setNewSlotName(e.target.value)} />
              </div>
              <button type="submit" className="btn-modern btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
                {loading ? 'Initializing...' : 'Provision Slot'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modern Edit Slot Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={() => { setIsEditModalOpen(false); setEditingSlot(null); }}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px', padding: "2rem" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem' }}>
              <h2 className="text-gradient" style={{ fontSize: '1.5rem' }}>Update Slot</h2>
              <button onClick={() => { setIsEditModalOpen(false); setEditingSlot(null); }} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleUpdateSlot} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <FormLabel>Slot Designation</FormLabel>
                <input 
                  name="name" 
                  required 
                  className="input-modern" 
                  value={editingSlot?.name || ""} 
                  onChange={(e) => setEditingSlot({ ...editingSlot, name: e.target.value })} 
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                 <button type="button" onClick={() => handleDeleteSlot(editingSlot.id, editingSlot.name)} style={{ background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.2)', color: 'var(--brand-secondary)', padding: '0.75rem', borderRadius: '12px', cursor: 'pointer', transition: "all 0.2s" }} onMouseEnter={e => e.currentTarget.style.background = "rgba(244,63,94,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(244, 63, 94, 0.1)"}>
                   🗑️
                 </button>
                 <button type="submit" className="btn-modern btn-primary" style={{ flex: 1 }} disabled={loading}>
                  {loading ? 'Saving...' : 'Apply Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        @media print {
          .bottom-nav-modern, .sidebar-modern, .btn-modern, header, .modal-overlay {
            display: none !important;
          }
          .glass {
            border: 1px solid #ddd !important;
            background: #fff !important;
            color: #000 !important;
            box-shadow: none !important;
            break-inside: avoid;
            margin-bottom: 2rem;
          }
          .text-gradient {
            -webkit-text-fill-color: initial !important;
            color: #000 !important;
          }
          .main-content {
            padding: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
