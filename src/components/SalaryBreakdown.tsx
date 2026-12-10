"use client";

import styles from "./SalaryBreakdown.module.css";
import type { ReactNode } from "react";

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
  workedGross: number;
  freeLeaves: number;
  automaticFreeLeaves?: number;
  leaveBalanceAdjustment?: { reason: string | null } | null;
  weeklyFreeLeaveBreakdown: WeeklyLeaveRow[];
  rawAbsentDays: number;
  normalAbsences: number;
  satCount: number;
  sunCount: number;
  occCount: number;
  countedAbsenceDays: number;
  freeLeavesUsed: number;
  uncoveredAbsences: number;
  freeLeaveAmount: number;
  unusedFreeLeaves: number;
  unusedLeaveAmount: number;
  potentialUnusedLeaveAmount: number;
  showUnusedLeavePay: boolean;
  absenceCutAmount: number;
  absentBreakdown?: AbsenceDetailRow[];
  grossEarned: number;
  advanceDebt: number;
  advanceDeducted: number;
  remainingAdvance: number;
  advanceDetails?: AdvanceDetailRow[];
  pfAmount?: number;
  netPayable: number;
  todayShiftStatus?: TodayShiftInfo | null;
}

const money = (value: number) =>
  `${value < 0 ? "-" : ""}₹${Math.abs(Number(value) || 0).toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

const count = (value: number) =>
  Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, "");

function Section({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.stepBadge}>{step}</span>
        <h3 className={styles.sectionTitle}>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Line({
  label,
  detail,
  value,
  tone = "default",
}: {
  label: string;
  detail?: string;
  value: string;
  tone?: "default" | "positive" | "negative";
}) {
  return (
    <div className={styles.line}>
      <div className={styles.lineText}>
        <span className={styles.lineLabel}>{label}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </div>
      <strong className={`${styles.lineValue} ${styles[tone]}`}>{value}</strong>
    </div>
  );
}

function absentDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function SalaryBreakdown({
  viewer,
  showSummary = false,
  monthlySalary,
  totalDays,
  daysElapsed,
  isMonthCompleted,
  daysPresent,
  dailyWage,
  workedGross,
  freeLeaves,
  automaticFreeLeaves = freeLeaves,
  leaveBalanceAdjustment = null,
  weeklyFreeLeaveBreakdown,
  rawAbsentDays,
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
}: SalaryBreakdownProps) {
  const weekRows = weeklyFreeLeaveBreakdown ?? [];
  const lastDayPending =
    todayShiftStatus?.isLastDay && !showUnusedLeavePay && !todayShiftStatus.shiftStarted;

  return (
    <div className={styles.breakdown}>
      {showSummary && (
        <div className={styles.summary}>
          <div className={styles.summaryItem}>
            <span>Worked</span>
            <strong>{count(daysPresent)} days</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>Leave earned</span>
            <strong>{count(freeLeaves)} of 4</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>{viewer === "staff" ? "You receive" : "To pay"}</span>
            <strong>{money(netPayable)}</strong>
          </div>
        </div>
      )}

      <div className={styles.rate}>
        <div>
          <span className={styles.eyebrow}>1 · Daily pay rate</span>
          <strong className={styles.rateValue}>{money(dailyWage)} / day</strong>
        </div>
        <p>
          {money(monthlySalary)} ÷ {totalDays} days
          {!isMonthCompleted && ` · ${daysElapsed}d elapsed`}
        </p>
      </div>

      <Section step={2} title="Pay calculation">
        <Line
          label={`⚡ Days worked (${count(daysPresent)})`}
          detail={`${count(daysPresent)} × ${money(dailyWage)}`}
          value={`+ ${money(workedGross)}`}
          tone="positive"
        />
        {freeLeaveAmount > 0 && (
          <Line
            label={`🎁 Earned leave used (${count(freeLeavesUsed)} days)`}
            detail={`${count(freeLeavesUsed)} × ${money(dailyWage)}`}
            value={`+ ${money(freeLeaveAmount)}`}
            tone="positive"
          />
        )}
        {unusedLeaveAmount > 0 && (
          <Line
            label={`🌟 Unused leave paid (${count(unusedFreeLeaves)} days)`}
            detail={`${count(unusedFreeLeaves)} × ${money(dailyWage)}`}
            value={`+ ${money(unusedLeaveAmount)}`}
            tone="positive"
          />
        )}
        <Line
          label={`✂️ Extra absence (${count(uncoveredAbsences)} days)`}
          detail="Not covered by earned leave"
          value={absenceCutAmount > 0 ? `− ${money(absenceCutAmount)}` : money(0)}
          tone={absenceCutAmount > 0 ? "negative" : "default"}
        />
        <div className={styles.gross}>
          <span>= Gross pay earned</span>
          <strong>{money(grossEarned)}</strong>
        </div>
      </Section>

      <Section step={3} title="Leave and attendance">
        <div className={styles.leaveSummary}>
          <strong>{count(freeLeaves)} of 4 days earned</strong>
          <span>
            {count(rawAbsentDays)} absent {rawAbsentDays === 1 ? "day" : "days"}
            {countedAbsenceDays !== rawAbsentDays
              ? ` · counted as ${count(countedAbsenceDays)} leave days`
              : ""}
          </span>
        </div>

        {unusedFreeLeaves > 0 && unusedLeaveAmount === 0 && (
          <p className={styles.pending}>
            {count(unusedFreeLeaves)} unused {unusedFreeLeaves === 1 ? "day" : "days"} ·{" "}
            {money(potentialUnusedLeaveAmount)} paid at month-end
            {lastDayPending && todayShiftStatus?.shiftHours
              ? `, after the ${todayShiftStatus.shiftHours} shift starts`
              : ""}
          </p>
        )}

        {rawAbsentDays === 0 && <p className={styles.note}>No absent days counted.</p>}

        {leaveBalanceAdjustment ? (
          <p className={styles.note}>
            Set manually to {count(freeLeaves)} days (automatic: {count(automaticFreeLeaves)}).
            {leaveBalanceAdjustment.reason ? ` Note: ${leaveBalanceAdjustment.reason}` : ""}
          </p>
        ) : weekRows.length > 0 && (
          <details className={styles.details}>
            <summary>How leave was earned</summary>
            <p className={styles.note}>
              Work 6 days in a week to earn 1 paid leave, up to 4 per month.
            </p>
            <div className={styles.detailList}>
              {weekRows.map((week, index) => {
                const inProgress =
                  index === weekRows.length - 1 &&
                  !isMonthCompleted &&
                  week.daysInMonth < 7;
                return (
                  <div className={styles.detailLine} key={week.weekLabel}>
                    <span>
                      {week.weekLabel}: <strong>{week.daysWorked} of {week.daysInMonth}</strong> worked
                    </span>
                    <strong className={week.earned ? styles.pillEarned : inProgress ? styles.pillProgress : styles.pillMissed}>
                      {week.earned ? "✓ Earned" : inProgress ? "⏳ In progress" : "✕ Not earned"}
                    </strong>
                  </div>
                );
              })}
            </div>
          </details>
        )}

        {absentBreakdown.length > 0 && (
          <details className={styles.details}>
            <summary>Why these days were counted absent</summary>
            <p className={styles.note}>
              Normal days count as 1. Saturdays and Sundays count as 1.5. Occasion days use their set rate.
            </p>
            <div className={styles.detailList}>
              {absentBreakdown.map((absence) => {
                const reason =
                  absence.reason === "OCCASION"
                    ? absence.occasionName || "Occasion day"
                    : absence.reason === "SATURDAY" || absence.reason === "SUNDAY"
                      ? absence.dayName
                      : "Normal day";
                return (
                  <div className={styles.detailLine} key={absence.date}>
                    <span>{absentDate(absence.date)} · {reason}</span>
                    <strong className={styles.pillWeight}>{count(absence.weight)}× counted</strong>
                  </div>
                );
              })}
            </div>
          </details>
        )}
      </Section>

      <Section step={4} title="Final payout">
        <Line label="Gross pay earned" value={money(grossEarned)} />
        {advanceDebt > 0 && (
          <Line
            label="Advance repayment"
            detail={`${money(advanceDeducted)} of ${money(advanceDebt)}`}
            value={`− ${money(advanceDeducted)}`}
            tone="negative"
          />
        )}
        {pfAmount > 0 && (
          <Line
            label="PF deduction"
            value={`− ${money(pfAmount)}`}
            tone="negative"
          />
        )}
        {advanceDebt === 0 && pfAmount === 0 && (
          <div className={styles.zeroDeduction}>✓ No deductions this month</div>
        )}
        <div className={`${styles.final} violet-banner`}>
          <span>👛 {viewer === "staff" ? "You receive" : "Owner pays"}</span>
          <strong>{money(netPayable)}</strong>
        </div>
        {remainingAdvance > 0 && (
          <p className={styles.pending}>{money(remainingAdvance)} advance remains for next month.</p>
        )}
        {advanceDetails.length > 0 && (
          <details className={styles.details}>
            <summary>Advance details</summary>
            <div className={styles.detailList}>
              {advanceDetails.map((advance, index) => (
                <div className={styles.detailLine} key={advance.id || index}>
                  <span>
                    {advance.formattedDate}
                    {advance.targetMonthYear ? ` · for ${advance.targetMonthYear}` : ""}
                  </span>
                  <strong>{money(advance.amount)}</strong>
                </div>
              ))}
            </div>
          </details>
        )}
      </Section>
    </div>
  );
}
