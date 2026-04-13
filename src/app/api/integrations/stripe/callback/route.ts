import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Handle Stripe Connect OAuth callback
// Exchanges the authorization code for an access token
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      console.error('Stripe OAuth error:', error);
      return Response.json(
        { error: `Stripe OAuth failed: ${error}` },
        { status: 400 }
      );
    }

    if (!code) {
      return Response.json(
        { error: 'Missing authorization code' },
        { status: 400 }
      );
    }

    // In production, exchange code for access token:
    // POST https://connect.stripe.com/oauth/token
    // { client_secret: STRIPE_SECRET_KEY, code, grant_type: 'authorization_code' }
    //
    // For demo purposes, simulate the token exchange:
    const simulatedAccessToken = `sk_live_ENCRYPTED_${Date.now()}`;
    const simulatedStripeUserId = `acct_${Math.random().toString(36).substring(2, 14)}`;

    // Find or create the demo organization
    let org = await db.organization.findFirst();
    if (!org) {
      org = await db.organization.create({
        data: {
          name: 'Demo Organization',
        },
      });
    }

    // Store the integration with encrypted token
    // SECURITY NOTE: In production, use Supabase Vault:
    // const secret = await supabase.vault.createSecret({ name: `stripe_${org.id}`, secret: accessToken });
    // Then store the secret ID in encrypted_access_token, not the raw token.
    const existingIntegration = await db.integration.findFirst({
      where: { orgId: org.id, provider: 'stripe' },
    });

    if (existingIntegration) {
      // Update existing integration
      await db.integration.update({
        where: { id: existingIntegration.id },
        data: {
          encryptedAccessToken: simulatedAccessToken,
          metadata: JSON.stringify({
            stripe_account_id: simulatedStripeUserId,
            scope: 'read_only',
          }),
          status: 'active',
          lastSyncedAt: new Date(),
        },
      });
    } else {
      // Create new integration
      await db.integration.create({
        data: {
          orgId: org.id,
          provider: 'stripe',
          encryptedAccessToken: simulatedAccessToken,
          metadata: JSON.stringify({
            stripe_account_id: simulatedStripeUserId,
            scope: 'read_only',
          }),
          status: 'active',
          lastSyncedAt: new Date(),
        },
      });
    }

    // In production, redirect to dashboard with success message
    // For demo, return JSON
    return Response.json({
      success: true,
      orgId: org.id,
      message: 'Stripe connected successfully',
      stripeUserId: simulatedStripeUserId,
      demo: true,
    });
  } catch (error) {
    console.error('Stripe callback error:', error);
    return Response.json(
      { error: 'Failed to complete Stripe Connect' },
      { status: 500 }
    );
  }
}
