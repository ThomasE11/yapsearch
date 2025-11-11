import { NextRequest, NextResponse } from 'next/server';
import { updateCandidate, getCandidate } from '@/lib/firebase/candidateUtils';
import { executeAutomation, AutomationTrigger } from '@/lib/whatsapp/whatsappService';

/**
 * WhatsApp Automation Management
 *
 * Manage automation rules for candidates
 */

// GET automation rules for a candidate
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const candidateId = searchParams.get('candidateId');

    if (!candidateId) {
      return NextResponse.json(
        { error: 'candidateId is required' },
        { status: 400 }
      );
    }

    const candidate = await getCandidate(candidateId);

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    return NextResponse.json({
      automationEnabled: candidate.automationEnabled || false,
      // Add automation rules here if stored
    });
  } catch (error) {
    console.error('Error fetching automation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch automation rules' },
      { status: 500 }
    );
  }
}

// POST - Update automation settings
export async function POST(request: NextRequest) {
  try {
    const { candidateId, automationEnabled, triggers } = await request.json();

    if (!candidateId) {
      return NextResponse.json(
        { error: 'candidateId is required' },
        { status: 400 }
      );
    }

    await updateCandidate(candidateId, {
      automationEnabled,
      // Store triggers in candidate document if needed
    });

    return NextResponse.json({
      success: true,
      message: 'Automation settings updated',
    });
  } catch (error) {
    console.error('Error updating automation:', error);
    return NextResponse.json(
      { error: 'Failed to update automation' },
      { status: 500 }
    );
  }
}

// POST - Execute custom automation script
export async function PUT(request: NextRequest) {
  try {
    const { candidateId, trigger, customScript } = await request.json();

    const candidate = await getCandidate(candidateId);

    if (!candidate) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 });
    }

    const automationTrigger: AutomationTrigger = {
      id: Date.now().toString(),
      name: 'Custom Script',
      condition: 'custom_script' as any,
      conditionValue: '',
      action: 'custom_script',
      actionValue: '',
      customScript,
    };

    const result = await executeAutomation(automationTrigger, { candidate });

    return NextResponse.json({
      success: true,
      result,
      message: 'Custom automation executed',
    });
  } catch (error) {
    console.error('Error executing automation:', error);
    return NextResponse.json(
      { error: 'Failed to execute automation', details: error },
      { status: 500 }
    );
  }
}
