import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/settings?orgId=demo
export async function GET(request: NextRequest) {
  try {
    const orgId = request.nextUrl.searchParams.get("orgId");
    if (!orgId) {
      return NextResponse.json({ error: "orgId required" }, { status: 400 });
    }

    // Try to find existing settings — first by orgId directly (if UUID), then by org lookup
    let settings = await db.settings.findUnique({ where: { orgId } });

    if (!settings) {
      // The orgId param might be "demo" rather than a real UUID — find the org
      const org = await db.organization.findFirst();
      if (org) {
        // Use upsert to avoid unique constraint violation on concurrent requests
        settings = await db.settings.upsert({
          where: { orgId: org.id },
          update: {},
          create: { orgId: org.id, orgName: org.name },
        });
      }
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PUT /api/settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, ...updates } = body;
    if (!orgId) {
      return NextResponse.json({ error: "orgId required" }, { status: 400 });
    }

    // Resolve real orgId if "demo" is passed
    let realOrgId = orgId;
    const existing = await db.settings.findUnique({ where: { orgId } });
    if (!existing) {
      const org = await db.organization.findFirst();
      if (org) realOrgId = org.id;
    }

    const settings = await db.settings.upsert({
      where: { orgId: realOrgId },
      update: updates,
      create: { orgId: realOrgId, ...updates },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Settings PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
