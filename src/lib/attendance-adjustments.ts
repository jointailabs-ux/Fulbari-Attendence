type AttendanceEntry = {
  shiftDate: Date;
  state: string;
};

type AttendanceAdjustmentEntry = {
  shiftDate: Date;
  status: "PRESENT" | "ABSENT";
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
    if (adjustment.status === "PRESENT") attendedDates.add(date);
    else attendedDates.delete(date);
  });

  return attendedDates;
}
