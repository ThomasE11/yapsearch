import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '@/lib/whatsapp/whatsappService';
import { saveWhatsAppMessage } from '@/lib/firebase/candidateUtils';

export async function POST(request: NextRequest) {
  try {
    const { to, message, candidateId, automated = false } = await request.json();

    if (!to || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: to, message' },
        { status: 400 }
      );
    }

    // Send WhatsApp message
    const result = await sendWhatsAppMessage(to, message);

    // Save message to database
    if (candidateId) {
      await saveWhatsAppMessage({
        candidateId,
        direction: 'outbound',
        content: message,
        status: result.success ? 'sent' : 'failed',
        messageType: 'text',
        automated,
        timestamp: new Date().toISOString(),
      });
    }

    return NextResponse.json(
      {
        success: true,
        result,
        message: 'WhatsApp message sent successfully',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return NextResponse.json(
      { error: 'Failed to send WhatsApp message', details: error },
      { status: 500 }
    );
  }
}
