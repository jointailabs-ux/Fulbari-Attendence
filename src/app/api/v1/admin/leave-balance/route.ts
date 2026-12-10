import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { staffId, monthYear, earnedLeaves } = body;
    if (typeof staffId !== "string" || !staffId) {
      return NextResponse.json({ error: "Staff member is required" }, { status: 400 });
    }
    if (typeof monthYear !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(monthYear)) {
      return NextResponse.json({ error: "Month must use YYYY-MM format" }, { status: 400 });
    }
    if (earnedLeaves !== null && (!Number.isInteger(earnedLeaves) || earnedLeaves < 0 || earnedLeaves > 4)) {
      return NextResponse.json({ error: "Leave earned must be a whole number from 0 to 4" }, { status: 400 });
    }
    if (body.reason !== undefined && body.reason !== null && typeof body.reason !== "string") {
      return NextResponse.json({ error: "Reason must be text" }, { status: 400 });
    }
    const reason = typeof body.reason === "string" ? body.reason.trim() || null : null;
    if (reason && reason.length > 250) {
      return NextResponse.json({ error: "Reason must be 250 characters or fewer" }, { status: 400 });
    }

    const config = await prisma.systemConfig.findUnique({
      where: { id: "default" },
      select: { adminPin: true }
    });
    const expectedAdminPin = config?.adminPin || process.env.ADMIN_PIN || "999999";
    if (typeof body.adminPin !== "string" || body.adminPin !== expectedAdminPin) {
      return NextResponse.json({ error: "Incorrect Admin PIN" }, { status: 401 });
    }

    const staff = await prisma.staffProfile.findUnique({
      where: { id: staffId },
      select: { id: true }
    });
    if (!staff) {
      return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    }

    const result = await prisma.$transaction(async tx => {
      const releasedPayroll = await tx.payrollRecord.findFirst({
        where: { staffId, monthYear },
        select: { id: true }
      });
      if (releasedPayroll) return { released: true as const };

      const uniqueKey = { staffId_monthYear: { staffId, monthYear } };
      const existing = await tx.leaveBalanceAdjustment.findUnique({ where: uniqueKey });

      if (earnedLeaves === null) {
        if (!existing) return { adjustment: null };
        await tx.leaveBalanceAdjustment.delete({ where: uniqueKey });
        await tx.auditLog.create({
          data: {
            action: "LEAVE_BALANCE_OVERRIDE_CLEARED",
            entityType: "LeaveBalanceAdjustment",
            entityId: existing.id,
            oldValue: JSON.stringify(existing),
            performedBy: "Admin"
          }
        });
        return { adjustment: null };
      }

      if (existing && existing.earnedLeaves === earnedLeaves && existing.reason === reason) {
        return { adjustment: existing };
      }

      const adjustment = await tx.leaveBalanceAdjustment.upsert({
        where: uniqueKey,
        create: { staffId, monthYear, earnedLeaves, reason, performedBy: "Admin" },
        update: { earnedLeaves, reason, performedBy: "Admin" }
      });
      await tx.auditLog.create({
        data: {
          action: existing ? "LEAVE_BALANCE_OVERRIDE_UPDATED" : "LEAVE_BALANCE_OVERRIDE_CREATED",
          entityType: "LeaveBalanceAdjustment",
          entityId: adjustment.id,
          oldValue: existing ? JSON.stringify(existing) : null,
          newValue: JSON.stringify(adjustment),
          performedBy: "Admin"
        }
      });
      return { adjustment };
    });

    if ("released" in result) {
      return NextResponse.json({ error: "This month's payroll is already released and cannot be changed." }, { status: 409 });
    }

    return NextResponse.json({ success: true, adjustment: result.adjustment });
  } catch (error) {
    console.error("Leave balance adjustment error:", error);
    return NextResponse.json({ error: "Failed to update leave balance" }, { status: 500 });
  }
}
