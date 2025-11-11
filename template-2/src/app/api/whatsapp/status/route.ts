import { NextRequest, NextResponse } from 'next/server';

/**
 * WhatsApp Status Endpoint
 *
 * Check the status of WhatsApp connection and initialize if needed
 */

export async function GET(request: NextRequest) {
  try {
    // Check if WhatsApp client is configured
    const twilioConfigured =
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_WHATSAPP_NUMBER;

    // Uncomment when using whatsapp-web.js
    // const { isWhatsAppReady } = await import('@/lib/whatsapp/whatsappService');
    // const webClientReady = isWhatsAppReady();

    return NextResponse.json({
      configured: twilioConfigured,
      provider: twilioConfigured ? 'twilio' : 'none',
      status: twilioConfigured ? 'ready' : 'not_configured',
      // webClient: {
      //   ready: webClientReady,
      //   status: webClientReady ? 'connected' : 'disconnected',
      // },
      message: twilioConfigured
        ? 'WhatsApp is configured and ready'
        : 'WhatsApp is not configured. Please set up Twilio credentials or whatsapp-web.js',
    });
  } catch (error) {
    console.error('Error checking WhatsApp status:', error);
    return NextResponse.json(
      { error: 'Failed to check WhatsApp status' },
      { status: 500 }
    );
  }
}

// Initialize WhatsApp client
export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json();

    if (action === 'initialize') {
      // Uncomment when using whatsapp-web.js
      // const { initializeWhatsAppClient } = await import('@/lib/whatsapp/whatsappService');
      // initializeWhatsAppClient();

      return NextResponse.json({
        success: true,
        message: 'WhatsApp client initialization started. Check server logs for QR code.',
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error initializing WhatsApp:', error);
    return NextResponse.json(
      { error: 'Failed to initialize WhatsApp client' },
      { status: 500 }
    );
  }
}
