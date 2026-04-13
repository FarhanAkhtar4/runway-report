import { NextRequest, NextResponse } from 'next/server';

// Initiate Stripe Connect OAuth flow
// In production, this would redirect to Stripe's OAuth page
export async function GET() {
  try {
    const clientId = process.env.STRIPE_CLIENT_ID || 'ca_demo_client_id';
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const redirectUri = `${baseUrl}/api/integrations/stripe/callback`;

    // Stripe Connect Standard OAuth URL
    const stripeOAuthUrl = new URL('https://connect.stripe.com/oauth/authorize');
    stripeOAuthUrl.searchParams.set('response_type', 'code');
    stripeOAuthUrl.searchParams.set('client_id', clientId);
    stripeOAuthUrl.searchParams.set('scope', 'read_only');
    stripeOAuthUrl.searchParams.set('redirect_uri', redirectUri);

    // In demo mode, return the URL as JSON
    // In production, you would redirect: NextResponse.redirect(stripeOAuthUrl.toString())
    return Response.json({
      url: stripeOAuthUrl.toString(),
      demo: true,
      message: 'In production, this would redirect to Stripe OAuth. Demo mode returns the URL.',
    });
  } catch (error) {
    console.error('Stripe connect error:', error);
    return Response.json(
      { error: 'Failed to initiate Stripe Connect' },
      { status: 500 }
    );
  }
}
