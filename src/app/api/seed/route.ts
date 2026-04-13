import { db } from '@/lib/db';

// Seed demo data for Runway Report
export async function GET() {
  try {
    // Clean existing data (reverse dependency order)
    await db.weeklyBrief.deleteMany();
    await db.financialSnapshot.deleteMany();
    await db.settings.deleteMany();
    await db.integration.deleteMany();
    await db.organization.deleteMany();

    // Create organization
    const org = await db.organization.create({
      data: {
        name: 'Acme SaaS Inc.',
        stripeCustomerId: 'cus_demo_acme_saas',
      },
    });

    // Create Stripe integration
    const integration = await db.integration.create({
      data: {
        orgId: org.id,
        provider: 'stripe',
        encryptedAccessToken: 'sk_test_ENCRYPTED_DEMO_TOKEN_VAULT_STORED',
        metadata: JSON.stringify({
          stripe_account_id: 'acct_demo_12345',
          stripe_user_id: 'acct_demo_user_67890',
          scope: 'read_only',
        }),
        status: 'active',
        lastSyncedAt: new Date(),
      },
    });

    // Generate 12 weeks of realistic financial snapshots
    const snapshots = [];
    const now = new Date();

    // Base metrics for a growing SaaS
    const baseMrr = 45200;
    const baseSubs = 180;
    const baseCash = 385000;
    const baseBurn = 48000;

    for (let i = 11; i >= 0; i--) {
      const weekEnding = new Date(now);
      weekEnding.setDate(weekEnding.getDate() - i * 7);
      const dateStr = weekEnding.toISOString().split('T')[0];

      // Growth factors with some randomness (seeded for consistency)
      const weekIndex = 11 - i; // 0 = oldest, 11 = newest
      const growthFactor = 1 + weekIndex * 0.028; // ~2.8% weekly growth
      const noiseFactor = 1 + (Math.sin(weekIndex * 2.7) * 0.03); // deterministic "noise"

      const mrr = Math.round(baseMrr * growthFactor * noiseFactor);
      const activeSubscriptions = Math.round(baseSubs * growthFactor * noiseFactor);
      const churnedSubscriptions = Math.max(2, Math.round(3 + Math.sin(weekIndex * 1.5) * 3 + weekIndex * 0.3));
      const newTrials = Math.max(5, Math.round(8 + Math.sin(weekIndex * 0.8) * 5 + weekIndex * 0.7));
      
      // Cash decreases slightly over time (burn > revenue growth)
      const cashBalance = Math.round(baseCash - weekIndex * 2200 + Math.sin(weekIndex * 1.2) * 5000);
      
      // Burn rate slowly increasing as company grows
      const burnRateCalculated = Math.round(baseBurn + weekIndex * 650 + Math.sin(weekIndex * 2.1) * 2000);
      
      // Runway = cash / burn_rate (strict math, no AI)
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
          failed_payments: Math.max(0, Math.round(1 + Math.sin(weekIndex * 3) * 2)),
          outstanding_invoices: Math.round(mrr * 0.08),
        },
        sync_timestamp: weekEnding.toISOString(),
        source: 'stripe_api_v1',
      });

      const snapshot = await db.financialSnapshot.create({
        data: {
          orgId: org.id,
          date: dateStr,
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

      snapshots.push(snapshot);
    }

    // Create 4 weekly briefs for the most recent 4 snapshots
    const briefSummaries = [
      `• MRR hit $${(snapshots[11].mrr / 1000).toFixed(1)}K — up from last week. The Pro plan is pulling weight.\n• Churn ticked up to ${snapshots[11].churnedSubscriptions} subs. Two were enterprise — dig into why.\n• Cash at $${(snapshots[11].cashBalance / 1000).toFixed(0)}K with $${(snapshots[11].burnRateCalculated / 1000).toFixed(0)}K burn gives you ${snapshots[11].runwayMonths.toFixed(1)} months. Solid but not comfortable.\n• Action: Review those enterprise churns. Each one costs ~$500/mo.`,
      `• MRR growing steadily at $${(snapshots[10].mrr / 1000).toFixed(1)}K. Starter plan conversions are up.\n• ${snapshots[10].newTrials} new trials this week — best in 3 weeks.\n• Burn rate at $${(snapshots[10].burnRateCalculated / 1000).toFixed(0)}K. Watch the infra spend — it crept up $2K.\n• Runway at ${snapshots[10].runwayMonths.toFixed(1)} months. No panic, but no room for splurging either.`,
      `• Revenue plateau warning: MRR flat at $${(snapshots[9].mrr / 1000).toFixed(1)}K. Growth slowed this week.\n• Churn spiked to ${snapshots[9].churnedSubscriptions} — mostly Starter plan price sensitivity.\n• Cash position stable at $${(snapshots[9].cashBalance / 1000).toFixed(0)}K.\n• Action: Consider a retention campaign for Starter users before they downgrade to free.`,
      `• MRR at $${(snapshots[8].mrr / 1000).toFixed(1)}K — steady climb continues.\n• ${snapshots[8].newTrials} new trials. Funnel is healthy.\n• Burn rate crept to $${(snapshots[8].burnRateCalculated / 1000).toFixed(0)}K. That new hire is showing in the numbers.\n• Runway at ${snapshots[8].runwayMonths.toFixed(1)} months. You're in the green zone but keep an eye on burn acceleration.`,
    ];

    for (let i = 0; i < 4; i++) {
      const snapshotIndex = 8 + i;
      await db.weeklyBrief.create({
        data: {
          orgId: org.id,
          snapshotId: snapshots[snapshotIndex].id,
          aiGeneratedSummary: briefSummaries[i],
          status: i < 3 ? 'sent' : 'draft',
          sentAt: i < 3 ? new Date(Date.now() - (3 - i) * 7 * 24 * 60 * 60 * 1000) : null,
        },
      });
    }

    // Create default settings
    await db.settings.upsert({
      where: { orgId: org.id },
      update: { orgName: org.name },
      create: { orgId: org.id, orgName: org.name },
    });

    return Response.json({
      success: true,
      orgId: org.id,
      message: 'Demo data seeded successfully',
      stats: {
        organization: 1,
        integrations: 1,
        snapshots: 12,
        briefs: 4,
        settings: 1,
      },
    });
  } catch (error) {
    console.error('Seed error:', error);
    return Response.json(
      { error: 'Failed to seed demo data', details: String(error) },
      { status: 500 }
    );
  }
}
