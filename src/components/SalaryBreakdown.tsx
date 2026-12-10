"use client";

import React from "react";

/* ────────────────────────────────────────────────────────────────────────────
   Shared, plain-English salary explainer.
   Used by:
   • /admin/payroll  → pay breakdown modal (owner view)
   • /staff/[id]     → pay breakdown tab (employee view)
   Keeping one component means the employer and the employee always see the
   exact same calculation and the exact same wording.
   ──────────────────────────────────────────────────────────────────────────── */

export interface WeeklyLeaveRow {
  weekLabel: string;
  daysWorked: number;
  daysInMonth: number;
  earned: boolean;
}

export interface AdvanceDetailRow {
  id?: string;
  amount: number;
  formattedDate: string;
  targetMonthYear?: string | null;
}

export interface AbsenceDetailRow {
  date: string;
  dayName: string;
  weight: number;
  reason: string;
  occasionName?: string;
}

export interface TodayShiftInfo {
  isLastDay?: boolean;
  shiftStarted?: boolean;
  shiftHours?: string;
}

export interface SalaryBreakdownProps {
  viewer: "owner" | "staff";
  showSummary?: boolean;
  showExplainer?: boolean;

  monthlySalary: number;
  totalDays: number;
  daysElapsed: number;
  isMonthCompleted: boolean;
  daysPresent: number;
  dailyWage: number;

  /* Step 2 — pay for days worked */
  workedGross: number;

  /* Step 3 — weekly free leaves */
  freeLeaves: number;
  weeklyFreeLeaveBreakdown: WeeklyLeaveRow[];

  /* Step 4 — absences */
  rawAbsentDays: number;
  normalAbsences: number;
  satCount: number;
  sunCount: number;
  occCount: number;
  countedAbsenceDays: number; // weighted absence days
  freeLeavesUsed: number;
  uncoveredAbsences: number;
  freeLeaveAmount: number;
  unusedFreeLeaves: number;
  unusedLeaveAmount: number;
  potentialUnusedLeaveAmount: number;
  showUnusedLeavePay: boolean;
  absenceCutAmount: number;
  absentBreakdown?: AbsenceDetailRow[];

  /* Step 5 — total & deductions */
  grossEarned: number;
  advanceDebt: number;
  advanceDeducted: number;
  remainingAdvance: number;
  advanceDetails?: AdvanceDetailRow[];
  pfAmount?: number;
  netPayable: number;
  todayShiftStatus?: TodayShiftInfo | null;
}

const money = (v: number) =>
  `${v < 0 ? "-" : ""}₹${Math.abs(Number(v) || 0).toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

const fmtAbsentDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

function StepCard({
  n,
  title,
  accent,
  right,
  children,
}: {
  n: number;
  title: string;
  accent: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: `${accent}0a`,
        border: `1px solid ${accent}30`,
        borderRadius: "14px",
        padding: "0.9rem 1rem",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          marginBottom: "0.55rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              background: `${accent}26`,
              border: `1px solid ${accent}66`,
              color: accent,
              fontSize: "0.72rem",
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {n}
          </span>
          <span style={{ fontSize: "0.86rem", fontWeight: 800, color: "#fff" }}>{title}</span>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function Row({
  label,
  sub,
  value,
  color,
  bg,
  border,
}: {
  label: React.ReactNode;
  sub?: React.ReactNode;
  value: React.ReactNode;
  color: string;
  bg: string;
  border: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "0.6rem",
        padding: "0.5rem 0.7rem",
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: "8px",
        fontSize: "0.75rem",
      }}
    >
      <div style={{ minWidth: 0 }}>
        <span style={{ color, fontWeight: 800 }}>{label}</span>
        {sub && <span style={{ color: "var(--text-muted)", marginLeft: "0.45rem" }}>{sub}</span>}
      </div>
      <span style={{ fontWeight: 900, color, fontFamily: "monospace", whiteSpace: "nowrap" }}>{value}</span>
    </div>
  );
}

export default function SalaryBreakdown(props: SalaryBreakdownProps) {
  const {
    viewer,
    showSummary = false,
    showExplainer = true,
    monthlySalary,
    totalDays,
    daysElapsed,
    isMonthCompleted,
    daysPresent,
    dailyWage,
    workedGross,
    freeLeaves,
    weeklyFreeLeaveBreakdown = [],
    rawAbsentDays,
    normalAbsences,
    satCount,
    sunCount,
    occCount,
    countedAbsenceDays,
    freeLeavesUsed,
    uncoveredAbsences,
    freeLeaveAmount,
    unusedFreeLeaves,
    unusedLeaveAmount,
    potentialUnusedLeaveAmount,
    showUnusedLeavePay,
    absenceCutAmount,
    absentBreakdown = [],
    grossEarned,
    advanceDebt,
    advanceDeducted,
    remainingAdvance,
    advanceDetails = [],
    pfAmount = 0,
    netPayable,
    todayShiftStatus,
  } = props;

  const isStaff = viewer === "staff";
  const who = isStaff ? "You" : "The employee";
  const lastDayPendingProjection =
    !!todayShiftStatus?.isLastDay && !showUnusedLeavePay && todayShiftStatus?.shiftStarted !== true;

  /* Last-day "what if" values (same math as the payroll engine) */
  const workShiftPay = parseFloat(((daysPresent + 1) * dailyWage).toFixed(2));
  const workGross = parseFloat((workShiftPay + freeLeaveAmount + potentialUnusedLeaveAmount - absenceCutAmount).toFixed(2));
  const leaveShiftPay = workedGross;
  const leavePaidLeaveAmt = parseFloat((freeLeaveAmount + (unusedFreeLeaves > 0 ? dailyWage : 0)).toFixed(2));
  const remUnusedLeaves = Math.max(0, unusedFreeLeaves - 1);
  const leaveUnusedPay = parseFloat((remUnusedLeaves * dailyWage).toFixed(2));
  const leaveExcessCut =
    unusedFreeLeaves > 0 ? absenceCutAmount : parseFloat((absenceCutAmount + dailyWage).toFixed(2));
  const leaveGross = parseFloat((leaveShiftPay + leavePaidLeaveAmt + leaveUnusedPay - leaveExcessCut).toFixed(2));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
      {/* ── Quick summary ─────────────────────────────────────────────────── */}
      {showSummary && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "0.4rem",
            padding: "0.65rem 0.8rem",
            background: "rgba(0,0,0,0.3)",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <span style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", display: "block" }}>
              Days Worked
            </span>
            <span style={{ fontSize: "0.92rem", fontWeight: 900, color: "#10b981" }}>{daysPresent} days</span>
          </div>
          <div style={{ textAlign: "center", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", display: "block" }}>
              Leave Earned
            </span>
            <span style={{ fontSize: "0.92rem", fontWeight: 900, color: "#c084fc" }}>{num(freeLeaves)} of 4</span>
          </div>
          <div style={{ textAlign: "center", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ fontSize: "0.56rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", display: "block" }}>
              Gross Pay
            </span>
            <span style={{ fontSize: "0.92rem", fontWeight: 900, color: grossEarned >= 0 ? "#38bdf8" : "#fb7185" }}>
              {money(grossEarned)}
            </span>
          </div>
          <div style={{ textAlign: "center", borderLeft: "1px solid rgba(255,255,255,0.08)" }}>
            <span style={{ fontSize: "0.56rem", color: "#fb923c", fontWeight: 800, textTransform: "uppercase", display: "block" }}>
              {isStaff ? "You Get" : "To Pay"}
            </span>
            <span style={{ fontSize: "0.92rem", fontWeight: 900, color: netPayable >= 0 ? "#34d399" : "#fb7185" }}>
              {money(netPayable)}
            </span>
          </div>
        </div>
      )}

      {/* ── Plain-language explainer ──────────────────────────────────────── */}
      {showExplainer && (
        <div
          style={{
            background: "rgba(56,189,248,0.05)",
            border: "1px solid rgba(56,189,248,0.2)",
            borderRadius: "14px",
            padding: "0.8rem 0.95rem",
            fontSize: "0.74rem",
            lineHeight: 1.65,
            color: "rgba(255,255,255,0.78)",
          }}
        >
          <div style={{ color: "#38bdf8", fontWeight: 900, fontSize: "0.78rem", marginBottom: "0.3rem" }}>
            💡 How {isStaff ? "your" : "this"} salary is calculated — in simple words
          </div>
          <div>1. Monthly salary ÷ days in the month = <strong style={{ color: "#fff" }}>daily pay</strong>.</div>
          <div>2. {who} {isStaff ? "earn" : "earns"} daily pay for <strong style={{ color: "#fff" }}>each day {isStaff ? "you clock in" : "clocked in"}</strong>.</div>
          <div>3. Work <strong style={{ color: "#fff" }}>6 or more days in a week</strong> → earn <strong style={{ color: "#fff" }}>1 paid leave</strong> (up to 4 per month). Weeks run from the 1st–7th, 8th–14th, and so on.</div>
          <div>4. Earned leaves <strong style={{ color: "#fff" }}>cover absent days</strong>. Saturday and Sunday absences count as 1.5 days; occasion days use their set rate.</div>
          <div>5. Unused earned leaves are <strong style={{ color: "#fff" }}>added to pay at month end</strong>. Extra absences not covered by earned leave are <strong style={{ color: "#fff" }}>deducted from pay</strong>.</div>
          <div>6. Any <strong style={{ color: "#fff" }}>advance or PF</strong> is subtracted from gross pay to get the final amount.</div>
        </div>
      )}

      {/* ── Step 1: Daily pay ─────────────────────────────────────────────── */}
      <StepCard
        n={1}
        title="Daily Pay Rate"
        accent="#a78bfa"
        right={
          <span style={{ fontSize: "0.95rem", fontWeight: 900, color: "#a78bfa", fontFamily: "monospace" }}>
            {money(dailyWage)} / day
          </span>
        }
      >
        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.55 }}>
          Monthly salary <strong style={{ color: "#fff" }}>{money(monthlySalary)}</strong> ÷{" "}
          <strong style={{ color: "#fff" }}>{totalDays} days</strong> in this month ={" "}
          <strong style={{ color: "#a78bfa" }}>{money(dailyWage)} per day</strong>.
          {!isMonthCompleted && (
            <span style={{ color: "#38bdf8" }}> So far, {daysElapsed} of {totalDays} days are complete.</span>
          )}
        </p>
      </StepCard>

      {/* ── Step 2: Pay for days worked ───────────────────────────────────── */}
      <StepCard
        n={2}
        title="Pay for Days Worked"
        accent="#10b981"
        right={
          <span style={{ fontSize: "1rem", fontWeight: 900, color: "#10b981", fontFamily: "monospace" }}>
            + {money(workedGross)}
          </span>
        }
      >
        <div
          style={{
            padding: "0.5rem 0.7rem",
            background: "rgba(0,0,0,0.25)",
            borderRadius: "8px",
            border: "1px solid rgba(16,185,129,0.15)",
            fontSize: "0.78rem",
            fontWeight: 700,
            color: "#34d399",
            fontFamily: "monospace",
            display: "flex",
            justifyContent: "space-between",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          <span>{num(daysPresent)} days clocked in × {money(dailyWage)}</span>
          <span>= {money(workedGross)}</span>
        </div>
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0.4rem 0 0", lineHeight: 1.5 }}>
          Only days with a real clock-in are paid here. Days off are handled by free leaves in Step 4.
        </p>
      </StepCard>

      {/* ── Step 3: Free leaves earned ────────────────────────────────────── */}
      <StepCard
        n={3}
        title="Free Leaves Earned"
        accent="#c084fc"
        right={
          <span style={{ fontSize: "0.88rem", fontWeight: 900, color: "#c084fc", fontFamily: "monospace" }}>
            🎁 {num(freeLeaves)} of 4 earned
          </span>
        }
      >
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "0 0 0.5rem", lineHeight: 1.5 }}>
          <strong style={{ color: "#fff" }}>The rule:</strong> work at least <strong style={{ color: "#fff" }}>6 days in a week</strong> and earn{" "}
          <strong style={{ color: "#fff" }}>1 free paid leave</strong> for that week. A month has up to 4 full weeks.
        </p>

        {weeklyFreeLeaveBreakdown.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
            {weeklyFreeLeaveBreakdown.map((w, i) => {
              const isLastWeek = i === weeklyFreeLeaveBreakdown.length - 1;
              const weekInProgress = isLastWeek && !isMonthCompleted && w.daysInMonth < 7;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    padding: "0.4rem 0.65rem",
                    background: w.earned ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.02)",
                    border: `1px solid ${w.earned ? "rgba(16,185,129,0.22)" : "rgba(255,255,255,0.05)"}`,
                    borderRadius: "7px",
                    fontSize: "0.73rem",
                  }}
                >
                  <span style={{ color: w.earned ? "#34d399" : "var(--text-muted)" }}>
                    {w.weekLabel} — <strong>{w.daysWorked} of {w.daysInMonth} days worked</strong>
                  </span>
                  <span style={{ fontWeight: 800, color: w.earned ? "#10b981" : "#94a3b8" }}>
                    {w.earned
                      ? "✅ 1 free leave earned"
                      : weekInProgress
                        ? `⏳ Week still running (${w.daysWorked} days so far)`
                        : `❌ Not enough days (${w.daysWorked} of 6)`}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ fontSize: "0.73rem", color: "var(--text-muted)" }}>
            Total free leaves earned this month: <strong style={{ color: "#c084fc" }}>{num(freeLeaves)}</strong>
          </div>
        )}

        <p style={{ fontSize: "0.7rem", color: "var(--text-muted)", margin: "0.5rem 0 0", lineHeight: 1.5 }}>
          Free leaves are a bonus: {isStaff ? "you" : "the employee"} can stay absent on paid days without losing pay, or get the
          unused ones paid at month end.
        </p>
      </StepCard>

      {/* ── Step 4: Absences & free leave cover ───────────────────────────── */}
      <StepCard n={4} title="Absent Days & Free Leave Cover" accent="#06b6d4">
        <div
          style={{
            fontSize: "0.73rem",
            color: "var(--text-muted)",
            padding: "0.4rem 0.6rem",
            background: "rgba(255,255,255,0.03)",
            borderRadius: "7px",
            marginBottom: "0.5rem",
            lineHeight: 1.55,
          }}
        >
          📋 <strong style={{ color: "#fff" }}>{daysElapsed} days completed</strong> so far ·{" "}
          <strong style={{ color: "#10b981" }}>{daysPresent} clocked in</strong> ·{" "}
          <strong style={{ color: rawAbsentDays > 0 ? "#fb7185" : "#34d399" }}>{rawAbsentDays} absent</strong>
        </div>

        {rawAbsentDays > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <p style={{ fontSize: "0.73rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.55 }}>
                  <strong style={{ color: "#fff" }}>How absent days are counted:</strong> a normal day counts as 1 day;
                  Saturday and Sunday count as 1.5 days, and occasion days use their set rate.
              {normalAbsences > 0 && <span> {normalAbsences} normal day{normalAbsences !== 1 ? "s" : ""}.</span>}
              {satCount > 0 && <span> {satCount} Saturday{satCount !== 1 ? "s" : ""}.</span>}
              {sunCount > 0 && <span> {sunCount} Sunday{sunCount !== 1 ? "s" : ""}.</span>}
              {occCount > 0 && <span> {occCount} occasion day{occCount !== 1 ? "s" : ""}.</span>}
            </p>

            <div
              style={{
                padding: "0.45rem 0.65rem",
                background: "rgba(168,85,247,0.08)",
                border: "1px solid rgba(168,85,247,0.2)",
                borderRadius: "7px",
                fontSize: "0.74rem",
                color: "#c084fc",
                fontWeight: 700,
              }}
            >
              = <strong>{num(countedAbsenceDays)} counted absent day{countedAbsenceDays !== 1 ? "s" : ""}</strong>{" "}
              ({num(freeLeavesUsed)} covered by earned free leaves
              {uncoveredAbsences > 0 ? `, ${num(uncoveredAbsences)} extra` : ", 0 extra"})
            </div>

            {freeLeavesUsed > 0 && (
              <Row
                label="🎁 Free leave pay"
                sub={`(${num(freeLeavesUsed)} absent day${freeLeavesUsed !== 1 ? "s" : ""} covered × ${money(dailyWage)})`}
                value={`+ ${money(freeLeaveAmount)}`}
                color="#34d399"
                bg="rgba(52,211,153,0.08)"
                border="rgba(52,211,153,0.2)"
              />
            )}

            {unusedLeaveAmount > 0 ? (
              <Row
                label="🌟 Unused free leaves paid out"
                sub={`(${num(unusedFreeLeaves)} leaves × ${money(dailyWage)})`}
                value={`+ ${money(unusedLeaveAmount)}`}
                color="#c084fc"
                bg="rgba(168,85,247,0.08)"
                border="rgba(168,85,247,0.25)"
              />
            ) : unusedFreeLeaves > 0 ? (
              <Row
                label="🌟 Unused free leaves"
                sub={`(${num(unusedFreeLeaves)} available = ${money(potentialUnusedLeaveAmount)})`}
                value={showUnusedLeavePay ? "Added to pay" : "Paid after month end"}
                color="#c084fc"
                bg="rgba(168,85,247,0.04)"
                border="rgba(168,85,247,0.2)"
              />
            ) : null}

            {uncoveredAbsences > 0 ? (
              <Row
                label="✂️ Extra absence cut"
                sub={`(${num(countedAbsenceDays)} counted − ${num(freeLeavesUsed)} covered = ${num(uncoveredAbsences)} extra × ${money(dailyWage)})`}
                value={`− ${money(absenceCutAmount)}`}
                color="#fb7185"
                bg="rgba(244,63,94,0.08)"
                border="rgba(244,63,94,0.18)"
              />
            ) : (
              <Row
                label="✂️ Extra absence cut"
                sub={`(all absences covered by ${num(freeLeaves)} earned free leaves)`}
                value="₹0"
                color="#34d399"
                bg="rgba(52,211,153,0.05)"
                border="rgba(52,211,153,0.12)"
              />
            )}

            {/* Which days exactly? — answers "why this attendance" */}
            {absentBreakdown.length > 0 && (
              <details
                style={{
                  marginTop: "0.15rem",
                  padding: "0.4rem 0.65rem",
                  background: "rgba(0,0,0,0.2)",
                  borderRadius: "7px",
                  border: "1px solid rgba(255,255,255,0.05)",
                  fontSize: "0.72rem",
                  color: "var(--text-muted)",
                }}
              >
                <summary style={{ cursor: "pointer", fontWeight: 800, color: "#93c5fd" }}>
                  🔎 See which days were counted as absent
                </summary>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginTop: "0.4rem" }}>
                  {absentBreakdown.map((a, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                      <span>
                        {fmtAbsentDate(a.date)} —{" "}
                        {a.reason === "OCCASION"
                          ? `${a.occasionName || "Occasion day"} (counts as ${num(a.weight)} days)`
                          : a.reason === "SATURDAY" || a.reason === "SUNDAY"
                            ? `${a.dayName} (counts as ${num(a.weight)} days)`
                            : `Normal day (counts as ${num(a.weight)} day)`}
                      </span>
                      <strong style={{ color: a.weight > 1 ? "#fb923c" : "var(--text-muted)" }}>+{num(a.weight)}</strong>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>
        ) : (
          <div
            style={{
              padding: "0.6rem 0.75rem",
              background: "rgba(16,185,129,0.07)",
              border: "1px solid rgba(16,185,129,0.2)",
              borderRadius: "8px",
              fontSize: "0.76rem",
              fontWeight: 700,
              color: "#34d399",
            }}
          >
            🎉 Perfect attendance — no absent days, so no pay cut.
            {unusedLeaveAmount > 0 && (
              <div style={{ color: "#c084fc", marginTop: "0.3rem" }}>
                🌟 All {num(unusedFreeLeaves)} free leaves are unused, so {isStaff ? "you" : "the employee"} also gets{" "}
                {money(unusedLeaveAmount)} for them.
              </div>
            )}
          </div>
        )}
      </StepCard>

      {/* ── Step 5: Total pay ─────────────────────────────────────────────── */}
      <StepCard
        n={5}
        title="Total Pay (Gross & Final)"
        accent="#fb923c"
        right={
          <span style={{ fontSize: "1.1rem", fontWeight: 900, color: "#34d399", fontFamily: "monospace" }}>
            {money(netPayable)}
          </span>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          <div
            style={{
              fontSize: "0.69rem",
              color: "var(--text-muted)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginTop: "0.1rem",
            }}
          >
            Money earned
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", padding: "0.35rem 0.55rem", background: "rgba(16,185,129,0.06)", borderRadius: "7px" }}>
            <span style={{ color: "#34d399" }}>Pay for {num(daysPresent)} days worked</span>
            <span style={{ fontWeight: 800, color: "#34d399", fontFamily: "monospace" }}>+ {money(workedGross)}</span>
          </div>

          {freeLeaveAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", padding: "0.35rem 0.55rem", background: "rgba(52,211,153,0.06)", borderRadius: "7px" }}>
              <span style={{ color: "#34d399" }}>Free leaves covering absences</span>
              <span style={{ fontWeight: 800, color: "#34d399", fontFamily: "monospace" }}>+ {money(freeLeaveAmount)}</span>
            </div>
          )}

          {unusedLeaveAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", padding: "0.35rem 0.55rem", background: "rgba(168,85,247,0.08)", borderRadius: "7px" }}>
              <span style={{ color: "#c084fc" }}>Unused free leaves paid out</span>
              <span style={{ fontWeight: 800, color: "#c084fc", fontFamily: "monospace" }}>+ {money(unusedLeaveAmount)}</span>
            </div>
          )}

          {absenceCutAmount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", padding: "0.35rem 0.55rem", background: "rgba(244,63,94,0.07)", borderRadius: "7px" }}>
              <span style={{ color: "#fb7185" }}>Extra absence cut</span>
              <span style={{ fontWeight: 800, color: "#fb7185", fontFamily: "monospace" }}>− {money(absenceCutAmount)}</span>
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "0.5rem 0.7rem",
              marginTop: "0.15rem",
              background: "rgba(56,189,248,0.08)",
              border: "1px solid rgba(56,189,248,0.25)",
              borderRadius: "8px",
            }}
          >
            <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#38bdf8" }}>= Gross Pay</span>
            <span style={{ fontSize: "1.05rem", fontWeight: 900, color: grossEarned >= 0 ? "#38bdf8" : "#fb7185", fontFamily: "monospace" }}>
              {money(grossEarned)}
            </span>
          </div>

          {/* Deductions */}
          {(advanceDebt > 0 || pfAmount > 0) && (
            <>
              <div
                style={{
                  fontSize: "0.69rem",
                  color: "var(--text-muted)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginTop: "0.35rem",
                }}
              >
                Money taken out
              </div>

              {advanceDebt > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem", fontSize: "0.75rem", padding: "0.4rem 0.55rem", background: "rgba(244,63,94,0.05)", borderRadius: "7px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#fb7185" }}>💳 Advance repayment (taken earlier: {money(advanceDebt)})</span>
                    <span style={{ fontWeight: 800, color: "#fb7185", fontFamily: "monospace" }}>− {money(advanceDeducted)}</span>
                  </div>
                  {advanceDetails.length > 0 && (
                    <div style={{ paddingLeft: "0.9rem", display: "flex", flexDirection: "column", gap: "0.1rem", fontSize: "0.68rem", color: "#fdba74" }}>
                      {advanceDetails.map((adv, i) => (
                        <span key={adv.id || i}>
                          • Taken on <strong>{adv.formattedDate}</strong>: {money(adv.amount)}
                          {adv.targetMonthYear ? ` (for ${adv.targetMonthYear})` : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {pfAmount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", padding: "0.4rem 0.55rem", background: "rgba(244,63,94,0.05)", borderRadius: "7px" }}>
                  <span style={{ color: "#fb7185" }}>🏛️ PF deduction (12%)</span>
                  <span style={{ fontWeight: 800, color: "#fb7185", fontFamily: "monospace" }}>− {money(pfAmount)}</span>
                </div>
              )}
            </>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "0.25rem",
              padding: "0.6rem 0.8rem",
              background: "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(6,182,212,0.16))",
              border: "1px solid rgba(16,185,129,0.4)",
              borderRadius: "10px",
            }}
          >
            <div>
              <span style={{ fontSize: "0.66rem", color: "#10b981", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {isStaff ? "Final amount you receive" : "Final amount to pay"}
              </span>
              <span style={{ display: "block", fontSize: "0.66rem", color: "var(--text-muted)" }}>
                Gross pay minus advance{pfAmount > 0 ? " and PF" : ""}
              </span>
            </div>
            <span style={{ fontSize: "1.35rem", fontWeight: 900, color: netPayable >= 0 ? "#10b981" : "#fb7185", fontFamily: "monospace" }}>
              {money(netPayable)}
            </span>
          </div>

          {remainingAdvance > 0 && (
            <p style={{ fontSize: "0.7rem", color: "#fb923c", margin: 0, background: "rgba(251,146,60,0.08)", padding: "0.4rem 0.6rem", borderRadius: "7px" }}>
              ⚠️ {money(remainingAdvance)} of advance is still left — it will be adjusted next month.
            </p>
          )}

          {/* Last-day explanation, kept simple */}
          {lastDayPendingProjection && (
            <div
              style={{
                fontSize: "0.73rem",
                padding: "0.55rem 0.7rem",
                background: "rgba(168,85,247,0.07)",
                border: "1px dashed rgba(168,85,247,0.35)",
                borderRadius: "9px",
                color: "var(--text-muted)",
                lineHeight: 1.6,
              }}
            >
              <div style={{ color: "#c084fc", fontWeight: 900, marginBottom: "0.2rem" }}>
                ⏳ Today is the last day of the month
              </div>
              <div>
                • If {isStaff ? "you work" : "the employee works"} today, gross pay becomes{" "}
                <strong style={{ color: "#38bdf8" }}>{money(workGross)}</strong>.
              </div>
              <div>
                • If {isStaff ? "you take" : "the employee takes"} today off, gross pay becomes{" "}
                <strong style={{ color: "#38bdf8" }}>{money(leaveGross)}</strong>.
              </div>
              <div style={{ fontSize: "0.68rem", marginTop: "0.2rem", color: "rgba(255,255,255,0.45)" }}>
                ℹ️ Unused free leaves are added to pay only after today&apos;s shift starts.
              </div>
            </div>
          )}
        </div>
      </StepCard>
    </div>
  );
}
