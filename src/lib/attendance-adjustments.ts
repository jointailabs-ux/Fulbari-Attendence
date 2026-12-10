type AttendanceEntry = {
  shiftDate: Date;
  state: string;
};

type AttendanceAdjustmentEntry = {
  shiftDate: Date;
  status: "PRESENT" | "HALF_DAY" | "ABSENT";
};

export function getAdjustedAttendanceDates(
  attendances: readonly AttendanceEntry[],
  adjustments: readonly AttendanceAdjustmentEntry[]
): Set<string> {
  const attendedDates = new Set(
    attendances
      .filter(attendance => attendance.state !== "NOT_STARTED")
      .map(attendance => attendance.shiftDate.toISOString().slice(0, 10))
  );

  adjustments.forEach(adjustment => {
    const date = adjustment.shiftDate.toISOString().slice(0, 10);
    if (adjustment.status === "PRESENT" || adjustment.status === "HALF_DAY") attendedDates.add(date);
    else attendedDates.delete(date);
  });

  return attendedDates;
}

export function getHalfDayAttendanceDates(
  adjustments: readonly AttendanceAdjustmentEntry[]
): Set<string> {
  const halfDays = new Set<string>();
  adjustments.forEach(adjustment => {
    if (adjustment.status === "HALF_DAY") {
      halfDays.add(adjustment.shiftDate.toISOString().slice(0, 10));
    }
  });
  return halfDays;
}
