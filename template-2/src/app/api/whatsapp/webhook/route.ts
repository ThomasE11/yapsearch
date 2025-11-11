import { NextRequest, NextResponse } from 'next/server';
import { saveWhatsAppMessage, findCandidateByWhatsApp } from '@/lib/firebase/candidateUtils';
import { executeAutomation } from '@/lib/whatsapp/whatsappService';

/**
 * WhatsApp Webhook Endpoint
 *
 * This endpoint receives incoming WhatsApp messages from:
 * - Twilio WhatsApp API
 * - Custom whatsapp-web.js webhook
 *
 * For Twilio setup:
 * 1. Go to Twilio Console > WhatsApp > Sandbox or Your Number
 * 2. Set this URL as the webhook: https://yourdomain.com/api/whatsapp/webhook
 * 3. Save the configuration
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Received WhatsApp webhook:', body);

    // Parse message based on provider
    let from: string;
    let messageBody: string;
    let messageId: string;

    // Twilio format
    if (body.From && body.Body) {
      from = body.From.replace('whatsapp:', '');
      messageBody = body.Body;
      messageId = body.MessageSid || body.SmsMessageSid;
    }
    // Custom format from whatsapp-web.js
    else if (body.from && body.message) {
      from = body.from.replace('@c.us', '');
      messageBody = body.message;
      messageId = body.id || Date.now().toString();
    } else {
      return NextResponse.json({ error: 'Invalid webhook format' }, { status: 400 });
    }

    // Find candidate by WhatsApp number
    const candidate = await findCandidateByWhatsApp(from);

    if (candidate) {
      // Save incoming message
      await saveWhatsAppMessage({
        candidateId: candidate.id,
        direction: 'inbound',
        content: messageBody,
        status: 'read',
        messageType: 'text',
        automated: false,
        timestamp: new Date().toISOString(),
      });

      // Check for automation triggers (keyword-based responses)
      await handleAutomatedResponses(candidate, messageBody);
    } else {
      console.log('Received message from unknown number:', from);
    }

    return NextResponse.json({ success: true, message: 'Webhook processed' });
  } catch (error) {
    console.error('Error processing WhatsApp webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook', details: error },
      { status: 500 }
    );
  }
}

// Handle automated responses based on keywords
async function handleAutomatedResponses(candidate: any, messageBody: string) {
  const message = messageBody.toLowerCase();

  // Keyword-based automation
  const automations = [
    {
      keywords: ['status', 'application status', 'update'],
      response: `Hi ${candidate.firstName}, your current status is: ${candidate.status.replace('_', ' ')}. DOH Registration: ${candidate.dohStatus.replace('_', ' ')}.`,
    },
    {
      keywords: ['documents', 'document', 'requirements'],
      response: `Hi ${candidate.firstName}, please ensure you have submitted all required documents. Check our portal for the complete list.`,
    },
    {
      keywords: ['help', 'support', 'contact'],
      response: `Hi ${candidate.firstName}, our recruitment team will assist you shortly. For urgent matters, please call us at +971-XXX-XXXX.`,
    },
  ];

  for (const automation of automations) {
    if (automation.keywords.some((keyword) => message.includes(keyword))) {
      // Send automated response
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/whatsapp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: candidate.whatsappNumber,
          message: automation.response,
          candidateId: candidate.id,
          automated: true,
        }),
      });
      break;
    }
  }
}

// GET endpoint for webhook verification (Twilio requirement)
export async function GET(request: NextRequest) {
  // Twilio webhook verification
  const searchParams = request.nextUrl.searchParams;
  const challenge = searchParams.get('hub.challenge');

  if (challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ status: 'WhatsApp webhook is active' });
}
