import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Get organization details
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgIdParam = searchParams.get('orgId');

    let orgId = orgIdParam;
    if (!orgId || orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json(
          { error: 'No organization found' },
          { status: 404 }
        );
      }
      orgId = firstOrg.id;
    }

    const organization = await db.organization.findUnique({
      where: { id: orgId },
    });

    if (!organization) {
      return Response.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    return Response.json({ organization });
  } catch (error) {
    console.error('Organization API error:', error);
    return Response.json(
      { error: 'Failed to load organization' },
      { status: 500 }
    );
  }
}
