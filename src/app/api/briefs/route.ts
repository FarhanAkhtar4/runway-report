import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Get all weekly briefs for an org
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgIdParam = searchParams.get('orgId');

    let orgId = orgIdParam;
    if (!orgId || orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json({ briefs: [] }, { status: 200 });
      }
      orgId = firstOrg.id;
    }

    const briefs = await db.weeklyBrief.findMany({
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

    return Response.json({ briefs });
  } catch (error) {
    console.error('Briefs API error:', error);
    return Response.json(
      { error: 'Failed to load briefs' },
      { status: 500 }
    );
  }
}
