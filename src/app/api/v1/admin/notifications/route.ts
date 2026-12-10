import { NextResponse } from "next/server";
import prisma from "../../../../../lib/prisma";

export const dynamic = "force-dynamic";

interface NotificationItem {
  id: string;
  type: "ATTENDANCE" | "BREAK" | "ADVANCE" | "LEAVE" | "PAYROLL" | "AUDIT";
  title: string;
  detail: string;
  time: string;
  href: string;
}

export async function GET() {
  try {
    const [attendances, advances, leaveRequests, payrolls, audits] = await Promise.all([
      prisma.attendanceRecord.findMany({
        take: 15,
        orderBy: { updatedAt: "desc" },
        include: {
          staff: { select: { name: true, slot: { select: { name: true } } } },
          breaks: { orderBy: { startTime: "desc" }, take: 2 },
        },
      }),
      prisma.advance.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { staff: { select: { name: true } } },
      }),
      prisma.leaveRequest.findMany({
        take: 10,
        orderBy: { updatedAt: "desc" },
        include: { staff: { select: { name: true } } },
      }),
      prisma.payrollRecord.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { staff: { select: { name: true } } },
      }),
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const items: NotificationItem[] = [];

    attendances.forEach((att) => {
      const name = att.staff?.name || "Staff";
      if (att.endTime) {
        items.push({
          id: `att-end-${att.id}`,
          type: "ATTENDANCE",
          title: `${name} clocked out`,
          detail: att.staff?.slot?.name ? `${att.staff.slot.name} · Shift ended` : "Shift ended",
          time: att.endTime.toISOString(),
          href: "/admin/attendance",
        });
      }
      if (att.breaks && att.breaks.length > 0) {
        const latestBreak = att.breaks[0];
        if (latestBreak.endTime) {
          items.push({
            id: `brk-end-${latestBreak.id}`,
            type: "BREAK",
            title: `${name} resumed from break`,
            detail: "Break ended",
            time: latestBreak.endTime.toISOString(),
            href: "/admin/attendance",
          });
        } else {
          items.push({
            id: `brk-start-${latestBreak.id}`,
            type: "BREAK",
            title: `${name} went on break`,
            detail: "Currently on break",
            time: latestBreak.startTime.toISOString(),
            href: "/admin/attendance",
          });
        }
      }
      if (att.startTime) {
        items.push({
          id: `att-start-${att.id}`,
          type: "ATTENDANCE",
          title: `${name} clocked in`,
          detail: att.staff?.slot?.name ? `${att.staff.slot.name} · Shift started` : "Shift started",
          time: att.startTime.toISOString(),
          href: "/admin/attendance",
        });
      }
    });

    advances.forEach((adv) => {
      items.push({
        id: `adv-${adv.id}`,
        type: "ADVANCE",
        title: `Advance ₹${adv.amount.toLocaleString("en-IN")} · ${adv.staff?.name || "Staff"}`,
        detail: adv.status === "DEDUCTED" ? "Settled in payroll" : "Pending advance logged",
        time: adv.createdAt.toISOString(),
        href: "/admin/advance",
      });
    });

    leaveRequests.forEach((lr) => {
      items.push({
        id: `leave-${lr.id}`,
        type: "LEAVE",
        title: `Leave ${lr.status.toLowerCase()} · ${lr.staff?.name || "Staff"}`,
        detail: `${lr.type} leave (${lr.reason || "No reason"})`,
        time: lr.updatedAt.toISOString(),
        href: "/admin/leaves",
      });
    });

    payrolls.forEach((pr) => {
      items.push({
        id: `pay-${pr.id}`,
        type: "PAYROLL",
        title: `Payroll released · ${pr.staff?.name || "Staff"}`,
        detail: `₹${pr.finalPayable.toLocaleString("en-IN")} for ${pr.monthYear}`,
        time: pr.createdAt.toISOString(),
        href: "/admin/payroll",
      });
    });

    audits.forEach((au) => {
      items.push({
        id: `audit-${au.id}`,
        type: "AUDIT",
        title: au.action.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()),
        detail: `By ${au.performedBy || "Admin"}`,
        time: au.createdAt.toISOString(),
        href: "/admin/attendance",
      });
    });

    items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return NextResponse.json({ notifications: items.slice(0, 30) });
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return NextResponse.json({ notifications: [] });
  }
}
