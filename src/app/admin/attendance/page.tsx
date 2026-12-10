"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";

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
  breaks?: Array<{ id: string; startTime: string; endTime: string | null }>;
}

const GRAD_PALETTES = [
  ["#7c3aed", "#4c1d95"],
  ["#2563eb", "#1d4ed8"],
  ["#059669", "#047857"],
  ["#db2777", "#9d174d"],
  ["#d97706", "#b45309"],
  ["#0891b2", "#0e7490"],
];

function Avatar({ name, index, dotColor }: { name: string; index: number; dotColor: string }) {
  const [c1, c2] = GRAD_PALETTES[index % GRAD_PALETTES.length];
  const initials = name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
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

const STATUS_MAP = {
  SHIFT_STARTED: { label: "Working / Present", color: "#10b981", bg: "rgba(16, 185, 129, 0.1)", icon: "🟢" },
  ON_BREAK: { label: "On Break", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.1)", icon: "🟡" },
  SHIFT_ENDED: { label: "Shift Ended", color: "#f43f5e", bg: "rgba(244, 63, 94, 0.1)", icon: "🔴" },
  NOT_STARTED: { label: "Not Started / Absent", color: "#94a3b8", bg: "rgba(148, 163, 184, 0.08)", icon: "⚪" },
};

function getStatusCategory(item: RosterItem) {
  if (item.presenceStatus === "ABSENT") return "ABSENT";
  if (item.state === "ON_BREAK") return "BREAK";
  if (item.state === "SHIFT_ENDED") return "ENDED";
  return "PRESENT";
}

export default function AttendanceHistoryPage() {
  const [selectedDate, setSelectedDate] = useState("");
  const [roster, setRoster] = useState<RosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOutlet, setSelectedOutlet] = useState("ALL");
  const [selectedSlot, setSelectedSlot] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PRESENT" | "BREAK" | "ENDED" | "ABSENT">("ALL");

  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [manualForm, setManualForm] = useState({
    staffId: "",
    date: "",
    startTime: "08:00",
    endTime: "17:00",
  });
  const [correctionTarget, setCorrectionTarget] = useState<RosterItem | null>(null);
  const [correctionDate, setCorrectionDate] = useState("");
  const [correctionDayItem, setCorrectionDayItem] = useState<RosterItem | null>(null);
  const [correctionDateLoading, setCorrectionDateLoading] = useState(false);
  const [correctionStatus, setCorrectionStatus] = useState<"PRESENT" | "HALF_DAY" | "ABSENT">("PRESENT");
  const [correctionReason, setCorrectionReason] = useState("");
  const [correctionAdminPin, setCorrectionAdminPin] = useState("");
  const [correctionSubmitting, setCorrectionSubmitting] = useState(false);
  const [correctionError, setCorrectionError] = useState("");
  const [correctionToast, setCorrectionToast] = useState<{ message: string; date: string } | null>(null);
  const [activityModal, setActivityModal] = useState<RosterItem | null>(null);
  const [todayStr, setTodayStr] = useState("");
  const correctionFetchSeq = React.useRef(0);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.staffId || !manualForm.date || !manualForm.startTime) {
      alert("Please fill all required fields.");
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/admin/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manualForm),
      });

      if (res.ok) {
        alert("Attendance record logged successfully!");
        setIsManualModalOpen(false);
        fetchAttendance(selectedDate);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save record");
      }
    } catch (e) {
      console.error(e);
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Format today's date in local YYYY-MM-DD
  useEffect(() => {
    const localNow = new Date();
    const tzOffset = localNow.getTimezoneOffset() * 60000;
    const localDateStr = new Date(localNow.getTime() - tzOffset).toISOString().split("T")[0];
    setTodayStr(localDateStr);
    setSelectedDate(localDateStr);
  }, []);

  const fetchAttendance = async (dateStr: string) => {
    if (!dateStr) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/attendance?date=${dateStr}`);
      if (res.ok) {
        const data = await res.json();
        setRoster(data.roster || []);
      }
    } catch (e) {
      console.error("Error loading attendance records:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchAttendance(selectedDate);
    }
  }, [selectedDate]);

  const openCorrection = (item: RosterItem) => {
    correctionFetchSeq.current += 1;
    setCorrectionTarget(item);
    setCorrectionDate(selectedDate);
    setCorrectionDayItem(item);
    setCorrectionDateLoading(false);
    setCorrectionStatus(item.adjustment?.status || item.presenceStatus);
    setCorrectionReason(item.adjustment?.reason || "");
    setCorrectionAdminPin("");
    setCorrectionError("");
  };

  const closeCorrection = () => {
    correctionFetchSeq.current += 1;
    setCorrectionTarget(null);
    setCorrectionDayItem(null);
    setCorrectionDateLoading(false);
    setCorrectionAdminPin("");
    setCorrectionError("");
  };

  const handleCorrectionDateChange = async (nextDate: string) => {
    setCorrectionDate(nextDate);
    setCorrectionError("");
    if (!correctionTarget || !/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) return;

    if (nextDate === selectedDate) {
      correctionFetchSeq.current += 1;
      setCorrectionDateLoading(false);
      setCorrectionDayItem(correctionTarget);
      setCorrectionStatus(correctionTarget.adjustment?.status || correctionTarget.presenceStatus);
      setCorrectionReason(correctionTarget.adjustment?.reason || "");
      return;
    }

    const seq = ++correctionFetchSeq.current;
    setCorrectionDateLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/attendance?date=${nextDate}`);
      if (!res.ok || seq !== correctionFetchSeq.current) return;
      const data = await res.json();
      if (seq !== correctionFetchSeq.current) return;
      const match = (data.roster || []).find((r: RosterItem) => r.id === correctionTarget.id) || null;
      setCorrectionDayItem(match);
      if (match) {
        setCorrectionStatus(match.adjustment?.status || match.presenceStatus);
        setCorrectionReason(match.adjustment?.reason || "");
      } else {
        setCorrectionStatus("ABSENT");
        setCorrectionReason("");
      }
    } catch (error) {
      if (seq === correctionFetchSeq.current) {
        console.error("Error loading attendance for chosen date:", error);
      }
    } finally {
      if (seq === correctionFetchSeq.current) {
        setCorrectionDateLoading(false);
      }
    }
  };

  const saveCorrection = async (status: "PRESENT" | "HALF_DAY" | "ABSENT" | "AUTO") => {
    if (!correctionTarget) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(correctionDate)) {
      setCorrectionError("Choose a valid attendance date.");
      return;
    }
    if (todayStr && correctionDate > todayStr) {
      setCorrectionError("Future attendance cannot be corrected.");
      return;
    }
    if (!/^\d{6}$/.test(correctionAdminPin)) {
      setCorrectionError("Enter the 6-digit Admin PIN to confirm this change.");
      return;
    }
    const targetName = correctionTarget.name;
    const savedDate = correctionDate;
    setCorrectionSubmitting(true);
    setCorrectionError("");
    try {
      const res = await fetch("/api/v1/admin/attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: correctionTarget.id,
          date: savedDate,
          status,
          reason: status === "AUTO" ? null : correctionReason,
          adminPin: correctionAdminPin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCorrectionError(data.error || "Failed to update attendance.");
        return;
      }
      closeCorrection();
      const statusLabel =
        status === "PRESENT" ? "Present" : status === "HALF_DAY" ? "Half Day" : status === "ABSENT" ? "Absent" : "Automatic";
      const payrollNote = data.payroll
        ? ` · ${data.payroll.monthYear} recalculated: ${data.payroll.daysPresent} present days, ${data.payroll.freeLeaves} earned leaves, Net ₹${Number(data.payroll.netPayable).toLocaleString("en-IN")}`
        : "";
      setCorrectionToast({
        date: savedDate,
        message: `Saved ${targetName} on ${savedDate} as ${statusLabel}${payrollNote}`,
      });
      await fetchAttendance(selectedDate);
    } catch (error) {
      console.error("Error correcting attendance:", error);
      setCorrectionError("Network error. Please try again.");
    } finally {
      setCorrectionSubmitting(false);
    }
  };

  // Extract unique locations and slots from the full roster for options
  const uniqueOutlets = useMemo(() => {
    const outlets = roster.map((r) => r.location).filter(Boolean);
    return Array.from(new Set(outlets));
  }, [roster]);

  const uniqueSlots = useMemo(() => {
    const slots = roster.map((r) => r.slotName).filter(Boolean);
    return Array.from(new Set(slots));
  }, [roster]);

  // Calculate filtered roster list
  const filteredRoster = useMemo(() => {
    return roster.filter((item) => {
      // 1. Search Query Filter
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.slotName.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      // 2. Outlet Location Filter
      if (selectedOutlet !== "ALL" && item.location !== selectedOutlet) return false;

      // 3. Slot Role Filter
      if (selectedSlot !== "ALL" && item.slotName !== selectedSlot) return false;

      // 4. Status Filter
      if (statusFilter === "ALL") return true;
      if (statusFilter !== getStatusCategory(item)) return false;
      return true;
    });
  }, [roster, searchQuery, selectedOutlet, selectedSlot, statusFilter]);

  const counts = {
    ALL: roster.length,
    PRESENT: roster.filter((r) => getStatusCategory(r) === "PRESENT").length,
    BREAK: roster.filter((r) => getStatusCategory(r) === "BREAK").length,
    ENDED: roster.filter((r) => getStatusCategory(r) === "ENDED").length,
    ABSENT: roster.filter((r) => getStatusCategory(r) === "ABSENT").length,
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return "--:--";
    return new Date(isoString).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
  };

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
            📅
          </div>
          <div>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 900, margin: 0, color: "#ffffff", fontFamily: "var(--font-heading)" }}>Attendance Ledger</h1>
            <p style={{ color: "rgba(255,255,255,0.86)", fontSize: "0.82rem", margin: "0.15rem 0 0 0" }}>
              Search and filter historical personnel attendance logs day-by-day.
            </p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
          <button
            onClick={() => {
              setManualForm({
                staffId: "",
                date: selectedDate,
                startTime: "08:00",
                endTime: "17:00",
              });
              setIsManualModalOpen(true);
            }}
            style={{
              padding: "0.52rem 1.05rem", fontSize: "0.82rem", fontWeight: 900,
              borderRadius: "999px", border: "none", cursor: "pointer",
              background: "rgba(255,255,255,0.95)", color: "#4c1d95",
              boxShadow: "0 4px 12px rgba(0,0,0,0.16)",
              whiteSpace: "nowrap"
            }}
          >
            + Manual Log
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{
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
      </header>

      {/* ── Filters & Search Row ── */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
        
        {/* Search */}
        <div style={{ position: "relative", flex: "1", minWidth: "220px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            className="input-modern"
            placeholder="Search staff, location, slot..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: "2.5rem", paddingTop: "0.58rem", paddingBottom: "0.58rem", fontSize: "0.85rem", borderRadius: "999px" }}
          />
        </div>

        {/* Outlet Filter */}
        <select
          className="input-modern"
          value={selectedOutlet}
          onChange={(e) => setSelectedOutlet(e.target.value)}
          style={{ width: "160px", padding: "0.58rem 0.9rem", fontSize: "0.85rem", cursor: "pointer", borderRadius: "999px" }}
        >
          <option value="ALL">All Outlets</option>
          {uniqueOutlets.map((outlet) => (
            <option key={outlet} value={outlet}>{outlet}</option>
          ))}
        </select>

        {/* Slot Filter */}
        <select
          className="input-modern"
          value={selectedSlot}
          onChange={(e) => setSelectedSlot(e.target.value)}
          style={{ width: "160px", padding: "0.58rem 0.9rem", fontSize: "0.85rem", cursor: "pointer", borderRadius: "999px" }}
        >
          <option value="ALL">All Slots</option>
          {uniqueSlots.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
      </div>

      {/* ── Status Filter Pills ── */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center", marginTop: "-0.75rem" }}>
        {[
          { id: "ALL", label: "All", icon: "👥", activeBg: "linear-gradient(135deg, #6d28d9, #7c3aed)", activeColor: "#ffffff", dotColor: "#7c3aed" },
          { id: "PRESENT", label: "Present", icon: "✓", activeBg: "rgba(16, 185, 129, 0.14)", activeColor: "var(--status-success)", dotColor: "#10b981" },
          { id: "BREAK", label: "Break", icon: "☕", activeBg: "rgba(245, 158, 11, 0.14)", activeColor: "var(--status-warning)", dotColor: "#f59e0b" },
          { id: "ENDED", label: "Ended", icon: "🏁", activeBg: "rgba(244, 63, 94, 0.14)", activeColor: "var(--status-danger)", dotColor: "#f43f5e" },
          { id: "ABSENT", label: "Absent", icon: "✕", activeBg: "rgba(148, 163, 184, 0.16)", activeColor: "var(--text-main)", dotColor: "#94a3b8" },
        ].map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as any)}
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
                transition: "all 0.2s ease",
              }}
            >
              <span style={{ color: isActive ? tab.activeColor : tab.dotColor, fontSize: "0.76rem" }}>{tab.icon}</span>
              {tab.label} ({counts[tab.id as keyof typeof counts]})
            </button>
          );
        })}
      </div>

      {/* ── Correction Saved Confirmation Banner ── */}
      {correctionToast && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            flexWrap: "wrap",
            padding: "0.85rem 1rem",
            borderRadius: "14px",
            background: "rgba(16, 185, 129, 0.1)",
            border: "1px solid rgba(16, 185, 129, 0.28)",
            color: "var(--text-main)",
            fontSize: "0.82rem",
            fontWeight: 700,
          }}
        >
          <span>✓ {correctionToast.message}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {correctionToast.date !== selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(correctionToast.date)}
                style={{
                  padding: "0.3rem 0.65rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(16, 185, 129, 0.35)",
                  background: "var(--bg-surface)",
                  color: "var(--status-success)",
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                View {correctionToast.date}
              </button>
            )}
            <button
              type="button"
              onClick={() => setCorrectionToast(null)}
              aria-label="Dismiss notification"
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
                fontSize: "0.95rem",
                padding: "0.15rem 0.35rem",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ── Cards Grid ── */}
      {loading ? (
        <div style={{ padding: "4rem", textAlign: "center" }}>
          <div style={{ fontSize: "2rem", animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
          <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Loading attendance ledger...</p>
        </div>
      ) : filteredRoster.length === 0 ? (
        <div className="glass" style={{ padding: "4rem 2rem", textAlign: "center", borderRadius: "20px" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>🍃</div>
          <p style={{ color: "var(--text-muted)", fontWeight: 600 }}>
            No personnel found matching the query for this date.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: "1.15rem" }}>
          {filteredRoster.map((item, idx) => {
            const [c1, c2] = GRAD_PALETTES[idx % GRAD_PALETTES.length];
            const badge = item.adjustment
              ? item.adjustment.status === "PRESENT"
                ? { label: "Present (manual)", color: "#10b981", bg: "rgba(16, 185, 129, 0.1)", icon: "✓" }
                : item.adjustment.status === "HALF_DAY"
                  ? { label: "Half Day (manual)", color: "#f59e0b", bg: "rgba(245, 158, 11, 0.14)", icon: "🌓" }
                  : { label: "Absent (manual)", color: "#94a3b8", bg: "rgba(148, 163, 184, 0.08)", icon: "✕" }
              : STATUS_MAP[item.state] || STATUS_MAP.NOT_STARTED;

            return (
              <div
                key={item.id}
                style={{
                  borderRadius: "20px", overflow: "hidden",
                  background: "var(--bg-card)",
                  border: "1px solid var(--glass-border)",
                  boxShadow: "var(--glass-shadow)",
                  padding: "1.15rem 1.25rem",
                  display: "flex", flexDirection: "column", gap: "0.8rem",
                  position: "relative",
                  transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease"
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.borderColor = `${c1}55`;
                  e.currentTarget.style.boxShadow = `0 14px 30px ${c1}1f, var(--glass-shadow)`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "";
                  e.currentTarget.style.borderColor = "var(--glass-border)";
                  e.currentTarget.style.boxShadow = "var(--glass-shadow)";
                }}
              >
                {/* Top border accent line */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "3.5px", background: `linear-gradient(90deg, ${c1}, ${c2})` }} />

                {/* Avatar + Profile Title Row + Status */}
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.65rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                    <Avatar name={item.name} index={idx} dotColor={badge.color} />
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontWeight: 900, fontSize: "0.98rem", margin: 0, color: "var(--text-main)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</p>
                      <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.15rem 0 0 0", fontWeight: 700 }}>☕ {item.slotName}</p>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: "0.1rem 0 0 0" }}>📍 {item.location}</p>
                    </div>
                  </div>
                  
                  <span style={{
                    padding: "0.28rem 0.65rem", borderRadius: "999px",
                    background: badge.bg, border: `1px solid ${badge.color}30`,
                    fontSize: "0.68rem", fontWeight: 800, color: badge.color,
                    display: "inline-flex", alignItems: "center", gap: "0.28rem",
                    flexShrink: 0, whiteSpace: "nowrap"
                  }}>
                    <span>{badge.icon}</span> {badge.label}
                  </span>
                </div>
                {item.adjustment?.reason && (
                  <p style={{ margin: "-0.35rem 0 0", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                    Correction note: {item.adjustment.reason}
                  </p>
                )}

                {/* Grid stats: 3-col Clock In/Out/Break + Worked pill */}
                <div style={{
                  background: "var(--bg-elevated)", padding: "0.8rem 0.9rem", borderRadius: "16px",
                  border: "1px solid var(--glass-border)", display: "flex", flexDirection: "column", gap: "0.65rem"
                }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                    <div style={{ borderRight: "1px solid var(--glass-border)", paddingRight: "0.4rem" }}>
                      <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>🕒 Clock In</span>
                      <span style={{ fontSize: "0.82rem", fontWeight: 800, fontFamily: "monospace", color: "var(--text-main)" }}>{formatTime(item.startTime)}</span>
                    </div>
                    <div style={{ borderRight: "1px solid var(--glass-border)", paddingRight: "0.4rem" }}>
                      <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>🕒 Clock Out</span>
                      <span style={{ fontSize: "0.82rem", fontWeight: 800, fontFamily: "monospace", color: "var(--text-main)" }}>{formatTime(item.endTime)}</span>
                    </div>
                    <div>
                      <span style={{ display: "block", fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>☕ Break</span>
                      <span style={{ fontSize: "0.82rem", fontWeight: 900, fontFamily: "monospace", color: item.breakTimeStr !== "--" ? "var(--status-warning)" : "var(--text-muted)" }}>
                        {item.breakTimeStr}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "0.45rem", borderTop: "1px solid var(--glass-border)" }}>
                    <span style={{ fontSize: "0.62rem", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.04em" }}>💼 Worked</span>
                    {item.workTimeStr !== "--" ? (
                      <span style={{ padding: "0.2rem 0.65rem", borderRadius: "999px", background: "rgba(16, 185, 129, 0.14)", color: "var(--status-success)", fontSize: "0.8rem", fontWeight: 900, fontFamily: "monospace" }}>
                        {item.workTimeStr}
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", fontFamily: "monospace" }}>--</span>
                    )}
                  </div>
                </div>

                {/* Footer Actions Row */}
                <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr 1fr", gap: "0.45rem" }}>
                  <button
                    type="button"
                    onClick={() => openCorrection(item)}
                    style={{
                      padding: "0.52rem 0.45rem",
                      background: "linear-gradient(135deg, #6d28d9, #7c3aed)",
                      border: "none", borderRadius: "999px",
                      fontSize: "0.7rem", fontWeight: 800, color: "#ffffff",
                      boxShadow: "0 4px 12px rgba(109, 40, 217, 0.25)",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.28rem",
                      whiteSpace: "nowrap"
                    }}
                  >
                    ✏️ Manual Attendance
                  </button>
                  <button
                    type="button"
                    disabled={!(item.state !== "NOT_STARTED" && !!item.startTime)}
                    onClick={() => item.state !== "NOT_STARTED" && !!item.startTime && setActivityModal(item)}
                    title={item.state !== "NOT_STARTED" && !!item.startTime ? "View clock-in & break timeline" : "No activity recorded"}
                    style={{
                      padding: "0.52rem 0.45rem",
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--glass-border)", borderRadius: "999px",
                      fontSize: "0.72rem", fontWeight: 800,
                      color: item.state !== "NOT_STARTED" && !!item.startTime ? "var(--brand-primary-light)" : "var(--text-muted)",
                      cursor: item.state !== "NOT_STARTED" && !!item.startTime ? "pointer" : "not-allowed",
                      opacity: item.state !== "NOT_STARTED" && !!item.startTime ? 1 : 0.5,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "0.28rem"
                    }}
                  >
                    📋 Activity
                  </button>
                  <Link href={`/admin/staff/${item.id}`} style={{
                    padding: "0.52rem 0.45rem",
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--glass-border)", borderRadius: "999px",
                    fontSize: "0.72rem", fontWeight: 800, color: "var(--brand-primary-light)",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "0.28rem"
                  }}
                  >
                    👤 Profile
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ── Manual Attendance Modal ── */}
      {isManualModalOpen && (
        <div className="modal-overlay" onClick={() => setIsManualModalOpen(false)}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "450px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem" }}>
              <h2 className="text-gradient" style={{ fontSize: "1.5rem" }}>Log Manual Attendance</h2>
              <button onClick={() => setIsManualModalOpen(false)} className="modal-close">&times;</button>
            </div>
            
            <form onSubmit={handleManualSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Personnel</label>
                <select
                  required
                  className="input-modern"
                  value={manualForm.staffId}
                  onChange={(e) => setManualForm({ ...manualForm, staffId: e.target.value })}
                >
                  <option value="">Select staff member...</option>
                  {roster.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.slotName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Date</label>
                <input
                  type="date"
                  required
                  className="input-modern"
                  value={manualForm.date}
                  onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Clock In Time</label>
                  <input
                    type="time"
                    required
                    className="input-modern"
                    value={manualForm.startTime}
                    onChange={(e) => setManualForm({ ...manualForm, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Clock Out Time</label>
                  <input
                    type="time"
                    className="input-modern"
                    placeholder="Leave empty if still active"
                    value={manualForm.endTime}
                    onChange={(e) => setManualForm({ ...manualForm, endTime: e.target.value })}
                  />
                  <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", marginTop: "0.2rem", display: "block" }}>Leave blank to keep shift active</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn-modern btn-primary"
                style={{ width: "100%", marginTop: "0.5rem" }}
                disabled={submitting}
              >
                {submitting ? "Logging Shift..." : "Save Shift Record"}
              </button>
            </form>
          </div>
        </div>
      )}

      {correctionTarget && (
        <div className="modal-overlay" onClick={closeCorrection}>
          <div className="glass modal-content animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "430px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 className="text-gradient" style={{ fontSize: "1.4rem", margin: 0 }}>Correct Attendance</h2>
              <button onClick={closeCorrection} className="modal-close" aria-label="Close">&times;</button>
            </div>
            <p style={{ color: "var(--text-main)", fontWeight: 700, margin: "0 0 0.75rem" }}>
              {correctionTarget.name}
            </p>
            <label
              htmlFor="correction-date"
              style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)" }}
            >
              Attendance Date
            </label>
            <input
              id="correction-date"
              type="date"
              className="input-modern"
              max={todayStr || undefined}
              value={correctionDate}
              onChange={(e) => handleCorrectionDateChange(e.target.value)}
              style={{ width: "100%", marginBottom: "0.6rem" }}
            />
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", margin: "0 0 1rem" }}>
              {correctionDateLoading
                ? `Checking ${correctionDate} status...`
                : `Status on ${correctionDate}: ${
                    correctionDayItem?.presenceStatus === "PRESENT"
                      ? "Present"
                      : correctionDayItem?.presenceStatus === "HALF_DAY"
                        ? "Half Day"
                        : "Absent"
                  }${correctionDayItem?.adjustment ? " (corrected manually)" : ""}`}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
              {([
                { id: "PRESENT", label: "✓ Present", color: "#10b981", bg: "rgba(16,185,129,0.12)" },
                { id: "HALF_DAY", label: "🌓 Half Day", color: "#f59e0b", bg: "rgba(245,158,11,0.14)" },
                { id: "ABSENT", label: "✕ Absent", color: "#f43f5e", bg: "rgba(244,63,94,0.12)" },
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={correctionStatus === opt.id}
                  onClick={() => setCorrectionStatus(opt.id)}
                  style={{
                    padding: "0.7rem 0.4rem",
                    borderRadius: "10px",
                    border: `1px solid ${correctionStatus === opt.id ? opt.color : "var(--glass-border)"}`,
                    background: correctionStatus === opt.id ? opt.bg : "transparent",
                    color: correctionStatus === opt.id ? opt.color : "var(--text-muted)",
                    fontWeight: 800,
                    fontSize: "0.8rem",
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
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder="Why is this attendance being corrected?"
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
              value={correctionAdminPin}
              onChange={(e) => setCorrectionAdminPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter your 6-digit PIN"
              style={{ width: "100%", marginBottom: "0.75rem" }}
            />
            <p style={{ color: "var(--text-muted)", fontSize: "0.72rem", margin: "0 0 0.9rem" }}>
              Payroll will use this status next time it is calculated. Released payroll will not change.
            </p>
            {correctionError && (
              <p role="alert" style={{ color: "#fb7185", fontSize: "0.8rem", margin: "0 0 0.75rem" }}>{correctionError}</p>
            )}
            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button
                type="button"
                className="btn-modern btn-primary"
                style={{ flex: 1 }}
                disabled={correctionSubmitting || correctionDateLoading}
                onClick={() => saveCorrection(correctionStatus)}
              >
                {correctionSubmitting ? "Saving..." : "Save Correction"}
              </button>
              {correctionDayItem?.adjustment && (
                <button
                  type="button"
                  className="btn-modern btn-secondary"
                  style={{ flex: 1 }}
                  disabled={correctionSubmitting || correctionDateLoading}
                  onClick={() => saveCorrection("AUTO")}
                >
                  Restore Automatic
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Daily Activity Timeline Modal ── */}
      {activityModal && (() => {
        const staff = activityModal;
        const fmtTime = (iso: string) =>
          new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
        const breaksList = staff.breaks || [];
        let workHoursDisplay = staff.workTimeStr ? staff.workTimeStr.replace(" hrs", "") : "--";
        if (staff.startTime && workHoursDisplay === "--") {
          const start = new Date(staff.startTime).getTime();
          const end = staff.endTime ? new Date(staff.endTime).getTime() : Date.now();
          let brkMs = 0;
          breaksList.forEach(b => { brkMs += (b.endTime ? new Date(b.endTime).getTime() : Date.now()) - new Date(b.startTime).getTime(); });
          workHoursDisplay = (Math.max(0, end - start - brkMs) / 3600000).toFixed(2);
        }
        const dateLabel = (() => {
          if (!selectedDate) return "Today";
          const [y, m, d] = selectedDate.split("-");
          return new Date(parseInt(y), parseInt(m) - 1, parseInt(d)).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        })();
        const EV_STYLE: Record<string, { dot: string; bg: string; text: string; border: string }> = {
          SHIFT_START: { dot: "#10b981", bg: "rgba(16,185,129,0.12)", text: "var(--status-success)", border: "rgba(16,185,129,0.28)" },
          BREAK_START: { dot: "#f59e0b", bg: "rgba(245,158,11,0.12)", text: "var(--status-warning)", border: "rgba(245,158,11,0.28)" },
          BREAK_END:   { dot: "#0891b2", bg: "rgba(8,145,178,0.12)",  text: "var(--status-info)",    border: "rgba(8,145,178,0.28)"  },
          SHIFT_END:   { dot: "#f43f5e", bg: "rgba(244,63,94,0.12)",  text: "var(--status-danger)",  border: "rgba(244,63,94,0.28)"  },
        };
        const events: Array<{ type: string; time: string; label: string }> = [];
        if (staff.startTime) events.push({ type: "SHIFT_START", time: staff.startTime, label: "Clocked In" });
        breaksList.forEach((b, i) => {
          events.push({ type: "BREAK_START", time: b.startTime, label: `Break ${i + 1} Started` });
          if (b.endTime) events.push({ type: "BREAK_END", time: b.endTime, label: `Break ${i + 1} Ended` });
        });
        if (staff.endTime) events.push({ type: "SHIFT_END", time: staff.endTime, label: "Clocked Out" });
        events.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

        return (
          <div className="modal-overlay" onClick={() => setActivityModal(null)}>
            <div
              style={{ background: "var(--surface-overlay)", border: "1px solid var(--glass-border)", borderRadius: "24px", width: "100%", maxWidth: "410px", maxHeight: "88vh", display: "flex", flexDirection: "column", boxShadow: "0 24px 64px rgba(15, 10, 30, 0.35)", overflow: "hidden" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="violet-banner" style={{ padding: "1.2rem 1.35rem", background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 55%, #7c3aed 100%)", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: "42px", height: "42px", borderRadius: "12px", background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.28)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>📋</div>
                    <div>
                      <p style={{ fontSize: "0.66rem", color: "rgba(255,255,255,0.85)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", margin: 0 }}>Daily Activity</p>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: 900, margin: 0, color: "#ffffff" }}>{staff.name}</h3>
                    </div>
                  </div>
                  <button onClick={() => setActivityModal(null)} style={{ width: "30px", height: "30px", borderRadius: "50%", border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.16)", color: "#ffffff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>✕</button>
                </div>
                <p style={{ fontSize: "0.74rem", color: "rgba(255,255,255,0.86)", margin: "0.6rem 0 0 0", fontWeight: 600 }}>📅 {dateLabel}</p>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "1.1rem 1.35rem" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", marginBottom: "1.2rem" }}>
                  {[
                    { value: `${workHoursDisplay} hrs`, label: "WORK HOURS", color: "var(--status-success)" },
                    { value: staff.breakTimeStr || "--", label: "BREAK TIME", color: "var(--status-warning)" },
                    { value: String(breaksList.length), label: "BREAKS", color: "var(--brand-primary-light)" },
                  ].map(s => (
                    <div key={s.label} style={{ background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "14px", padding: "0.75rem 0.35rem", textAlign: "center" }}>
                      <p style={{ fontSize: "0.95rem", fontWeight: 900, color: s.color, margin: "0 0 0.15rem 0", fontFamily: "monospace" }}>{s.value}</p>
                      <p style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>{s.label}</p>
                    </div>
                  ))}
                </div>

                <p style={{ fontSize: "0.66rem", color: "var(--text-muted)", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.75rem" }}>Clock-In & Break Timeline</p>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {events.map((ev, idx) => {
                    const s = EV_STYLE[ev.type] || EV_STYLE.SHIFT_START;
                    const isLast = idx === events.length - 1;
                    return (
                      <div key={idx} style={{ display: "flex", gap: "0.6rem" }}>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "20px", flexShrink: 0 }}>
                          <div style={{ width: "16px", height: "16px", borderRadius: "50%", background: s.dot, boxShadow: `0 0 8px ${s.dot}66`, marginTop: "7px", flexShrink: 0 }} />
                          {!isLast && <div style={{ width: "2px", flex: 1, minHeight: "14px", background: "var(--glass-border)", margin: "3px 0" }} />}
                        </div>
                        <div style={{ flex: 1, paddingBottom: isLast ? "0" : "0.55rem" }}>
                          <div style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: "12px", padding: "0.58rem 0.85rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                            <span style={{ fontWeight: 800, fontSize: "0.82rem", color: s.text }}>{ev.label}</span>
                            <span style={{ fontSize: "0.76rem", color: "var(--text-main)", fontFamily: "monospace", fontWeight: 700, whiteSpace: "nowrap" }}>{fmtTime(ev.time)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ padding: "0.85rem 1.35rem", borderTop: "1px solid var(--glass-border)", background: "var(--bg-card)", display: "flex", gap: "0.6rem", flexShrink: 0 }}>
                <Link href={`/admin/staff/${staff.id}`} style={{ flex: 1, textAlign: "center", padding: "0.62rem", background: "var(--bg-elevated)", border: "1px solid var(--glass-border)", borderRadius: "999px", color: "var(--brand-primary-light)", fontSize: "0.78rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem" }}>
                  👤 Full Profile →
                </Link>
                <button onClick={() => setActivityModal(null)} style={{ flex: 1, padding: "0.62rem", background: "linear-gradient(135deg, #6d28d9, #7c3aed)", border: "none", borderRadius: "999px", color: "#ffffff", cursor: "pointer", fontWeight: 800, fontSize: "0.8rem" }}>
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <style jsx global>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
