"use client";

interface AdvanceTargetMonthFieldProps {
  targetMonthYear: string;
  onChange: (month: string) => void;
}

function monthValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

export default function AdvanceTargetMonthField({
  targetMonthYear,
  onChange,
}: AdvanceTargetMonthFieldProps) {
  const currentDate = new Date();
  const currentMonth = monthValue(currentDate);
  const previousDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() - 1,
    1
  );
  const previousMonth = monthValue(previousDate);
  const selectedStyle = {
    background: "var(--brand-primary)",
    borderColor: "var(--brand-primary)",
    color: "var(--text-on-primary)",
  };
  const unselectedStyle = {
    background: "var(--glass-hover)",
    borderColor: "var(--glass-border)",
    color: "var(--text-muted)",
  };

  return (
    <div>
      <label
        htmlFor="advance-target-month"
        style={{
          display: "block",
          marginBottom: "0.5rem",
          color: "var(--text-muted)",
          fontSize: "0.8rem",
          fontWeight: 700,
        }}
      >
        Deduct from payslip month
      </label>
      <div style={{ display: "flex", gap: "0.6rem", marginBottom: "0.6rem" }}>
        <button
          type="button"
          aria-pressed={targetMonthYear === previousMonth}
          onClick={() => onChange(previousMonth)}
          style={{
            ...unselectedStyle,
            ...(targetMonthYear === previousMonth ? selectedStyle : {}),
            flex: 1,
            minHeight: "52px",
            padding: "0.5rem",
            border: "1px solid",
            borderRadius: "10px",
            cursor: "pointer",
            fontSize: "0.85rem",
            fontWeight: 700,
          }}
        >
          Previous month
          <span style={{ display: "block", marginTop: "0.15rem", fontWeight: 500 }}>
            {monthLabel(previousMonth)}
          </span>
        </button>
        <button
          type="button"
          aria-pressed={targetMonthYear === currentMonth}
          onClick={() => onChange(currentMonth)}
          style={{
            ...unselectedStyle,
            ...(targetMonthYear === currentMonth ? selectedStyle : {}),
            flex: 1,
            minHeight: "52px",
            padding: "0.5rem",
            border: "1px solid",
            borderRadius: "10px",
            cursor: "pointer",
            fontSize: "0.85rem",
            fontWeight: 700,
          }}
        >
          Current month
          <span style={{ display: "block", marginTop: "0.15rem", fontWeight: 500 }}>
            {monthLabel(currentMonth)}
          </span>
        </button>
      </div>
      <input
        id="advance-target-month"
        type="month"
        className="input-modern"
        value={targetMonthYear}
        onChange={(event) => onChange(event.target.value)}
      />
      <p style={{ marginTop: "0.4rem", color: "var(--text-muted)", fontSize: "0.78rem" }}>
        Leave blank to use the month the advance was issued.
      </p>
    </div>
  );
}
