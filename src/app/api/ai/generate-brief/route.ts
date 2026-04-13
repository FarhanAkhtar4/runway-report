import { db } from '@/lib/db';
import { NextRequest } from 'next/server';

// AI Summarizer — generates a weekly financial brief using LLM
// This is the ONLY place AI touches the data — all math is done in weekly-sync
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orgId, snapshotId } = body;

    if (!orgId) {
      return Response.json(
        { error: 'orgId is required' },
        { status: 400 }
      );
    }

    // Find the org
    let targetOrgId = orgId;
    if (orgId === 'demo') {
      const firstOrg = await db.organization.findFirst();
      if (!firstOrg) {
        return Response.json({ error: 'No organization found' }, { status: 404 });
      }
      targetOrgId = firstOrg.id;
    }

    // Find the snapshot to generate the brief from
    let snapshot;
    if (snapshotId) {
      snapshot = await db.financialSnapshot.findUnique({
        where: { id: snapshotId },
      });
    }

    // If no snapshot specified, use the latest
    if (!snapshot) {
      snapshot = await db.financialSnapshot.findFirst({
        where: { orgId: targetOrgId },
        orderBy: { date: 'desc' },
      });
    }

    if (!snapshot) {
      return Response.json(
        { error: 'No financial snapshot found to generate brief from' },
        { status: 404 }
      );
    }

    // Get the previous snapshot for comparison
    const previousSnapshot = await db.financialSnapshot.findFirst({
      where: {
        orgId: targetOrgId,
        date: { lt: snapshot.date },
      },
      orderBy: { date: 'desc' },
    });

    // Build the financial data context for the AI
    const mrrChange = previousSnapshot
      ? `${((snapshot.mrr - previousSnapshot.mrr) / previousSnapshot.mrr * 100).toFixed(1)}%`
      : 'N/A';
    const subsChange = previousSnapshot
      ? `${snapshot.activeSubscriptions - previousSnapshot.activeSubscriptions}`
      : 'N/A';

    const financialContext = `
WEEK ENDING: ${snapshot.date}

KEY METRICS:
- MRR: $${snapshot.mrr.toLocaleString()} (${mrrChange} vs last week)
- Active Subscriptions: ${snapshot.activeSubscriptions} (${subsChange > 0 ? '+' : ''}${subsChange} vs last week)
- New Trials This Week: ${snapshot.newTrials}
- Churned Subscriptions: ${snapshot.churnedSubscriptions}
- Cash Balance: $${snapshot.cashBalance.toLocaleString()}
- Monthly Burn Rate: $${snapshot.burnRateCalculated.toLocaleString()}
- Runway: ${snapshot.runwayMonths.toFixed(1)} months

RAW DATA:
${snapshot.rawData}
`.trim();

    // Call the LLM via z-ai-web-dev-sdk
    let aiSummary: string;

    try {
      // Dynamic import to ensure this only runs on the server
      const ZAI = (await import('z-ai-web-dev-sdk')).default;
      const zai = await ZAI.create();

      const completion = await zai.chat.completions.create({
        messages: [
          {
            role: 'assistant',
            content: `You are a blunt, empathetic Fractional CFO for bootstrapped founders. You do not use jargon. You celebrate wins but ruthlessly point out cash leaks. Use bullet points. Max 150 words. Always include at least one actionable recommendation.`,
          },
          {
            role: 'user',
            content: `Here's this week's financial data. Give me your honest assessment:\n\n${financialContext}`,
          },
        ],
        thinking: { type: 'disabled' },
      });

      aiSummary = completion.choices[0]?.message?.content || '';

      if (!aiSummary || aiSummary.trim().length === 0) {
        throw new Error('Empty response from AI');
      }
    } catch (aiError) {
      console.error('AI generation error, using fallback:', aiError);

      // Fallback: generate a deterministic brief from the data
      const runwayStatus = snapshot.runwayMonths > 6 ? 'healthy' : snapshot.runwayMonths >= 3 ? 'caution' : 'critical';
      const runwayEmoji = snapshot.runwayMonths > 6 ? '🟢' : snapshot.runwayMonths >= 3 ? '🟡' : '🔴';

      aiSummary = `• MRR at $${(snapshot.mrr / 1000).toFixed(1)}K — ${mrrChange !== 'N/A' ? (mrrChange.startsWith('-') ? 'down' : 'up') + ' ' + mrrChange + ' WoW' : 'no prior data'}.\n• ${snapshot.activeSubscriptions} active subs, ${snapshot.newTrials} new trials, ${snapshot.churnedSubscriptions} churned.\n• Cash: $${(snapshot.cashBalance / 1000).toFixed(0)}K. Burn: $${(snapshot.burnRateCalculated / 1000).toFixed(0)}K/mo.\n• Runway: ${snapshot.runwayMonths.toFixed(1)} months ${runwayEmoji} (${runwayStatus}).\n• ${runwayStatus === 'healthy' ? 'Keep pushing growth — you have room to invest.' : runwayStatus === 'caution' ? 'Start tightening spend. Review non-essential costs this week.' : 'URGENT: Cut discretionary spend immediately. Focus on extending runway.'}`;
    }

    // Check if a brief already exists for this snapshot
    const existingBrief = await db.weeklyBrief.findFirst({
      where: { snapshotId: snapshot.id },
    });

    let brief;
    if (existingBrief) {
      // Update existing brief
      brief = await db.weeklyBrief.update({
        where: { id: existingBrief.id },
        data: {
          aiGeneratedSummary: aiSummary,
          status: 'draft', // Reset to draft when regenerated
          sentAt: null,
        },
      });
    } else {
      // Create new brief
      brief = await db.weeklyBrief.create({
        data: {
          orgId: targetOrgId,
          snapshotId: snapshot.id,
          aiGeneratedSummary: aiSummary,
          status: 'draft',
        },
      });
    }

    return Response.json({
      briefId: brief.id,
      summary: aiSummary,
      snapshotDate: snapshot.date,
    });
  } catch (error) {
    console.error('Generate brief error:', error);
    return Response.json(
      { error: 'Failed to generate brief', details: String(error) },
      { status: 500 }
    );
  }
}
