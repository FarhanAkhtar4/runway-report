import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Dashboard summary endpoint — returns everything the frontend needs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgIdParam = searchParams.get('orgId');

    // If "demo", find the first org; otherwise use the provided ID
    let orgId = orgIdParam;
    if (!orgId || orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json(
          { error: 'No organization found. Seed demo data first.' },
          { status: 404 }
        );
      }
      orgId = firstOrg.id;
    }

    // Fetch organization
    const organization = await db.organization.findUnique({
      where: { id: orgId },
    });

    if (!organization) {
      return Response.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Fetch recent snapshots (last 12 weeks)
    const snapshots = await db.financialSnapshot.findMany({
      where: { orgId },
      orderBy: { date: 'desc' },
      take: 13, // current + 12 previous for trend calc
    });

    const recentSnapshots = snapshots.slice(0, 12);
    const latestSnapshot = snapshots[0] || null;
    const previousSnapshot = snapshots[1] || null;

    // Calculate trends (strict math, no AI)
    let mrrTrend: number | null = null;
    let subscriptionTrend: number | null = null;

    if (latestSnapshot && previousSnapshot) {
      if (previousSnapshot.mrr > 0) {
        mrrTrend = Math.round(
          ((latestSnapshot.mrr - previousSnapshot.mrr) / previousSnapshot.mrr) * 100 * 10
        ) / 10;
      }
      if (previousSnapshot.activeSubscriptions > 0) {
        subscriptionTrend = Math.round(
          ((latestSnapshot.activeSubscriptions - previousSnapshot.activeSubscriptions) /
            previousSnapshot.activeSubscriptions) *
            100 * 10
        ) / 10;
      }
    }

    // Fetch latest brief with snapshot info
    const latestBrief = await db.weeklyBrief.findFirst({
      where: { orgId },
      orderBy: { createdAt: 'desc' },
      include: {
        snapshot: {
          select: {
            date: true,
            mrr: true,
            runwayMonths: true,
          },
        },
      },
    });

    return Response.json({
      organization,
      latestSnapshot,
      previousSnapshot,
      mrrTrend,
      subscriptionTrend,
      recentSnapshots: recentSnapshots.reverse(), // oldest first for charts
      latestBrief,
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return Response.json(
      { error: 'Failed to load dashboard data' },
      { status: 500 }
    );
  }
}
