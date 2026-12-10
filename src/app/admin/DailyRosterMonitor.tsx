"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import AdvanceTargetMonthField from "../../components/AdvanceTargetMonthField";

interface BreakLog {
  id: string;
  startTime: string;
  endTime: string | null;
}

interface RosterItem {
  id: string;
  name: string;
  slotName: string;
  location: string;
  state: "NOT_STARTED" | "SHIFT_STARTED" | "ON_BREAK" | "SHIFT_ENDED";
  presenceStatus: "PRESENT" | "HALF_DAY" | "ABSENT";
  adjustment: { status: "PRESENT" | "HALF_DAY" | "ABSENT"; reason: string | null; updatedAt: string } | null;
  startTime: string | null;
  endTime: string | null;
  breakTimeStr?: string;
  workTimeStr?: string;
  breaks: BreakLog[];
}

function Avatar({ name, dotColor }: { name: string; dotColor: string }) {
  const initials = name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{ position: "relative", width: "48px", height: "48px", flexShrink: 0 }}>
      <div style={{
        width: "48px", height: "48px", borderRadius: "50%",
        background: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontWeight: 900, fontSize: "1rem", color: "#ffffff",
        boxShadow: "0 6px 14px rgba(109, 40, 217, 0.28)",
      }}>
        {initials}
      </div>
      <span style={{
        position: "absolute", right: 0, bottom: 0,
        width: "13px", height: "13px", borderRadius: "50%",
        background: dotColor,
        border: "2.5px solid var(--bg-card)",
        boxShadow: `0 0 0 1px ${dotColor}40`
      }} />
    </div>
  );
}

const STATUS_MAP = {
  SHIFT_STARTED: { label: "Working / Present", color: "#10b981", bg: "rgba(16,185,129,0.1)", icon: "🟢" },
  ON_BREAK:      { label: "On Break",          color: "#f59e0b", bg: "rgba(245,158,11,0.1)", icon: "🟡" },
  SHIFT_ENDED:   { label: "Shift Ended",       color: "#f43f5e", bg: "rgba(244,63,94,0.1)",  icon: "🔴" },
  NOT_STARTED:   { label: "Not Started / Absent", color: "#94a3b8", bg: "rgba(148,163,184,0.08)", icon: "⚪" },
};

function getStatusCategory(item: RosterItem) {
  if (item.presenceStatus === "ABSENT") return "ABSENT";
  if (item.state === "ON_BREAK") return "BREAK";
  if (item.state === "SHIFT_ENDED") return "ENDED";
  return "PRESENT";
}

// Event colours for timeline
const EV_STYLE: Record<string, { dot: string; bg: string; text: string; border: string }> = {
  SHIFT_START: { dot: "#10b981", bg: "rgba(16,185,129,0.13)", text: "#10b981", border: "rgba(16,185,129,0.25)" },
  BREAK_START: { dot: "#f59e0b", bg: "rgba(245,158,11,0.13)", text: "#fbbf24", border: "rgba(245,158,11,0.25)" },
  BREAK_END:   { dot: "#06b6d4", bg: "rgba(6,182,212,0.13)",  text: "#67e8f9", border: "rgba(6,182,212,0.25)"  },
  SHIFT_END:   { dot: "#f43f5e", bg: "rgba(244,63,94,0.13)",  text: "#fb7185", border: "rgba(244,63,94,0.25)"  },
};

// ─── Advance Modal ────────────────────────────────────────────────────────────
function AdvanceModal({ staff, onClose }: { staff: RosterItem; onClose: () => void }) {
  const [amount, setAmount] = useState("");
  const [targetMonthYear, setTargetMonthYear] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/v1/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId: staff.id, amount, targetMonthYear: targetMonthYear || null }),
      });
      if (res.ok) { setSuccess(true); setAmount(""); }
      else { const d = await res.json(); setError(d.error || "Failed to issue advance."); }
    } catch { setError("Network error. Please try again."); }
    finally { setSubmitting(false); }
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.78)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: "rgba(9,9,16,0.98)", border: "1px solid rgba(139,92,246,0.28)", borderRadius: "24px",
        width: "100%", maxWidth: "460px", maxHeight: "92vh", overflowY: "auto", padding: "1.5rem",
        boxShadow: "0 32px 80px rgba(139,92,246,0.18), 0 8px 32px rgba(0,0,0,0.6)",
        position: "relative", animation: "popIn 0.25s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        <button onClick={onClose} style={{ position: "absolute", top: "1rem", right: "1rem", background: "rgba(255,255,255,0.06)", border: "none", color: "var(--text-muted)", cursor: "pointer", width: "30px", height: "30px", borderRadius: "8px", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
          <div style={{ width: "46px", height: "46px", borderRadius: "12px", background: "var(--glass-hover)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>💳</div>
          <div>
            <p style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Issue Advance</p>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>{staff.name}</h3>
          </div>
        </div>

        {success ? (
          <div style={{ textAlign: "center", padding: "2rem 1rem", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "16px" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>✅</div>
            <p style={{ fontWeight: 700, color: "#10b981", marginBottom: "0.25rem" }}>Advance Issued!</p>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>The salary advance has been recorded.</p>
            <button onClick={onClose} style={{ marginTop: "1.25rem", padding: "0.6rem 1.5rem", background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "10px", color: "#10b981", fontWeight: 700, cursor: "pointer" }}>Close</button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: "1.25rem" }}>
              <label style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "0.5rem" }}>Amount (₹)</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontWeight: 700, fontSize: "1rem" }}>₹</span>
                <input type="number" className="input-modern" placeholder="e.g. 500" value={amount} onChange={(e) => { setAmount(e.target.value); setError(""); }} min="1" style={{ paddingLeft: "2.2rem", fontSize: "1.1rem", fontWeight: 700, width: "100%" }} autoFocus onKeyDown={(e) => e.key === "Enter" && handleSubmit()} />
              </div>
            </div>
            <div style={{ marginBottom: "1.25rem" }}>
              <AdvanceTargetMonthField
                targetMonthYear={targetMonthYear}
                onChange={setTargetMonthYear}
              />
            </div>
            {error && <p style={{ color: "#f43f5e", fontSize: "0.8rem", marginBottom: "1rem", padding: "0.5rem 0.75rem", background: "rgba(244,63,94,0.08)", borderRadius: "8px" }}>{error}</p>}
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button onClick={onClose} style={{ flex: 1, padding: "0.7rem", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", color: "var(--text-muted)", cursor: "pointer", fontWeight: 700, fontSize: "0.85rem" }}>Cancel</button>
              <button onClick={handleSubmit} disabled={submitting || !amount} style={{ flex: 2, padding: "0.7rem", background: "var(--brand-primary)", border: "none", borderRadius: "12px", color: "var(--text-on-primary)", cursor: submitting || !amount ? "not-allowed" : "pointer", fontWeight: 800, fontSize: "0.9rem", opacity: submitting || !amount ? 0.6 : 1, transition: "opacity 0.2s" }}>
                {submitting ? "⏳ Issuing..." : "Issue Advance"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Activity Modal — timeline design matching screenshot ─────────────────────
function ActivityModal({ staff, date, onClose }: { staff: RosterItem; date: string; onClose: () => void }) {
  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

  const hasActivity = staff.state !== "NOT_STARTED" && !!staff.startTime;

  // Net work hours from inline roster data — no extra API call
  let workHoursDisplay = "--";
  if (staff.startTime) {
    const start = new Date(staff.startTime).getTime();
    const end   = staff.endTime ? new Date(staff.endTime).getTime() : Date.now();
    let brkMs = 0;
    staff.breaks.forEach(b => { brkMs += (b.endTime ? new Date(b.endTime).getTime() : Date.now()) - new Date(b.startTime).getTime(); });
    workHoursDisplay = (Math.max(0, end - start - brkMs) / 3600000).toFixed(2);
  }

  // Full date label
  const dateLabel = (() => {
    if (!date) return "Today";
    const [y, m, d] = date.split("-");
    return new Date(parseInt(y), parseInt(m) - 1, parseInt(d)).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  })();

  // Build timeline
  type TLEv = { type: string; time: string; label: string };
  const events: TLEv[] = [];
  if (staff.startTime) events.push({ type: "SHIFT_START", time: staff.startTime, label: "Shift Started" });
  staff.breaks.forEach((b, i) => {
    events.push({ type: "BREAK_START", time: b.startTime, label: `Break ${i + 1} Started` });
    if (b.endTime) events.push({ type: "BREAK_END", time: b.endTime, label: `Break ${i + 1} Ended` });
  });
  if (staff.endTime) events.push({ type: "SHIFT_END", time: staff.endTime, label: "Shift Ended" });
  events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.82)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{ background: "rgba(9,9,16,0.98)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "24px", width: "100%", maxWidth: "390px", maxHeight: "88vh", display: "flex", flexDirection: "column", boxShadow: "0 40px 100px rgba(0,0,0,0.8)", animation: "popIn 0.28s cubic-bezier(0.34,1.56,0.64,1)", overflow: "hidden" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: "1.3rem 1.4rem 0.9rem", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0, background: "var(--glass-hover)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>📋</div>
              <div>
                <p style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 0.1rem 0" }}>Daily Activity</p>
                <h3 style={{ fontSize: "1rem", fontWeight: 900, margin: 0, lineHeight: 1.2 }}>{staff.name}</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{ background: "rgba(255,255,255,0.07)", border: "none", color: "var(--text-muted)", cursor: "pointer", width: "28px", height: "28px", borderRadius: "7px", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.14)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}
            >✕</button>
          </div>
          <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.6rem 0 0 0" }}>📅 {dateLabel}</p>
        </div>

        {/* Body (scrollable) */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0.1rem 1.4rem 0.6rem" }}>
          {!hasActivity ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>🍃</div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No activity recorded for this day.</p>
            </div>
          ) : (
            <>
              {/* Stats Row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.45rem", marginBottom: "1.3rem" }}>
                {[
                  { value: `${workHoursDisplay} hrs`, label: "WORK HOURS",   color: "var(--brand-primary-light)" },
                  { value: staff.breakTimeStr || "--", label: "BREAK TIME",   color: "var(--text-main)" },
                  { value: String(staff.breaks.length), label: "BREAKS TAKEN", color: "var(--text-main)" },
                ].map(s => (
                  <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "0.8rem 0.3rem", textAlign: "center" }}>
                    <p style={{ fontSize: "0.95rem", fontWeight: 900, color: s.color, margin: "0 0 0.18rem 0", fontFamily: "monospace", lineHeight: 1 }}>{s.value}</p>
                    <p style={{ fontSize: "0.55rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Timeline label */}
              <p style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "0.8rem" }}>Timeline</p>

              {/* Timeline events */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                {events.map((ev, idx) => {
                  const s = EV_STYLE[ev.type] || EV_STYLE.SHIFT_START;
                  const isLast = idx === events.length - 1;
                  return (
                    <div key={idx} style={{ display: "flex", gap: "0.6rem" }}>
                      {/* Dot + connector line */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "22px", flexShrink: 0 }}>
                        <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: s.dot, boxShadow: `0 0 10px ${s.dot}70`, border: `3px solid ${s.dot}35`, marginTop: "5px", flexShrink: 0 }} />
                        {!isLast && <div style={{ width: "2px", flex: 1, minHeight: "14px", background: "rgba(255,255,255,0.07)", margin: "3px 0" }} />}
                      </div>
                      {/* Pill */}
                      <div style={{ flex: 1, paddingBottom: isLast ? "0" : "0.55rem" }}>
                        <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: "10px", padding: "0.55rem 0.85rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                          <span style={{ fontWeight: 700, fontSize: "0.82rem", color: s.text }}>{ev.label}</span>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "monospace", fontWeight: 600, whiteSpace: "nowrap" }}>{fmtTime(ev.time)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active shift notice */}
              {staff.state !== "SHIFT_ENDED" && (
                <div style={{ marginTop: "0.9rem", padding: "0.55rem 1rem", background: "rgba(245,158,11,0.07)", border: "1px dashed rgba(245,158,11,0.25)", borderRadius: "10px", textAlign: "center" }}>
                  <p style={{ fontSize: "0.73rem", color: "#f59e0b", fontWeight: 700, margin: 0 }}>
                    {staff.state === "ON_BREAK" ? "☕ Currently on break" : "🟢 Shift is still in progress"}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "0.85rem 1.4rem", borderTop: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: "0.6rem", flexShrink: 0 }}>
          <Link
            href={`/admin/staff/${staff.id}`}
            style={{ flex: 1, textAlign: "center", padding: "0.65rem", background: "var(--glass-hover)", border: "1px solid var(--glass-border)", borderRadius: "12px", color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-elevated)"; e.currentTarget.style.color = "var(--text-main)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--glass-hover)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            Full Profile →
          </Link>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "0.65rem", background: "var(--brand-primary)", border: "none", borderRadius: "12px", color: "var(--text-on-primary)", cursor: "pointer", fontWeight: 700, fontSize: "0.78rem", transition: "opacity 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "0.85"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function DailyRosterMonitor({ roster }: { roster: RosterItem[] }) {
  const [filter, setFilter] = useState<"ALL" | "PRESENT" | "BREAK" | "ENDED" | "ABSENT">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("ALL");
  const [selectedSlot, setSelectedSlot] = useState("ALL");
  const [currentRoster, setCurrentRoster] = useState<RosterItem[]>(roster);
  const [loading, setLoading] = useState(false);
  const [advanceModal, setAdvanceModal] = useState<RosterItem | null>(null);
  const [activityModal, setActivityModal] = useState<RosterItem | null>(null);
  const [halfDayModal, setHalfDayModal] = useState<RosterItem | null>(null);
  const [halfDayReason, setHalfDayReason] = useState("");
  const [halfDayPin, setHalfDayPin] = useState("");
  const [halfDaySubmitting, setHalfDaySubmitting] = useState(false);
  const [halfDayError, setHalfDayError] = useState("");

  const submitHalfDay = async () => {
    if (!halfDayModal || !selectedDate) return;
    if (!/^\d{6}$/.test(halfDayPin)) {
      setHalfDayError("Enter the 6-digit Admin PIN.");
      return;
    }
    setHalfDaySubmitting(true);
    setHalfDayError("");
    try {
      const res = await fetch("/api/v1/admin/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: halfDayModal.id,
          date: selectedDate,
          status: "HALF_DAY",
          reason: halfDayReason.trim() || "Marked Half Day from Daily Monitor",
          adminPin: halfDayPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setHalfDayError(data.error || "Failed to mark half day.");
        return;
      }
      setHalfDayModal(null);
      setHalfDayReason("");
      setHalfDayPin("");
      await fetchRosterForDate(selectedDate);
    } catch {
      setHalfDayError("Network error. Please try again.");
    } finally {
      setHalfDaySubmitting(false);
    }
  };

  useEffect(() => {
    const localNow = new Date();
    const tzOffset = localNow.getTimezoneOffset() * 60000;
    setSelectedDate(new Date(localNow.getTime() - tzOffset).toISOString().split("T")[0]);
  }, []);

  useEffect(() => { setCurrentRoster(roster); }, [roster]);

  const fetchRosterForDate = async (dateStr: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/attendance?date=${dateStr}`);
      if (res.ok) { const data = await res.json(); setCurrentRoster(data.roster || []); }
    } catch (e) { console.error("Error loading roster for date:", e); }
    finally { setLoading(false); }
  };

  const isFirstRun = useRef(true);
  useEffect(() => {
    if (isFirstRun.current) { isFirstRun.current = false; return; }
    if (selectedDate) fetchRosterForDate(selectedDate);
  }, [selectedDate]);

  const counts = {
    ALL:     currentRoster.length,
    PRESENT: currentRoster.filter(r => getStatusCategory(r) === "PRESENT").length,
    BREAK:   currentRoster.filter(r => getStatusCategory(r) === "BREAK").length,
    ENDED:   currentRoster.filter(r => getStatusCategory(r) === "ENDED").length,
    ABSENT:  currentRoster.filter(r => getStatusCategory(r) === "ABSENT").length,
  };

  const uniqueOutlets = useMemo(() => Array.from(new Set(currentRoster.map(r => r.location).filter(Boolean))), [currentRoster]);
  const uniqueSlots   = useMemo(() => Array.from(new Set(currentRoster.map(r => r.slotName).filter(Boolean))), [currentRoster]);

  const filteredRoster = useMemo(() => currentRoster.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.slotName.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filter !== "ALL") {
      if (filter !== getStatusCategory(item)) return false;
    }
    if (selectedOutlet !== "ALL" && item.location !== selectedOutlet) return false;
    if (selectedSlot   !== "ALL" && item.slotName !== selectedSlot)   return false;
    return true;
  }), [currentRoster, filter, searchQuery, selectedOutlet, selectedSlot]);

  const fmtCard = (iso: string | null) => {
    if (!iso) return "--:--";
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  };

  return (
    <>
      <section style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
        {/* Deep Violet Header Banner */}
        <div className="violet-banner" style={{
          borderRadius: "22px",
          background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)",
          padding: "1.2rem 1.4rem",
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
            <div style={{ width: "44px", height: "44px", borderRadius: "14px", background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", flexShrink: 0 }}>
              📅
            </div>
            <div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Daily Attendance Monitor</h2>
              <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.86)", margin: "0.15rem 0 0 0" }}>Real-time status roster of all active personnel</p>
            </div>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{
              position: "relative", zIndex: 1,
              padding: "0.48rem 0.95rem",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.18)",
              border: "1px solid rgba(255,255,255,0.32)",
              color: "#ffffff",
              fontSize: "0.84rem",
              fontWeight: 700,
              cursor: "pointer",
              outline: "none",
              colorScheme: "dark",
              fontFamily: "var(--font-body)"
            }}
          />
        </div>

        {/* Search & Filter Dropdowns */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1", minWidth: "220px" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" className="input-modern" placeholder="Search staff, location, slot..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ paddingLeft: "2.5rem", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", borderRadius: "999px" }} />
          </div>

          <select className="input-modern" value={selectedOutlet} onChange={e => setSelectedOutlet(e.target.value)} style={{ width: "160px", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", cursor: "pointer", borderRadius: "999px" }}>
            <option value="ALL">All Outlets</option>
            {uniqueOutlets.map(o => <option key={o} value={o}>{o}</option>)}
          </select>

          <select className="input-modern" value={selectedSlot} onChange={e => setSelectedSlot(e.target.value)} style={{ width: "155px", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", cursor: "pointer", borderRadius: "999px" }}>
            <option value="ALL">All Slots</option>
            {uniqueSlots.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Status Filter Pills */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
          {([
            { id: "ALL",     label: "All",     icon: "👥", activeBg: "linear-gradient(135deg, #6d28d9, #7c3aed)", activeColor: "#ffffff", dotColor: "#7c3aed" },
            { id: "PRESENT", label: "Present", icon: "✓",  activeBg: "rgba(16, 185, 129, 0.14)", activeColor: "var(--status-success)", dotColor: "#10b981" },
            { id: "BREAK",   label: "Break",   icon: "☕", activeBg: "rgba(245, 158, 11, 0.14)", activeColor: "var(--status-warning)", dotColor: "#f59e0b" },
            { id: "ENDED",   label: "Ended",   icon: "🏁", activeBg: "rgba(244, 63, 94, 0.14)",  activeColor: "var(--status-danger)",  dotColor: "#f43f5e" },
            { id: "ABSENT",  label: "Absent",  icon: "✕",  activeBg: "rgba(148, 163, 184, 0.16)", activeColor: "var(--text-main)",   dotColor: "#94a3b8" },
          ] as const).map(tab => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as any)}
                style={{
                  padding: "0.42rem 0.9rem",
                  fontSize: "0.78rem",
                  borderRadius: "999px",
                  border: isActive ? (tab.id === "ALL" ? "1px solid transparent" : `1px solid ${tab.dotColor}50`) : "1px solid var(--glass-border)",
                  cursor: "pointer",
                  fontFamily: "var(--font-heading)",
                  fontWeight: 800,
                  background: isActive ? tab.activeBg : "var(--bg-card)",
                  color: isActive ? tab.activeColor : "var(--text-muted)",
                  boxShadow: isActive && tab.id === "ALL" ? "0 4px 12px rgba(109, 40, 217, 0.28)" : "var(--glass-shadow)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem",
                  transition: "all 0.2s ease"
                }}
              >
                <span style={{ color: isActive ? tab.activeColor : tab.dotColor, fontSize: "0.76rem" }}>{tab.icon}</span>
                {tab.label} ({counts[tab.id as keyof typeof counts]})
              </button>
            );
          })}
        </div>

        {/* Roster cards */}
        {loading ? (
          <div style={{ padding: "4rem", textAlign: "center" }}>
            <div style={{ fontSize: "2rem", animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
            <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Loading roster...</p>
          </div>
        ) : filteredRoster.length === 0 ? (
          <div className="glass" style={{ padding: "4rem 2rem", textAlign: "center", borderRadius: "20px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🍃</div>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No personnel found for the selected criteria.</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "1.15rem" }}>
            {filteredRoster.map((item) => {
              const badge = item.adjustment
                ? item.adjustment.status === "PRESENT"
                  ? { label: "Present (manual)", color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: "●" }
                  : item.adjustment.status === "HALF_DAY"
                    ? { label: "Half Day (manual)", color: "#f59e0b", bg: "rgba(245,158,11,0.14)", icon: "🌓" }
                    : { label: "Absent (manual)", color: "#94a3b8", bg: "rgba(148,163,184,0.12)", icon: "○" }
                : item.state === "SHIFT_STARTED"
                  ? { label: "Working / Present", color: "#10b981", bg: "rgba(16,185,129,0.12)", icon: "●" }
                  : item.state === "ON_BREAK"
                    ? { label: "On Break", color: "#f59e0b", bg: "rgba(245,158,11,0.12)", icon: "●" }
                    : item.state === "SHIFT_ENDED"
                      ? { label: "Shift Ended", color: "#f43f5e", bg: "rgba(244,63,94,0.12)", icon: "●" }
                      : { label: "Not Started / Absent", color: "#64748b", bg: "rgba(148,163,184,0.12)", icon: "○" };
              const hasActivity = item.state !== "NOT_STARTED" && !!item.startTime;

              return (
                <div key={item.id}
                  style={{ borderRadius: "22px", overflow: "hidden", background: "var(--bg-card)", border: "1px solid var(--glass-border)", boxShadow: "var(--glass-shadow)", padding: "1.15rem 1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem", position: "relative", transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "rgba(124, 58, 237, 0.35)"; e.currentTarget.style.boxShadow = "0 14px 30px rgba(109, 40, 217, 0.14), var(--glass-shadow)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = "var(--glass-border)"; e.currentTarget.style.boxShadow = "var(--glass-shadow)"; }}
                >
                  {/* Header: Avatar + Name/Slot/Location + Status Pill */}
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.65rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                      <Avatar name={item.name} dotColor={badge.color} />
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 900, fontSize: "1rem", margin: 0, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.15rem 0 0 0", fontWeight: 700 }}>☕ {item.slotName}</p>
                        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: "0.1rem 0 0 0" }}>📍 {item.location}</p>
                      </div>
                    </div>

                    <span style={{ padding: "0.28rem 0.65rem", borderRadius: "999px", background: badge.bg, border: `1px solid ${badge.color}30`, fontSize: "0.68rem", fontWeight: 800, color: badge.color, display: "inline-flex", alignItems: "center", gap: "0.3rem", flexShrink: 0, whiteSpace: "nowrap" }}>
                      <span>{badge.icon}</span> {badge.label}
                    </span>
                  </div>

                  {item.adjustment?.reason && (
                    <p style={{ margin: "-0.35rem 0 0", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      Correction note: {item.adjustment.reason}
                    </p>
                  )}

                  {/* Time Stats Panel */}
                  <div style={{ background: "var(--bg-elevated)", padding: "0.8rem 0.9rem", borderRadius: "16px", border: "1px solid var(--glass-border)", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                      <div style={{ borderRight: "1px solid var(--glass-border)", paddingRight: "0.4rem" }}>
                        <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>🕒 Clock In</span>
                        <span style={{ fontSize: "0.84rem", fontWeight: 800, fontFamily: "monospace", color: "var(--text-main)" }}>{fmtCard(item.startTime)}</span>
                      </div>
                      <div style={{ borderRight: "1px solid var(--glass-border)", paddingRight: "0.4rem" }}>
                        <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>🕒 Clock Out</span>
                        <span style={{ fontSize: "0.84rem", fontWeight: 800, fontFamily: "monospace", color: "var(--text-main)" }}>{fmtCard(item.endTime)}</span>
                      </div>
                      <div>
                        <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>☕ Break</span>
                        <span style={{ fontSize: "0.84rem", fontWeight: 900, fontFamily: "monospace", color: item.breakTimeStr && item.breakTimeStr !== "--" ? "var(--status-warning)" : "var(--text-muted)" }}>{item.breakTimeStr || "--"}</span>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.45rem", borderTop: "1px solid var(--glass-border)" }}>
                      <span style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em" }}>💼 Worked</span>
                      {item.workTimeStr && item.workTimeStr !== "--" ? (
                        <span style={{ padding: "0.2rem 0.65rem", borderRadius: "999px", background: "rgba(16, 185, 129, 0.14)", color: "var(--status-success)", fontSize: "0.8rem", fontWeight: 900, fontFamily: "monospace" }}>
                          {item.workTimeStr}
                        </span>
                      ) : (
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", fontFamily: "monospace" }}>--</span>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem" }}>
                    <button type="button" onClick={() => setAdvanceModal(item)}
                      style={{ padding: "0.5rem 0.5rem", background: "linear-gradient(135deg, #6d28d9, #7c3aed)", border: "none", borderRadius: "999px", cursor: "pointer", fontSize: "0.73rem", fontWeight: 800, color: "#ffffff", boxShadow: "0 4px 12px rgba(109, 40, 217, 0.25)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
                    >📊 Advance</button>

                    <button type="button" onClick={() => { setHalfDayModal(item); setHalfDayReason(item.adjustment?.reason || ""); setHalfDayPin(""); setHalfDayError(""); }}
                      style={{ padding: "0.5rem 0.5rem", background: "rgba(245, 158, 11, 0.14)", border: "1px solid rgba(245, 158, 11, 0.35)", borderRadius: "999px", cursor: "pointer", fontSize: "0.73rem", fontWeight: 800, color: "var(--status-warning)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
                    >🌓 Half Day</button>

                    <button type="button" onClick={() => hasActivity && setActivityModal(item)} disabled={!hasActivity}
                      title={hasActivity ? "View today's activity" : "No activity recorded"}
                      style={{ padding: "0.5rem 0.5rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", cursor: hasActivity ? "pointer" : "not-allowed", fontSize: "0.73rem", fontWeight: 800, color: hasActivity ? "var(--brand-primary-light)" : "var(--text-muted)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem", opacity: hasActivity ? 1 : 0.5 }}
                    >📋 Activity</button>

                    <Link href={`/admin/staff/${item.id}`}
                      style={{ padding: "0.5rem 0.5rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", fontSize: "0.73rem", fontWeight: 800, color: "var(--brand-primary-light)", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}
                    >👤 Profile</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <style jsx global>{`
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          @keyframes popIn { from { opacity: 0; transform: scale(0.88) translateY(16px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        `}</style>
      </section>

      {advanceModal  && <AdvanceModal  staff={advanceModal}  onClose={() => setAdvanceModal(null)} />}
      {activityModal && <ActivityModal staff={activityModal} date={selectedDate} onClose={() => setActivityModal(null)} />}
      {halfDayModal && (
        <div className="modal-overlay" onClick={() => setHalfDayModal(null)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "410px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 className="text-gradient" style={{ fontSize: "1.35rem", margin: 0 }}>Mark Half Day</h2>
              <button type="button" onClick={() => setHalfDayModal(null)} className="modal-close" aria-label="Close">&times;</button>
            </div>
            <p style={{ color: "var(--text-main)", fontWeight: 800, margin: "0 0 0.25rem" }}>{halfDayModal.name}</p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", margin: "0 0 1rem" }}>
              Date: <strong>{selectedDate}</strong> · Counts as 0.5 present day & 0.5 leave.
            </p>
            <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
              Note (optional)
            </label>
            <input
              type="text"
              className="input-modern"
              maxLength={250}
              value={halfDayReason}
              onChange={(e) => setHalfDayReason(e.target.value)}
              placeholder="e.g. Left early / half-day shift"
              style={{ width: "100%", marginBottom: "0.75rem" }}
            />
            <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}>
              Admin PIN
            </label>
            <input
              type="password"
              className="input-modern"
              inputMode="numeric"
              maxLength={6}
              value={halfDayPin}
              onChange={(e) => setHalfDayPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit PIN"
              style={{ width: "100%", marginBottom: "0.75rem" }}
            />
            {halfDayError && <p role="alert" style={{ color: "var(--status-danger)", fontSize: "0.8rem", margin: "0 0 0.75rem" }}>{halfDayError}</p>}
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button type="button" className="btn-modern btn-secondary" style={{ flex: 1 }} onClick={() => setHalfDayModal(null)}>Cancel</button>
              <button type="button" className="btn-modern btn-primary" style={{ flex: 1.4 }} disabled={halfDaySubmitting} onClick={submitHalfDay}>
                {halfDaySubmitting ? "Saving..." : "Confirm Half Day"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
