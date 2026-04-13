import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Get all financial snapshots for an org
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgIdParam = searchParams.get('orgId');

    let orgId = orgIdParam;
    if (!orgId || orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json({ snapshots: [] }, { status: 200 });
      }
      orgId = firstOrg.id;
    }

    const snapshots = await db.financialSnapshot.findMany({
      where: { orgId },
      orderBy: { date: 'desc' },
    });

    return Response.json({ snapshots });
  } catch (error) {
    console.error('Snapshots API error:', error);
    return Response.json(
      { error: 'Failed to load snapshots' },
      { status: 500 }
    );
  }
}
