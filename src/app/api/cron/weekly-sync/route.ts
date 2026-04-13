import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// Weekly sync job — secured by CRON_SECRET header
// Iterates through all active Stripe integrations, fetches data,
// calculates financial metrics (strict math, no AI), and saves snapshots
export async function POST(request: NextRequest) {
  try {
    // Verify CRON_SECRET for security
    const cronSecret = request.headers.get('x-cron-secret') || 
                       request.headers.get('authorization');
    const expectedSecret = process.env.CRON_SECRET || 'demo_cron_secret';

    if (cronSecret !== expectedSecret && cronSecret !== `Bearer ${expectedSecret}`) {
      // In demo mode, allow requests without secret for easier testing
      if (process.env.NODE_ENV === 'production') {
        return Response.json(
          { error: 'Unauthorized: Invalid or missing CRON_SECRET' },
          { status: 401 }
        );
      }
    }

    // Find all active Stripe integrations
    const integrations = await db.integration.findMany({
      where: {
        provider: 'stripe',
        status: 'active',
      },
      include: {
        organization: true,
      },
    });

    if (integrations.length === 0) {
      return Response.json({
        synced: 0,
        errors: [],
        message: 'No active Stripe integrations found',
      });
    }

    const errors: string[] = [];
    let synced = 0;

    for (const integration of integrations) {
      try {
        const orgId = integration.orgId;

        // In production, fetch real data from Stripe API:
        // const stripe = new Stripe(decrypt(integration.encryptedAccessToken));
        // const subscriptions = await stripe.subscriptions.list({ status: 'all' });
        // const invoices = await stripe.invoices.list({ created: { gte: thirtyDaysAgo } });
        //
        // For demo, simulate realistic weekly data based on previous snapshot:

        const lastSnapshot = await db.financialSnapshot.findFirst({
          where: { orgId },
          orderBy: { date: 'desc' },
        });

        const now = new Date();
        const weekEnding = now.toISOString().split('T')[0];

        // Simulate financial data with slight variations
        // MATH LOGIC — No AI allowed here
        const baseMrr = lastSnapshot?.mrr || 45000;
        const baseSubs = lastSnapshot?.activeSubscriptions || 180;
        const baseCash = lastSnapshot?.cashBalance || 380000;
        const baseBurn = lastSnapshot?.burnRateCalculated || 48000;

        // Small weekly growth with natural variance
        const growthRate = 1 + (Math.random() * 0.04 + 0.01); // 1-5% growth
        const churnRate = Math.random() * 0.02 + 0.01; // 1-3% churn

        const mrr = Math.round(baseMrr * growthRate);
        const churnedSubscriptions = Math.max(1, Math.round(baseSubs * churnRate));
        const newTrials = Math.max(3, Math.round(churnedSubscriptions * 2.5 + Math.random() * 5));
        const activeSubscriptions = Math.round(baseSubs - churnedSubscriptions + newTrials);

        // Cash and burn calculations
        const cashInflow = Math.round(mrr * 0.95); // 95% collection rate
        const cashOutflow = Math.round(baseBurn + (Math.random() * 4000 - 2000)); // variance
        const cashBalance = Math.round(baseCash + cashInflow - cashOutflow);

        const burnRateCalculated = Math.round(cashOutflow);

        // RUNWAY = cash_balance / burn_rate (strict deterministic math)
        const runwayMonths = burnRateCalculated > 0
          ? Math.round((cashBalance / burnRateCalculated) * 10) / 10
          : 99.9;

        const rawData = JSON.stringify({
          stripe_summary: {
            total_subscriptions: activeSubscriptions,
            active_subscriptions: activeSubscriptions - churnedSubscriptions,
            canceled_this_week: churnedSubscriptions,
            new_trials_this_week: newTrials,
            mrr_breakdown: {
              starter: Math.round(mrr * 0.35),
              pro: Math.round(mrr * 0.45),
              enterprise: Math.round(mrr * 0.20),
            },
            failed_payments: Math.max(0, Math.round(Math.random() * 3)),
            outstanding_invoices: Math.round(mrr * 0.06 + Math.random() * 2000),
          },
          cash_flow: {
            inflow: cashInflow,
            outflow: cashOutflow,
            net: cashInflow - cashOutflow,
          },
          sync_timestamp: now.toISOString(),
          source: 'stripe_api_v1_simulated',
        });

        // Upsert snapshot (orgId + date is unique)
        await db.financialSnapshot.upsert({
          where: {
            orgId_date: { orgId, date: weekEnding },
          },
          update: {
            mrr,
            activeSubscriptions,
            churnedSubscriptions,
            newTrials,
            cashBalance,
            burnRateCalculated,
            runwayMonths,
            rawData,
          },
          create: {
            orgId,
            date: weekEnding,
            mrr,
            activeSubscriptions,
            churnedSubscriptions,
            newTrials,
            cashBalance,
            burnRateCalculated,
            runwayMonths,
            rawData,
          },
        });

        // Update integration's lastSyncedAt
        await db.integration.update({
          where: { id: integration.id },
          data: { lastSyncedAt: new Date() },
        });

        synced++;
      } catch (integrationError) {
        const errorMsg = `Failed to sync org ${integration.orgId}: ${String(integrationError)}`;
        console.error(errorMsg);
        errors.push(errorMsg);

        // Mark integration as errored
        await db.integration.update({
          where: { id: integration.id },
          data: { status: 'error' },
        }).catch(() => {}); // Don't fail if this update fails
      }
    }

    return Response.json({
      synced,
      errors,
      message: `Synced ${synced} of ${integrations.length} integrations`,
    });
  } catch (error) {
    console.error('Weekly sync error:', error);
    return Response.json(
      { error: 'Weekly sync failed', details: String(error) },
      { status: 500 }
    );
  }
}
