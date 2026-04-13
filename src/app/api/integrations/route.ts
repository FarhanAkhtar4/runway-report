import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Get all integrations for an org
// IMPORTANT: Never expose encrypted_access_token to the client
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgIdParam = searchParams.get('orgId');

    let orgId = orgIdParam;
    if (!orgId || orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json({ integrations: [] }, { status: 200 });
      }
      orgId = firstOrg.id;
    }

    const integrations = await db.integration.findMany({
      where: { orgId },
      orderBy: { provider: 'asc' },
    });

    // SECURITY: Mask the encrypted access token before sending to client
    // Never expose raw tokens, even if encrypted
    const masked = integrations.map((integration) => ({
      ...integration,
      encryptedAccessToken: '••••••••••••', // Masked for security
    }));

    return Response.json({ integrations: masked });
  } catch (error) {
    console.error('Integrations API error:', error);
    return Response.json(
      { error: 'Failed to load integrations' },
      { status: 500 }
    );
  }
}
