"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import SalaryBreakdown from "../../../components/SalaryBreakdown";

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
    <div style={{ width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0, background: `linear-gradient(135deg, ${c1}, ${c2})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: "0.95rem", color: "white", boxShadow: `0 4px 10px ${c1}40` }}>
      {initials}
    </div>
  );
}

interface LeaveBalanceTarget {
    staffId: string;
    name: string;
    currentFreeLeaves: number;
    automaticFreeLeaves: number;
    adjustment: { earnedLeaves: number; reason: string | null } | null;
}

function LeaveBalanceModal({
    staff,
    month,
    onClose,
    onSaved,
}: {
    staff: LeaveBalanceTarget;
    month: string;
    onClose: () => void;
    onSaved: () => Promise<boolean>;
}) {
    const [earnedLeaves, setEarnedLeaves] = useState(String(staff.currentFreeLeaves));
    const [reason, setReason] = useState(staff.adjustment?.reason || "");
    const [adminPin, setAdminPin] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const save = async (value: number | null) => {
      if (value !== null && (!Number.isInteger(value) || value < 0 || value > 4)) {
        setError("Enter a whole number from 0 to 4.");
        return;
      }
      if (!/^\d{6}$/.test(adminPin)) {
        setError("Enter the 6-digit Admin PIN.");
        return;
      }

      setSubmitting(true);
      setError("");
      try {
        const res = await fetch("/api/v1/admin/leave-balance", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            staffId: staff.staffId,
            monthYear: month,
            earnedLeaves: value,
            reason: value === null ? null : reason,
            adminPin,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Failed to update leave earned.");
          return;
        }
        const refreshed = await onSaved();
        if (!refreshed) {
          setError("Saved, but payroll could not refresh. Close this window and tap Recalculate.");
          return;
        }
        onClose();
      } catch (requestError) {
        console.error("Leave balance update failed:", requestError);
        setError("Network error. Please try again.");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="glass modal-content animate-slide-up" onClick={event => event.stopPropagation()} style={{ maxWidth: "430px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 className="text-gradient" style={{ fontSize: "1.4rem", margin: 0 }}>Edit Leave Earned</h2>
            <button type="button" onClick={onClose} className="modal-close" aria-label="Close">&times;</button>
          </div>
          <p style={{ color: "var(--text-main)", fontWeight: 700, margin: "0 0 0.3rem" }}>{staff.name} · {month}</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", margin: "0 0 1rem" }}>
            Automatic balance: {staff.automaticFreeLeaves} of 4 days
          </p>

          <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
            Leave earned (0–4 days)
          </label>
          <input
            type="number"
            className="input-modern"
            min={0}
            max={4}
            step={1}
            value={earnedLeaves}
            onChange={event => setEarnedLeaves(event.target.value)}
            style={{ width: "100%", marginBottom: "0.75rem" }}
          />
          <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
            Note (optional)
          </label>
          <textarea
            className="input-modern"
            maxLength={250}
            rows={2}
            value={reason}
            onChange={event => setReason(event.target.value)}
            placeholder="Reason for this adjustment"
            style={{ width: "100%", resize: "vertical", marginBottom: "0.75rem" }}
          />
          <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
            Admin PIN
          </label>
          <input
            type="password"
            className="input-modern"
            inputMode="numeric"
            maxLength={6}
            autoComplete="current-password"
            value={adminPin}
            onChange={event => setAdminPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="Enter your 6-digit PIN"
            style={{ width: "100%", marginBottom: "0.75rem" }}
          />
          <p style={{ color: "var(--text-muted)", fontSize: "0.72rem", margin: "0 0 0.9rem" }}>
            New payroll calculations use this balance. Released payroll stays unchanged.
          </p>
          {error && <p role="alert" style={{ color: "#fb7185", fontSize: "0.8rem", margin: "0 0 0.75rem" }}>{error}</p>}
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button
              type="button"
              className="btn-modern btn-primary"
              style={{ flex: 1 }}
              disabled={submitting}
              onClick={() => save(earnedLeaves.trim() === "" ? Number.NaN : Number(earnedLeaves))}
            >
              {submitting ? "Saving..." : "Save & Recalculate"}
            </button>
            {staff.adjustment && (
              <button
                type="button"
                className="btn-modern"
                style={{ flex: 1 }}
                disabled={submitting}
                onClick={() => save(null)}
              >
                Restore Automatic
              </button>
            )}
          </div>
        </div>
      </div>
    );
}

// ─── Audit Trail Modal ────────────────────────────────────────────────────────
function AuditModal({ r, pfEnabled, onClose }: { r: any; pfEnabled: boolean; onClose: () => void }) {
  const totalDays = r.metrics.totalDaysInMonth;
  const daysElapsed = r.metrics.daysElapsed ?? totalDays;
  const dailyWage = parseFloat(r.metrics.dailyWage.toFixed(2));
  const daysPresent = r.metrics.daysPresent;
  const workedGross = parseFloat((r.metrics.workedGross ?? (daysPresent * dailyWage)).toFixed(2));
  const freeLeaves = r.metrics.freeLeaves ?? 0;
  const weeklyBreakdown: Array<{ weekLabel: string; daysWorked: number; daysInMonth: number; earned: boolean }> =
    r.weeklyFreeLeaveBreakdown ?? [];
  
  const rawAbsentDays = r.metrics.rawAbsences ?? (r.metrics.fullLeaves ?? Math.max(0, daysElapsed - daysPresent));
  const satCount = r.weekendAbsences?.saturdays || 0;
  const sunCount = r.weekendAbsences?.sundays || 0;
  const occCount = r.occasionAbsences?.count || 0;

  const weightedLeaves = parseFloat((r.metrics.weightedLeavesTaken ?? rawAbsentDays).toFixed(2));
  const normalAbsences = r.metrics.normalAbsences ?? Math.max(0, rawAbsentDays - (r.weekendAbsences?.total || 0) - (r.occasionAbsences?.count || 0));
  const unpaidAbsences = parseFloat((r.metrics.unexcusedAbsences !== undefined
    ? r.metrics.unexcusedAbsences
    : Math.max(0, weightedLeaves - freeLeaves)).toFixed(2));
  const absencePenaltyAmount = parseFloat((r.metrics.penaltyAbsence ?? (unpaidAbsences * dailyWage)).toFixed(2));
  
  const freeLeavesUsedCount = parseFloat(Math.min(freeLeaves, weightedLeaves).toFixed(2));
  const freeLeaveAmount = parseFloat((r.metrics.freeLeaveAmount ?? (freeLeavesUsedCount * dailyWage)).toFixed(2));
  const unusedFreeLeaves = r.unusedFreeLeaves ?? r.metrics?.unusedFreeLeaves ?? Math.max(0, freeLeaves - freeLeavesUsedCount);
  const unusedLeaveAmount = r.unusedLeaveAmount ?? r.metrics?.unusedLeaveAmount ?? 0;
  const potentialUnusedLeaveAmount = r.potentialUnusedLeaveAmount ?? r.metrics?.potentialUnusedLeaveAmount ?? parseFloat((unusedFreeLeaves * dailyWage).toFixed(2));
  const showUnusedLeavePay = r.showUnusedLeavePay ?? r.metrics?.showUnusedLeavePay ?? false;

  const earnedGross = parseFloat(r.simpleRaw ?? (r.metrics.earnedTillNow ?? (workedGross + freeLeaveAmount + unusedLeaveAmount - absencePenaltyAmount)).toFixed(2));
  const advanceDebt = parseFloat(r.totalAdvance);
  const advanceDeducted = parseFloat(r.simpleAdvanceDeducted);
  const remainingAdvance = parseFloat(Math.max(0, advanceDebt - advanceDeducted).toFixed(2));
  const pf = pfEnabled ? parseFloat(r.simplePf) : 0;
  const netPayable = parseFloat(r.simpleFinal);

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{ background: "var(--surface-overlay)", border: "1px solid var(--glass-border)", borderRadius: "24px", width: "100%", maxWidth: "680px", maxHeight: "92vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 64px rgba(15, 10, 30, 0.35)", animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)", overflow: "hidden" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Deep Violet Header */}
        <div className="violet-banner" style={{ padding: "1.25rem 1.4rem 1.1rem", background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)", flexShrink: 0, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: "-20px", top: "-25px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,0.08)", pointerEvents: "none" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>🧾</div>
              <div>
                <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.85)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>How pay is calculated</p>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 900, margin: 0, color: "#ffffff" }}>{r.name}</h3>
              </div>
            </div>
            <button onClick={onClose} style={{ width: "32px", height: "32px", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.16)", color: "#ffffff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.95rem", fontWeight: 800 }} aria-label="Close">✕</button>
          </div>

          {/* Quick Summary Pill Bar */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.4rem", marginTop: "0.95rem", padding: "0.7rem 0.8rem", background: "rgba(255,255,255,0.14)", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.22)", position: "relative", zIndex: 1 }}>
            <div style={{ textAlign: "center" }}>
              <span style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.82)", fontWeight: 700, display: "block" }}>Worked</span>
              <span style={{ fontSize: "1.05rem", fontWeight: 900, color: "#ffffff" }}>{daysPresent} days</span>
            </div>
            <div style={{ textAlign: "center", borderLeft: "1px solid rgba(255,255,255,0.22)" }}>
              <span style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.82)", fontWeight: 700, display: "block" }}>Leave earned</span>
              <span style={{ fontSize: "1.05rem", fontWeight: 900, color: "#ffffff" }}>{freeLeaves} of 4 days</span>
            </div>
            <div style={{ textAlign: "center", borderLeft: "1px solid rgba(255,255,255,0.22)" }}>
              <span style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.82)", fontWeight: 800, display: "block" }}>To pay</span>
              <span style={{ fontSize: "1.05rem", fontWeight: 900, color: netPayable >= 0 ? "#a7f3d0" : "#fecdd3" }}>
                {netPayable < 0 ? "-" : ""}₹{Math.abs(netPayable).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Steps Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <SalaryBreakdown
            viewer="owner"
            showSummary={false}
            monthlySalary={r.monthlySalary}
            totalDays={totalDays}
            daysElapsed={daysElapsed}
            isMonthCompleted={r.metrics.isMonthCompleted ?? daysElapsed >= totalDays}
            daysPresent={daysPresent}
            dailyWage={dailyWage}
            workedGross={workedGross}
            freeLeaves={freeLeaves}
            automaticFreeLeaves={r.automaticFreeLeaves ?? r.metrics.automaticFreeLeaves}
            leaveBalanceAdjustment={r.leaveBalanceAdjustment ?? r.metrics.leaveBalanceAdjustment}
            weeklyFreeLeaveBreakdown={weeklyBreakdown}
            rawAbsentDays={rawAbsentDays}
            normalAbsences={normalAbsences}
            satCount={satCount}
            sunCount={sunCount}
            occCount={occCount}
            countedAbsenceDays={weightedLeaves}
            freeLeavesUsed={freeLeavesUsedCount}
            uncoveredAbsences={unpaidAbsences}
            freeLeaveAmount={freeLeaveAmount}
            unusedFreeLeaves={unusedFreeLeaves}
            unusedLeaveAmount={unusedLeaveAmount}
            potentialUnusedLeaveAmount={potentialUnusedLeaveAmount}
            showUnusedLeavePay={showUnusedLeavePay}
            absenceCutAmount={absencePenaltyAmount}
            absentBreakdown={r.absentBreakdown ?? []}
            grossEarned={earnedGross}
            advanceDebt={advanceDebt}
            advanceDeducted={advanceDeducted}
            remainingAdvance={remainingAdvance}
            advanceDetails={r.advanceDetails ?? []}
            pfAmount={pfEnabled ? pf : 0}
            netPayable={netPayable}
            todayShiftStatus={r.todayShiftStatus}
          />
        </div>
        {/* Footer */}
        <div style={{ padding: "0.85rem 1.4rem", borderTop: "1px solid var(--glass-border)", background: "var(--bg-card)", display: "flex", gap: "0.65rem", flexShrink: 0 }}>
          <Link href={`/admin/staff/${r.staffId}`} style={{ flex: 1, textAlign: "center", padding: "0.65rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", color: "var(--brand-primary-light)", fontSize: "0.8rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem" }}>
            👤 Full Profile →
          </Link>
          <button onClick={onClose} style={{ flex: 1, padding: "0.65rem", background: "linear-gradient(135deg, #6d28d9, #7c3aed)", border: "none", borderRadius: "999px", color: "#ffffff", cursor: "pointer", fontWeight: 800, fontSize: "0.82rem", boxShadow: "0 4px 12px rgba(109, 40, 217, 0.28)" }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Activity Timeline Modal (matches dashboard design) ───────────────────────
interface BreakLog { id: string; startTime: string; endTime: string | null; }
interface ActivityStaff {
  id: string; name: string; state: string;
  startTime: string | null; endTime: string | null;
  breaks: BreakLog[]; breakTimeStr?: string;
}

const EV_STYLE: Record<string, { dot: string; bg: string; text: string; border: string }> = {
  SHIFT_START: { dot: "#10b981", bg: "rgba(16,185,129,0.13)", text: "#10b981", border: "rgba(16,185,129,0.25)" },
  BREAK_START: { dot: "#f59e0b", bg: "rgba(245,158,11,0.13)", text: "#fbbf24", border: "rgba(245,158,11,0.25)" },
  BREAK_END:   { dot: "#06b6d4", bg: "rgba(6,182,212,0.13)",  text: "#67e8f9", border: "rgba(6,182,212,0.25)"  },
  SHIFT_END:   { dot: "#f43f5e", bg: "rgba(244,63,94,0.13)",  text: "#fb7185", border: "rgba(244,63,94,0.25)"  },
};

function ActivityModal({ staffId, staffName, month, onClose }: { staffId: string; staffName: string; month: string; onClose: () => void }) {
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState<any[]>([]); // [{date, activity}]

  useEffect(() => {
    const fetchMonth = async () => {
      try {
        const res = await fetch(`/api/v1/staff/${staffId}/attendance?month=${month}`);
        if (!res.ok) throw new Error("failed");
        const data = await res.json(); // { "YYYY-MM-DD": { startTime, endTime, breaks, status, workHours, breakDurationMs } }
        const parsed = Object.entries(data)
          .filter(([, v]: any) => v.startTime)
          .map(([date, v]: any) => ({ date, ...v }))
          .sort((a: any, b: any) => a.date.localeCompare(b.date));
        setDays(parsed);
      } catch { /* silent */ }
      finally { setLoading(false); }
    };
    fetchMonth();
  }, [staffId, month]);

  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

  const fmtDate = (d: string) => {
    const [y, m, day] = d.split("-");
    return new Date(parseInt(y), parseInt(m) - 1, parseInt(day)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{ background: "var(--surface-overlay)", border: "1px solid var(--glass-border)", borderRadius: "24px", width: "100%", maxWidth: "440px", maxHeight: "88vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 64px rgba(15, 10, 30, 0.35)", animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)", overflow: "hidden" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: "1.3rem 1.4rem 0.9rem", flexShrink: 0, borderBottom: "1px solid var(--glass-border)", background: "var(--bg-elevated)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(124, 58, 237, 0.14)", border: "1px solid rgba(124, 58, 237, 0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>📋</div>
              <div>
                <p style={{ fontSize: "0.62rem", color: "var(--brand-primary-light)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>Monthly Activity</p>
                <h3 style={{ fontSize: "1rem", fontWeight: 900, margin: 0, color: "var(--text-main)" }}>{staffName}</h3>
              </div>
            </div>
            <button onClick={onClose} className="modal-close" aria-label="Close">✕</button>
          </div>
          <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.6rem 0 0 0" }}>📅 {month} — Shift logs with break details</p>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0.25rem 1.4rem 0.75rem" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "3rem" }}>
              <div style={{ fontSize: "2rem", animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
              <p style={{ color: "var(--text-muted)", marginTop: "0.5rem", fontSize: "0.85rem" }}>Loading activity...</p>
            </div>
          ) : days.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🍃</div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No shifts recorded for this month.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
              {days.map((day: any) => {
                // Build mini timeline for this day
                type TLEv = { type: string; time: string; label: string };
                const evs: TLEv[] = [];
                if (day.startTime) evs.push({ type: "SHIFT_START", time: day.startTime, label: "Shift In" });
                (day.breaks || []).forEach((b: any, i: number) => {
                  evs.push({ type: "BREAK_START", time: b.startTime, label: `Break ${i + 1}` });
                  if (b.endTime) evs.push({ type: "BREAK_END", time: b.endTime, label: `Resumed` });
                });
                if (day.endTime) evs.push({ type: "SHIFT_END", time: day.endTime, label: "Shift Out" });
                evs.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

                const workHrs = parseFloat(day.workHours || "0");
                const breakMins = day.breakDurationMs ? Math.round(day.breakDurationMs / 60000) : 0;

                return (
                  <div key={day.date} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "0.85rem 1rem", overflow: "hidden" }}>
                    {/* Date row */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                      <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "var(--text-main)" }}>{fmtDate(day.date)}</span>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#10b981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", padding: "0.15rem 0.5rem", borderRadius: "6px" }}>
                          {workHrs.toFixed(2)} hrs
                        </span>
                        {breakMins > 0 && (
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#f59e0b", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", padding: "0.15rem 0.5rem", borderRadius: "6px" }}>
                            {breakMins < 60 ? `${breakMins}m brk` : `${Math.floor(breakMins/60)}h ${breakMins%60}m brk`}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Mini timeline */}
                    <div style={{ display: "flex", gap: "0.3rem", flexWrap: "wrap" }}>
                      {evs.map((ev, i) => {
                        const s = EV_STYLE[ev.type] || EV_STYLE.SHIFT_START;
                        return (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.3rem", background: s.bg, border: `1px solid ${s.border}`, borderRadius: "8px", padding: "0.25rem 0.5rem" }}>
                            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
                            <span style={{ fontSize: "0.65rem", fontWeight: 700, color: s.text }}>{ev.label}</span>
                            <span style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{fmtTime(ev.time)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "0.85rem 1.4rem", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: "0.6rem", flexShrink: 0 }}>
          <Link href={`/admin/staff/${staffId}`} style={{ flex: 1, textAlign: "center", padding: "0.65rem", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem", transition: "all 0.2s" }}>
            👤 Full Profile →
          </Link>
          <button onClick={onClose} style={{ flex: 1, padding: "0.65rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "12px", color: "var(--text-main)", cursor: "pointer", fontWeight: 700, fontSize: "0.78rem" }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function PayrollAttendanceModal({
  staff,
  month,
  onClose,
  onSaved,
}: {
  staff: { staffId: string; name: string };
  month: string;
  onClose: () => void;
  onSaved: () => Promise<boolean>;
}) {
  const todayIso = new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const defaultDate = todayIso.startsWith(month) ? todayIso : `${month}-01`;

  const [date, setDate] = useState(defaultDate);
  const [dateLoading, setDateLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<"PRESENT" | "HALF_DAY" | "ABSENT">("ABSENT");
  const [hasAdjustment, setHasAdjustment] = useState(false);
  const [status, setStatus] = useState<"PRESENT" | "HALF_DAY" | "ABSENT">("PRESENT");
  const [reason, setReason] = useState("");
  const [adminPin, setAdminPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    setDateLoading(true);
    fetch(`/api/v1/admin/attendance?date=${date}`)
      .then(res => (res.ok ? res.json() : null))
      .then(data => {
        if (!active || !data) return;
        const match = (data.roster || []).find((r: any) => r.id === staff.staffId);
        if (match) {
          const effective = (match.adjustment?.status || match.presenceStatus || "ABSENT") as "PRESENT" | "HALF_DAY" | "ABSENT";
          setCurrentStatus(effective);
          setStatus(effective);
          setHasAdjustment(Boolean(match.adjustment));
          setReason(match.adjustment?.reason || "");
        } else {
          setCurrentStatus("ABSENT");
          setStatus("PRESENT");
          setHasAdjustment(false);
          setReason("");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDateLoading(false);
      });
    return () => { active = false; };
  }, [date, staff.staffId]);

  const save = async (targetStatus: "PRESENT" | "HALF_DAY" | "ABSENT" | "AUTO") => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError("Choose a valid attendance date.");
      return;
    }
    if (date > todayIso) {
      setError("Future attendance cannot be corrected.");
      return;
    }
    if (!/^\d{6}$/.test(adminPin)) {
      setError("Enter the 6-digit Admin PIN.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/v1/admin/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: staff.staffId,
          date,
          status: targetStatus,
          reason: targetStatus === "AUTO" ? null : reason,
          adminPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update attendance.");
        return;
      }
      await onSaved();
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass modal-content animate-slide-up" onClick={e => e.stopPropagation()} style={{ maxWidth: "440px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 className="text-gradient" style={{ fontSize: "1.4rem", margin: 0 }}>Manual Attendance</h2>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">&times;</button>
        </div>
        <p style={{ color: "var(--text-main)", fontWeight: 800, margin: "0 0 0.75rem" }}>{staff.name}</p>

        <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
          Date
        </label>
        <input
          type="date"
          className="input-modern"
          max={todayIso}
          value={date}
          onChange={e => setDate(e.target.value)}
          style={{ width: "100%", marginBottom: "0.55rem" }}
        />
        <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", margin: "0 0 0.9rem" }}>
          {dateLoading
            ? `Checking ${date} status...`
            : `Current status: ${currentStatus === "PRESENT" ? "Present" : currentStatus === "HALF_DAY" ? "Half Day" : "Absent"}${hasAdjustment ? " (manual)" : ""}`}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "0.95rem" }}>
          {([
            { id: "PRESENT", label: "✓ Present", color: "#10b981", bg: "rgba(16,185,129,0.12)" },
            { id: "HALF_DAY", label: "🌓 Half Day", color: "#f59e0b", bg: "rgba(245,158,11,0.14)" },
            { id: "ABSENT", label: "✕ Absent", color: "#f43f5e", bg: "rgba(244,63,94,0.12)" },
          ] as const).map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatus(opt.id)}
              style={{
                padding: "0.7rem 0.4rem",
                borderRadius: "10px",
                border: `1px solid ${status === opt.id ? opt.color : "var(--glass-border)"}`,
                background: status === opt.id ? opt.bg : "transparent",
                color: status === opt.id ? opt.color : "var(--text-muted)",
                fontWeight: 800,
                fontSize: "0.78rem",
                cursor: "pointer",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
          Note (optional)
        </label>
        <textarea
          className="input-modern"
          maxLength={250}
          rows={2}
          value={reason}
          onChange={e => setReason(e.target.value)}
          placeholder="Reason for manual attendance"
          style={{ width: "100%", resize: "vertical", marginBottom: "0.75rem" }}
        />

        <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
          Admin PIN
        </label>
        <input
          type="password"
          className="input-modern"
          inputMode="numeric"
          maxLength={6}
          value={adminPin}
          onChange={e => setAdminPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="Enter your 6-digit PIN"
          style={{ width: "100%", marginBottom: "0.75rem" }}
        />

        {error && <p role="alert" style={{ color: "var(--status-danger)", fontSize: "0.8rem", margin: "0 0 0.75rem" }}>{error}</p>}

        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button type="button" className="btn-modern btn-primary" style={{ flex: 1 }} disabled={submitting || dateLoading} onClick={() => save(status)}>
            {submitting ? "Saving..." : "Save & Recalculate"}
          </button>
          {hasAdjustment && (
            <button type="button" className="btn-modern btn-secondary" style={{ flex: 1 }} disabled={submitting || dateLoading} onClick={() => save("AUTO")}>
              Restore Automatic
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function PayrollCalculationPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [results, setResults] = useState<any[]>([]);
  const [releasedRecords, setReleasedRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selections, setSelections] = useState<Record<string, "strict" | "simple">>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [pfEnabled, setPfEnabled] = useState(false);
  const [auditModal, setAuditModal] = useState<any | null>(null);
  const [activityModal, setActivityModal] = useState<{ id: string; name: string } | null>(null);
  const [leaveBalanceTarget, setLeaveBalanceTarget] = useState<LeaveBalanceTarget | null>(null);
  const [attendanceModal, setAttendanceModal] = useState<{ staffId: string; name: string } | null>(null);

  const fetchData = async (): Promise<boolean> => {
    setLoading(true);
    try {
      const [calcRes, releaseRes] = await Promise.all([
        fetch(`/api/v1/payroll/calculate?month=${month}&pf=${pfEnabled}`),
        fetch(`/api/v1/payroll/release?month=${month}`),
      ]);
      if (!calcRes.ok || !releaseRes.ok) throw new Error("Failed to load payroll data.");
      const calcData = await calcRes.json();
      const releaseData = await releaseRes.json();
      if (!Array.isArray(calcData) || !Array.isArray(releaseData)) {
        throw new Error("Payroll returned an invalid response.");
      }
      setResults(calcData);
      setReleasedRecords(releaseData);
      const init: Record<string, "strict" | "simple"> = {};
      calcData.forEach((r: any) => { init[r.staffId] = "simple"; });
      setSelections(init);
      return true;
    } catch (e) {
      console.error("Payroll refresh failed:", e);
      return false;
    }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [month, pfEnabled]);

  const handleRelease = async (r: any) => {
    const mode = selections[r.staffId];
    const finalPayable = mode === "strict" ? r.strictFinal : r.simpleFinal;
    const finalAdv = mode === "strict" ? r.strictAdvanceDeducted : r.simpleAdvanceDeducted;
    if (!confirm(`Release ₹${finalPayable} to ${r.name} for ${month}?`)) return;
    try {
      const res = await fetch("/api/v1/payroll/release", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: r.staffId, monthYear: month, strictSalary: r.strictRaw, simpleSalary: r.simpleRaw, selectedMode: mode.toUpperCase(), finalPayable: parseFloat(finalPayable), advancesDeducted: parseFloat(finalAdv) }),
      });
      if (res.ok) { alert("Salary released successfully!"); fetchData(); }
      else { const err = await res.json(); alert(err.error || "Failed to release salary"); }
    } catch { alert("Network error"); }
  };

  const totalReleased = releasedRecords.reduce((acc, c) => acc + c.finalPayable, 0);
  const pendingDrafts = results
    .filter(r => !releasedRecords.some(rr => rr.staffId === r.staffId))
    .filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const pendingCount = results.filter(r => !releasedRecords.some(rr => rr.staffId === r.staffId)).length;

  return (
    <>
      <div className="animate-slide-up" style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>

        {/* Deep Violet Header */}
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
              💸
            </div>
            <div>
              <h1 style={{ fontSize: "1.55rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Financial Hub</h1>
              <p style={{ color: "rgba(255,255,255,0.86)", fontSize: "0.82rem", margin: "0.15rem 0 0 0" }}>Monthly payroll generation and disbursement.</p>
            </div>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid-auto">
          {/* Total Released */}
          <div className="glass dashboard-stat" data-tone="green" style={{ position: "relative", overflow: "hidden", borderRadius: "18px", background: "var(--bg-card)", border: "1px solid var(--glass-border)", padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <div className="dashboard-stat-accent" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: "0.25rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Salary Expense</span>
              <div className="dashboard-stat-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
            </div>
            <h3 style={{ fontSize: "1.6rem", fontWeight: 900, fontFamily: "var(--font-heading)", color: "var(--text-main)" }}>₹{totalReleased.toLocaleString("en-IN")}</h3>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>From {releasedRecords.length} completed payouts ({month})</div>
          </div>

          {/* Pending */}
          <div className="glass dashboard-stat" data-tone="amber" style={{ position: "relative", overflow: "hidden", borderRadius: "18px", background: "var(--bg-card)", border: "1px solid var(--glass-border)", padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <div className="dashboard-stat-accent" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: "0.25rem" }}>
              <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Pending Payouts</span>
              <div className="dashboard-stat-icon" style={{ width: "32px", height: "32px", borderRadius: "8px", border: "1px solid", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
              </div>
            </div>
            <h3 style={{ fontSize: "1.6rem", fontWeight: 900, fontFamily: "var(--font-heading)", color: "var(--text-main)" }}>{pendingCount}</h3>
            <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>Awaiting authorization ({month})</div>
          </div>

          {/* Month picker */}
          <div className="glass dashboard-stat" data-tone="blue" style={{ position: "relative", overflow: "hidden", borderRadius: "18px", background: "var(--bg-card)", border: "1px solid var(--glass-border)", padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem", justifyContent: "space-between" }}>
            <div className="dashboard-stat-accent" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3px" }} />
            <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: "0.25rem" }}>Select Cycle</span>
            <input type="month" className="input-modern" style={{ width: "100%", padding: "0.45rem 0.75rem", fontSize: "0.85rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", marginTop: "0.2rem" }} value={month} onChange={(e) => setMonth(e.target.value)} />
          </div>

          {/* PF toggle */}
          <div className="glass dashboard-stat" data-tone="violet" style={{ position: "relative", overflow: "hidden", borderRadius: "18px", background: "var(--bg-card)", border: "1px solid var(--glass-border)", padding: "1.1rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem", justifyContent: "space-between" }}>
            <div className="dashboard-stat-accent" style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px" }} />
            <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginTop: "0.25rem" }}>PF Deduction (12%)</span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginTop: "0.4rem" }}>
              <button onClick={() => setPfEnabled(!pfEnabled)} style={{ width: "48px", height: "26px", borderRadius: "13px", background: pfEnabled ? "var(--brand-primary)" : "var(--bg-elevated)", border: "none", cursor: "pointer", position: "relative", transition: "all 0.3s" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#fff", position: "absolute", top: "3px", left: pfEnabled ? "25px" : "3px", transition: "all 0.3s", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
              </button>
              <span style={{ fontSize: "0.85rem", fontWeight: 750, color: pfEnabled ? "var(--brand-primary-light)" : "var(--text-muted)" }}>{pfEnabled ? "ENABLED" : "DISABLED"}</span>
            </div>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative", width: "100%", maxWidth: "450px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" className="input-modern" placeholder="Search personnel by name…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ paddingLeft: "2.3rem", paddingTop: "0.55rem", paddingBottom: "0.55rem", fontSize: "0.85rem" }} />
        </div>

        {/* Draft Payroll Matrix */}
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>Draft Payroll Matrix</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Review calculations and release payouts.</p>
            </div>
            <button className="btn-modern btn-secondary" onClick={() => fetchData()} disabled={loading} style={{ padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
              {loading ? "Processing..." : "Recalculate"}
            </button>
          </div>

          {pendingDrafts.length === 0 ? (
            <div className="glass" style={{ padding: "4rem 2rem", textAlign: "center", borderRadius: "20px" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🎯</div>
              <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>
                {searchQuery ? `No drafts matching "${searchQuery}"` : `All payouts released for ${month}!`}
              </p>
            </div>
          ) : (
            <div className="payroll-drafts-grid">
              {pendingDrafts.map((r: any, idx: number) => {
                const [c1, c2] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
                const totalDays = r.metrics.totalDaysInMonth;
                const daysElapsed = r.metrics.daysElapsed ?? totalDays;
                const isMonthCompleted = r.metrics.isMonthCompleted ?? (daysElapsed >= totalDays);
                const dailyWage = parseFloat(r.metrics.dailyWage.toFixed(2));
                const daysPresent = r.metrics.daysPresent;
                const workedGross = parseFloat((r.metrics.workedGross ?? (daysPresent * dailyWage)).toFixed(2));
                const freeLeaves = r.metrics.freeLeaves ?? 0;
                
                const rawAbsentDays = r.metrics.rawAbsences ?? (r.metrics.fullLeaves ?? Math.max(0, daysElapsed - daysPresent));
                const satCount = r.weekendAbsences?.saturdays || 0;
                const sunCount = r.weekendAbsences?.sundays || 0;
                const occCount = r.occasionAbsences?.count || 0;

                const weightedLeaves = parseFloat((r.metrics.weightedLeavesTaken ?? rawAbsentDays).toFixed(2));
                const normalAbsences = r.metrics.normalAbsences ?? Math.max(0, rawAbsentDays - (r.weekendAbsences?.total || 0) - (r.occasionAbsences?.count || 0));
                const unpaidAbsences = parseFloat((r.metrics.unexcusedAbsences !== undefined
                  ? r.metrics.unexcusedAbsences
                  : Math.max(0, weightedLeaves - freeLeaves)).toFixed(2));
                const absencePenaltyAmount = parseFloat((r.metrics.penaltyAbsence ?? (unpaidAbsences * dailyWage)).toFixed(2));
                const freeLeavesUsedCount = parseFloat(Math.min(freeLeaves, weightedLeaves).toFixed(2));
                const freeLeaveAmount = parseFloat((r.metrics.freeLeaveAmount ?? (freeLeavesUsedCount * dailyWage)).toFixed(2));
                const unusedFreeLeaves = r.unusedFreeLeaves ?? r.metrics?.unusedFreeLeaves ?? Math.max(0, freeLeaves - freeLeavesUsedCount);
                const unusedLeaveAmount = r.unusedLeaveAmount ?? r.metrics?.unusedLeaveAmount ?? 0;
                const potentialUnusedLeaveAmount = r.potentialUnusedLeaveAmount ?? r.metrics?.potentialUnusedLeaveAmount ?? parseFloat((unusedFreeLeaves * dailyWage).toFixed(2));
                const showUnusedLeavePay = r.showUnusedLeavePay ?? r.metrics?.showUnusedLeavePay ?? false;
                
                const earnedGross = parseFloat(r.simpleRaw ?? (r.metrics.earnedTillNow ?? (workedGross + freeLeaveAmount + unusedLeaveAmount - absencePenaltyAmount)).toFixed(2));
                const advanceDebt = parseFloat(r.totalAdvance);
                const advanceDeducted = parseFloat(r.simpleAdvanceDeducted);
                const remainingAdvance = parseFloat(Math.max(0, advanceDebt - advanceDeducted).toFixed(2));
                const netToPay = parseFloat(r.simpleFinal);

                return (
                  <div key={r.staffId}
                    style={{
                      borderRadius: "24px",
                      overflow: "hidden",
                      background: "var(--bg-card)",
                      border: "1px solid var(--glass-border)",
                      boxShadow: "var(--glass-shadow)",
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease"
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.borderColor = "rgba(124, 58, 237, 0.42)";
                      e.currentTarget.style.boxShadow = "0 16px 36px rgba(109, 40, 217, 0.16), var(--glass-shadow)";
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = "";
                      e.currentTarget.style.borderColor = "var(--glass-border)";
                      e.currentTarget.style.boxShadow = "var(--glass-shadow)";
                    }}
                  >
                    {/* Deep Violet Gradient Header Banner */}
                    <div className="violet-banner" style={{
                      background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 52%, #7c3aed 100%)",
                      padding: "1.15rem 1.35rem",
                      position: "relative",
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                    }}>
                      {/* Subtle decorative watermark */}
                      <div style={{ position: "absolute", right: "-18px", top: "-22px", width: "130px", height: "130px", borderRadius: "50%", background: "rgba(255,255,255,0.07)", pointerEvents: "none" }} />
                      <div style={{ position: "absolute", right: "24px", bottom: "-30px", width: "90px", height: "90px", borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.75rem", position: "relative", zIndex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                          <div style={{
                            width: "48px", height: "48px", borderRadius: "14px", flexShrink: 0,
                            background: "linear-gradient(135deg, #8b5cf6 0%, #5b21b6 100%)",
                            border: "2px solid rgba(255,255,255,0.28)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 900, fontSize: "1rem", color: "#ffffff",
                            boxShadow: "0 6px 16px rgba(0,0,0,0.22)"
                          }}>
                            {r.name.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase()}
                          </div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                              <p style={{ fontWeight: 900, fontSize: "1.12rem", margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)", letterSpacing: "-0.01em" }}>{r.name}</p>
                              <span style={{ fontSize: "0.68rem", fontWeight: 800, padding: "0.2rem 0.6rem", borderRadius: "999px", background: "rgba(255,255,255,0.94)", color: "#5b21b6", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                                ★ {r.slotName || "Standard Slot"}
                              </span>
                            </div>
                            <p style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.88)", margin: "0.22rem 0 0 0", fontWeight: 600 }}>
                              📅 Monthly Base: <strong style={{ color: "#ffffff" }}>₹{r.monthlySalary.toLocaleString("en-IN")}</strong>
                            </p>
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", alignItems: "center" }}>
                          <button
                            type="button"
                            title="Adjust this month's leave earned"
                            onClick={() => setLeaveBalanceTarget({
                              staffId: r.staffId,
                              name: r.name,
                              currentFreeLeaves: freeLeaves,
                              automaticFreeLeaves: r.automaticFreeLeaves ?? r.metrics.automaticFreeLeaves ?? freeLeaves,
                              adjustment: r.leaveBalanceAdjustment ?? null,
                            })}
                            style={{ fontSize: "0.72rem", color: "#4c1d95", background: "rgba(255,255,255,0.95)", border: "none", padding: "0.32rem 0.75rem", borderRadius: "999px", fontWeight: 800, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.14)" }}
                          >
                            🎁 Leave Earned: {freeLeaves} of 4 · {r.leaveBalanceAdjustment ? "Adjusted" : "Edit"} ›
                          </button>
                          {r.todayShiftStatus?.isLastDay && (
                            !r.todayShiftStatus.shiftStarted ? (
                              <span style={{ fontSize: "0.68rem", color: "#ffffff", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.3)", padding: "0.26rem 0.65rem", borderRadius: "999px", fontWeight: 800 }}>
                                ⏳ Last Day: {r.todayShiftStatus.shiftHours.split('–')[0]?.trim()}
                              </span>
                            ) : (
                              <span style={{ fontSize: "0.68rem", color: "#ecfdf5", background: "rgba(16, 185, 129, 0.35)", border: "1px solid rgba(167, 243, 208, 0.45)", padding: "0.26rem 0.65rem", borderRadius: "999px", fontWeight: 800 }}>
                                ⚡ Last Day Active
                              </span>
                            )
                          )}
                          {r.warnings.highAdvance && <span style={{ fontSize: "0.68rem", color: "#fff1f2", background: "rgba(225, 29, 72, 0.55)", border: "1px solid rgba(254, 205, 211, 0.45)", padding: "0.25rem 0.6rem", borderRadius: "999px", fontWeight: 800 }}>⚠️ HIGH ADVANCE</span>}
                          {r.warnings.lowWork && <span style={{ fontSize: "0.68rem", color: "#fffbeb", background: "rgba(217, 119, 6, 0.55)", border: "1px solid rgba(253, 230, 138, 0.45)", padding: "0.25rem 0.6rem", borderRadius: "999px", fontWeight: 800 }}>⚠️ NO SHIFTS</span>}
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div style={{ padding: "1.15rem 1.35rem 1.2rem", display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                      {/* Absence / Perfect Attendance Banner */}
                      {rawAbsentDays > 0 ? (
                        <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", padding: "0.6rem 0.85rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "14px", lineHeight: 1.45, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                          <span>
                            📋 <strong style={{ color: "var(--text-main)" }}>{rawAbsentDays} absent</strong>:
                            {normalAbsences > 0 && <span> {normalAbsences}×1.0</span>}
                            {satCount > 0 && <span>, {satCount} Sat×1.5</span>}
                            {sunCount > 0 && <span>, {sunCount} Sun×1.5</span>}
                            {occCount > 0 && <span>, {occCount} Occ×1.5</span>}
                          </span>
                          <strong style={{ color: "var(--brand-primary-light)" }}>{weightedLeaves}w ({freeLeavesUsedCount}w covered, {unpaidAbsences}w excess)</strong>
                        </div>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", padding: "0.6rem 0.9rem", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.25)", borderRadius: "14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                            <span style={{ width: "26px", height: "26px", borderRadius: "50%", background: "var(--status-success)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", fontWeight: 900, flexShrink: 0 }}>✓</span>
                            <span style={{ fontSize: "0.76rem", color: "var(--status-success)", fontWeight: 800 }}>0 absences — Perfect attendance across completed days!</span>
                          </div>
                          <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>🏆</span>
                        </div>
                      )}

                      {/* Itemized Ledger Rows */}
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.55rem 0.2rem", borderBottom: "1px solid var(--glass-border)", fontSize: "0.82rem" }}>
                          <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                            <span>⚡</span>
                            <strong style={{ color: "var(--text-main)" }}>Shift Pay</strong>
                            <span style={{ fontSize: "0.75rem" }}>({daysPresent}d × ₹{dailyWage})</span>
                          </span>
                          <span style={{ fontWeight: 900, color: "var(--status-success)", fontFamily: "monospace", fontSize: "0.92rem" }}>+ ₹{workedGross.toLocaleString("en-IN")}</span>
                        </div>

                        {freeLeavesUsedCount > 0 && (
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.55rem 0.2rem", borderBottom: "1px solid var(--glass-border)", fontSize: "0.82rem" }}>
                            <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                              <span>🎁</span>
                              <strong style={{ color: "var(--text-main)" }}>Paid Leave</strong>
                              <span style={{ fontSize: "0.75rem" }}>({freeLeavesUsedCount}d × ₹{dailyWage})</span>
                            </span>
                            <span style={{ fontWeight: 900, color: "var(--status-success)", fontFamily: "monospace", fontSize: "0.92rem" }}>+ ₹{freeLeaveAmount.toLocaleString("en-IN")}</span>
                          </div>
                        )}

                        {unusedLeaveAmount > 0 && (
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.55rem 0.2rem", borderBottom: "1px solid var(--glass-border)", fontSize: "0.82rem" }}>
                            <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                              <span>🌟</span>
                              <strong style={{ color: "var(--text-main)" }}>Unused Leave Pay</strong>
                              <span style={{ fontSize: "0.75rem" }}>({unusedFreeLeaves}d × ₹{dailyWage})</span>
                            </span>
                            <span style={{ fontWeight: 900, color: "var(--brand-primary-light)", fontFamily: "monospace", fontSize: "0.92rem" }}>+ ₹{unusedLeaveAmount.toLocaleString("en-IN")}</span>
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.55rem 0.2rem", fontSize: "0.82rem" }}>
                          <span style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                            <span>✂️</span>
                            <strong style={{ color: unpaidAbsences > 0 ? "var(--status-danger)" : "var(--text-main)" }}>Excess Leave Cut</strong>
                            <span style={{ fontSize: "0.75rem" }}>({unpaidAbsences}w × ₹{dailyWage})</span>
                          </span>
                          <span style={{ fontWeight: 900, color: unpaidAbsences > 0 ? "var(--status-danger)" : "var(--text-main)", fontFamily: "monospace", fontSize: "0.92rem" }}>
                            {unpaidAbsences > 0 ? `− ₹${absencePenaltyAmount.toLocaleString("en-IN")}` : "₹0"}
                          </span>
                        </div>
                      </div>

                      {/* Last Day Projection Info Box */}
                      {!showUnusedLeavePay && r.todayShiftStatus?.isLastDay && (() => {
                        const workShiftPay = parseFloat(((daysPresent + 1) * dailyWage).toFixed(2));
                        const workUnusedPay = potentialUnusedLeaveAmount;
                        const workGross = parseFloat((workShiftPay + freeLeaveAmount + workUnusedPay - absencePenaltyAmount).toFixed(2));

                        const leaveShiftPay = workedGross;
                        const totalPaidLeavesCount = freeLeavesUsedCount + (unusedFreeLeaves > 0 ? 1 : 0);
                        const leavePaidLeaveAmt = parseFloat((freeLeaveAmount + (unusedFreeLeaves > 0 ? dailyWage : 0)).toFixed(2));
                        const remUnusedLeaves = Math.max(0, unusedFreeLeaves - 1);
                        const leaveUnusedPay = parseFloat((remUnusedLeaves * dailyWage).toFixed(2));
                        const leaveExcessCut = unusedFreeLeaves > 0 ? absencePenaltyAmount : parseFloat((absencePenaltyAmount + dailyWage).toFixed(2));
                        const leaveGross = parseFloat((leaveShiftPay + leavePaidLeaveAmt + leaveUnusedPay - leaveExcessCut).toFixed(2));

                        return (
                          <div style={{ fontSize: "0.7rem", padding: "0.6rem 0.8rem", background: "rgba(124, 58, 237, 0.08)", border: "1px dashed rgba(124, 58, 237, 0.35)", borderRadius: "12px", color: "var(--text-muted)", lineHeight: 1.5 }}>
                            <div style={{ color: "var(--brand-primary-light)", fontWeight: 800, marginBottom: "0.2rem", fontSize: "0.73rem" }}>
                              ⏳ Last day ({r.todayShiftStatus.shiftHours}) · {unusedFreeLeaves} earned leaves available
                            </div>
                            <div>
                              • Works today: <strong>₹{workShiftPay.toLocaleString("en-IN")}</strong> + {freeLeaveAmount > 0 ? <><strong>₹{freeLeaveAmount.toLocaleString("en-IN")}</strong> + </> : null}<strong>₹{workUnusedPay.toLocaleString("en-IN")}</strong> = <strong style={{ color: "var(--status-info)" }}>₹{workGross.toLocaleString("en-IN")}</strong>
                            </div>
                            <div>
                              • Leave today: <strong>₹{leaveShiftPay.toLocaleString("en-IN")}</strong> + <strong>₹{leavePaidLeaveAmt.toLocaleString("en-IN")}</strong> ({totalPaidLeavesCount}d){remUnusedLeaves > 0 ? <> + <strong>₹{leaveUnusedPay.toLocaleString("en-IN")}</strong></> : null} = <strong style={{ color: "var(--status-info)" }}>₹{leaveGross.toLocaleString("en-IN")}</strong>
                            </div>
                          </div>
                        );
                      })()}

                      {/* GROSS SALARY EARNED Violet Banner */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", padding: "0.85rem 1.05rem", background: "linear-gradient(135deg, rgba(124, 58, 237, 0.14) 0%, rgba(139, 92, 246, 0.06) 100%)", border: "1px solid rgba(124, 58, 237, 0.25)", borderRadius: "16px", flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(124, 58, 237, 0.16)", color: "var(--brand-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", flexShrink: 0 }}>📈</div>
                          <div>
                            <span style={{ fontSize: "0.7rem", color: "var(--brand-primary)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.05em", display: "block" }}>Gross Salary Earned</span>
                            <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 600 }}>
                              ₹{workedGross.toLocaleString("en-IN")} {freeLeaveAmount > 0 ? `+ ₹${freeLeaveAmount.toLocaleString("en-IN")}` : ""} {unusedLeaveAmount > 0 ? `+ ₹${unusedLeaveAmount.toLocaleString("en-IN")}` : ""} − ₹{absencePenaltyAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", marginLeft: "auto" }}>
                          <div style={{ width: "1px", height: "28px", background: "rgba(124, 58, 237, 0.25)" }} />
                          <span style={{ fontSize: "1.35rem", fontWeight: 900, color: earnedGross >= 0 ? "var(--brand-primary)" : "var(--status-danger)", fontFamily: "monospace" }}>
                            {earnedGross < 0 ? "-" : ""}₹{Math.abs(earnedGross).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>

                      {/* 3-Column KPI Pills */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.45rem" }}>
                        <div style={{ padding: "0.55rem 0.55rem", background: "var(--bg-elevated)", borderRadius: "13px", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0 }}>
                          <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "rgba(37, 99, 235, 0.14)", color: "var(--status-info)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", flexShrink: 0 }}>📅</div>
                          <div style={{ minWidth: 0 }}>
                            <span style={{ display: "block", fontSize: "0.52rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>Daily Wage</span>
                            <span style={{ fontWeight: 900, fontSize: "0.82rem", color: "var(--text-main)", whiteSpace: "nowrap" }}>₹{dailyWage}</span>
                          </div>
                        </div>
                        <div style={{ padding: "0.55rem 0.55rem", background: "var(--bg-elevated)", borderRadius: "13px", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0 }}>
                          <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "rgba(16, 185, 129, 0.14)", color: "var(--status-success)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", flexShrink: 0 }}>💼</div>
                          <div style={{ minWidth: 0 }}>
                            <span style={{ display: "block", fontSize: "0.52rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>Days Worked</span>
                            <span style={{ fontWeight: 900, fontSize: "0.82rem", color: "var(--status-success)", whiteSpace: "nowrap" }}>{daysPresent} / {totalDays}</span>
                          </div>
                        </div>
                        <div style={{ padding: "0.55rem 0.55rem", background: "var(--bg-elevated)", borderRadius: "13px", border: "1px solid var(--glass-border)", display: "flex", alignItems: "center", gap: "0.45rem", minWidth: 0 }}>
                          <div style={{ width: "26px", height: "26px", borderRadius: "8px", background: "rgba(124, 58, 237, 0.14)", color: "var(--brand-primary-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.78rem", flexShrink: 0 }}>☂️</div>
                          <div style={{ minWidth: 0 }}>
                            <span style={{ display: "block", fontSize: "0.52rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>Leave Earned</span>
                            <span style={{ fontWeight: 900, fontSize: "0.82rem", color: "var(--brand-primary-light)", whiteSpace: "nowrap" }}>{freeLeaves} / 4</span>
                          </div>
                        </div>
                      </div>

                      {/* Advance / Zero Debt Bar */}
                      {advanceDebt > 0 ? (
                        <div style={{ padding: "0.7rem 0.95rem", background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.25)", borderRadius: "14px", display: "flex", gap: "1.1rem", flexWrap: "wrap", alignItems: "center" }}>
                          <div>
                            <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Advance Debt</span>
                            <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--status-warning)" }}>₹{advanceDebt.toLocaleString("en-IN")}</span>
                            {r.advanceDetails && r.advanceDetails.length > 0 && (
                              <div style={{ marginTop: "0.15rem", display: "flex", flexDirection: "column", gap: "0.1rem" }}>
                                {r.advanceDetails.map((adv: any, i: number) => (
                                  <span key={adv.id || i} style={{ fontSize: "0.62rem", color: "var(--status-warning)", fontWeight: 700 }}>
                                    📅 {adv.formattedDate} {r.advanceDetails.length > 1 ? `(₹${adv.amount.toLocaleString("en-IN")})` : ""}
                                    {adv.targetMonthYear && <span style={{ color: "var(--brand-primary-light)", marginLeft: "0.3rem" }}>• {adv.targetMonthYear}</span>}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div>
                            <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>Deducted Now</span>
                            <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--status-danger)" }}>−₹{advanceDeducted.toLocaleString("en-IN")}</span>
                          </div>
                          {remainingAdvance > 0 && (
                            <div>
                              <span style={{ display: "block", fontSize: "0.58rem", color: "var(--status-warning)", fontWeight: 700, textTransform: "uppercase" }}>Carry Forward</span>
                              <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--status-warning)" }}>₹{remainingAdvance.toLocaleString("en-IN")}</span>
                            </div>
                          )}
                          {pfEnabled && (
                            <div>
                              <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>PF (12%)</span>
                              <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--status-danger)" }}>−₹{r.simplePf}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.9rem", background: "rgba(16, 185, 129, 0.09)", border: "1px solid rgba(16, 185, 129, 0.24)", borderRadius: "14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                            <span style={{ width: "22px", height: "22px", borderRadius: "50%", background: "var(--status-success)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 900 }}>✓</span>
                            <span style={{ fontSize: "0.78rem", color: "var(--status-success)", fontWeight: 800 }}>Zero advance debt</span>
                            {pfEnabled && <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--status-danger)", marginLeft: "0.5rem" }}>· PF (12%): −₹{r.simplePf}</span>}
                          </div>
                          <span style={{ fontSize: "1rem", opacity: 0.85 }}>🛡️</span>
                        </div>
                      )}

                      {/* OWNER HAS TO PAY Deep Violet Hero Banner */}
                      <div className="violet-banner" style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.85rem", flexWrap: "wrap",
                        padding: "0.95rem 1.15rem",
                        background: "linear-gradient(135deg, #5b21b6 0%, #6d28d9 52%, #7c3aed 100%)",
                        borderRadius: "18px",
                        boxShadow: "0 10px 26px rgba(109, 40, 217, 0.28)",
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                          <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", flexShrink: 0 }}>
                            👛
                          </div>
                          <div>
                            <span style={{ display: "block", fontSize: "0.62rem", color: "rgba(255,255,255,0.85)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>Owner Has to Pay</span>
                            <span style={{ fontSize: "1.65rem", fontWeight: 900, color: netToPay >= 0 ? "#ffffff" : "#fecdd3", fontFamily: "monospace", lineHeight: 1.1 }}>₹{netToPay.toLocaleString("en-IN")}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRelease(r)}
                          style={{
                            padding: "0.68rem 1.3rem", fontSize: "0.85rem", fontWeight: 900, whiteSpace: "nowrap",
                            borderRadius: "12px", border: "none", cursor: "pointer",
                            background: "rgba(255,255,255,0.96)", color: "#5b21b6",
                            boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
                            display: "inline-flex", alignItems: "center", gap: "0.4rem",
                            transition: "transform 0.15s ease"
                          }}
                        >
                          <span>✈️</span> Release →
                        </button>
                      </div>

                      {/* Footer Action Strip */}
                      <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap", alignItems: "center", paddingTop: "0.25rem" }}>
                        <button
                          type="button"
                          onClick={() => setAuditModal(r)}
                          style={{ padding: "0.45rem 0.9rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", cursor: "pointer", fontSize: "0.74rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                        >🧾 Pay Breakdown</button>

                        <button
                          type="button"
                          onClick={() => setActivityModal({ id: r.staffId, name: r.name })}
                          style={{ padding: "0.45rem 0.9rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", cursor: "pointer", fontSize: "0.74rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                        >📊 Monthly Activity</button>

                        <button
                          type="button"
                          onClick={() => setAttendanceModal({ staffId: r.staffId, name: r.name })}
                          style={{ padding: "0.45rem 0.9rem", background: "rgba(124, 58, 237, 0.12)", border: "1px solid rgba(124, 58, 237, 0.28)", borderRadius: "999px", cursor: "pointer", fontSize: "0.74rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                        >✏️ Manual Attendance</button>

                        <Link href={`/admin/staff/${r.staffId}`}
                          style={{ marginLeft: "auto", padding: "0.45rem 0.95rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", fontSize: "0.74rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                        >👤 View Profile →</Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Disbursement History */}
        {releasedRecords.filter(rec => rec.staff?.name?.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 && (
          <section>
            <div style={{ marginBottom: "1.25rem" }}>
              <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>Disbursement History ({month})</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Finalized payouts and advance settlements.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {releasedRecords
                .filter(rec => rec.staff?.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((rec: any, idx: number) => {
                  const [c1] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
                  return (
                    <div key={rec.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem", padding: "0.85rem 1.1rem", borderRadius: "14px", background: "rgba(16,185,129,0.02)", border: "1px solid rgba(16,185,129,0.15)" }}>
                      <Avatar name={rec.staff?.name || "Unknown"} index={idx} />
                      <div style={{ flex: 1, minWidth: "140px" }}>
                        <p style={{ fontWeight: 800, fontSize: "0.95rem" }}>{rec.staff?.name}</p>
                        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Released: {new Date(rec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.25rem" }}>
                        <div style={{ textAlign: "center" }}>
                          <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.15rem" }}>Mode</p>
                          <span style={{ padding: "0.15rem 0.5rem", background: "rgba(99,102,241,0.1)", color: "var(--brand-primary-light)", borderRadius: "6px", fontSize: "0.7rem", fontWeight: 700 }}>{rec.selectedMode}</span>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.15rem" }}>Advance Settled</p>
                          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--brand-secondary)" }}>−₹{rec.advancesDeducted.toLocaleString("en-IN")}</p>
                        </div>
                        <div style={{ textAlign: "center" }}>
                          <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.15rem" }}>Net Paid</p>
                          <p style={{ fontWeight: 900, fontSize: "1.2rem", color: "#10b981" }}>₹{rec.finalPayable.toLocaleString("en-IN")}</p>
                        </div>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <Link href={`/admin/staff/${rec.staffId}`} style={{ padding: "0.4rem 0.75rem", background: "var(--glass-hover)", border: "1px solid var(--glass-border)", borderRadius: "8px", color: "var(--brand-primary-light)", fontSize: "0.7rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            👤 Profile
                          </Link>
                        </div>
                        <div style={{ textAlign: "right", minWidth: "70px" }}>
                          <p style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", margin: "0 0 0.15rem" }}>Receipt</p>
                          <span style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontFamily: "monospace" }}>{rec.id.slice(0, 8).toUpperCase()}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        )}

        <style jsx global>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes popIn { from { opacity: 0; transform: scale(0.88) translateY(16px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        `}</style>
      </div>

      {/* Modals */}
      {auditModal && <AuditModal r={auditModal} pfEnabled={pfEnabled} onClose={() => setAuditModal(null)} />}
      {activityModal && <ActivityModal staffId={activityModal.id} staffName={activityModal.name} month={month} onClose={() => setActivityModal(null)} />}
      {leaveBalanceTarget && (
        <LeaveBalanceModal
          staff={leaveBalanceTarget}
          month={month}
          onClose={() => setLeaveBalanceTarget(null)}
          onSaved={fetchData}
        />
      )}
      {attendanceModal && (
        <PayrollAttendanceModal
          staff={attendanceModal}
          month={month}
          onClose={() => setAttendanceModal(null)}
          onSaved={fetchData}
        />
      )}
    </>
  );
}
