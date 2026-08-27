import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

// ─── GET /api/subscription/status ────────────────────────────────────────────
// Currently just reports admin status (used to show/hide Trade Setups admin
// controls). Premium/Razorpay is removed for now — pending business KYC —
// this route is kept under its existing name/shape so it's a small diff to
// re-add premium fields later rather than renaming things back and forth.

export async function GET() {
  try {
    const user = await requireAuth();
    if (!user.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { id: user.id },
      select: { isAdmin: true },
    });

    if (!dbUser) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      success: true,
      data: { isAdmin: dbUser.isAdmin },
    });
  } catch {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
}
