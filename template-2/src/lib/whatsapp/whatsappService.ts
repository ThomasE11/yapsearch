/**
 * WhatsApp Service
 *
 * This service provides WhatsApp integration for the recruitment portal.
 * It supports two methods:
 * 1. whatsapp-web.js (unofficial API using web WhatsApp) - Default
 * 2. Twilio WhatsApp Business API (official, requires Twilio account)
 *
 * Setup Instructions:
 * - For whatsapp-web.js: Scan QR code on first connection
 * - For Twilio: Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER in .env
 */

// Uncomment this section when you're ready to set up WhatsApp Web
/*
import { Client, LocalAuth } from 'whatsapp-web.js';

let whatsappClient: Client | null = null;
let isClientReady = false;

export function initializeWhatsAppClient() {
  if (whatsappClient) {
    return whatsappClient;
  }

  whatsappClient = new Client({
    authStrategy: new LocalAuth({
      dataPath: '.wwebjs_auth',
    }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
      ],
    },
  });

  whatsappClient.on('qr', (qr) => {
    console.log('QR RECEIVED - Scan this QR code with WhatsApp:');
    console.log(qr);
    // You can also generate a QR code image using qrcode-terminal or display it in the UI
  });

  whatsappClient.on('ready', () => {
    console.log('WhatsApp client is ready!');
    isClientReady = true;
  });

  whatsappClient.on('authenticated', () => {
    console.log('WhatsApp authenticated successfully');
  });

  whatsappClient.on('auth_failure', (msg) => {
    console.error('WhatsApp authentication failure:', msg);
  });

  whatsappClient.on('disconnected', (reason) => {
    console.log('WhatsApp client disconnected:', reason);
    isClientReady = false;
  });

  whatsappClient.on('message', async (message) => {
    // Handle incoming messages
    console.log('Received message:', message.body, 'from:', message.from);
    // You can implement auto-responses here
  });

  whatsappClient.initialize();

  return whatsappClient;
}

export async function sendWhatsAppMessage(to: string, message: string) {
  if (!whatsappClient || !isClientReady) {
    throw new Error('WhatsApp client is not ready. Please initialize the client first.');
  }

  // Format phone number for WhatsApp (remove + and add @c.us)
  const formattedNumber = to.replace(/[^0-9]/g, '') + '@c.us';

  try {
    await whatsappClient.sendMessage(formattedNumber, message);
    return { success: true, message: 'Message sent successfully' };
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
}

export function isWhatsAppReady() {
  return isClientReady;
}

export function getWhatsAppClient() {
  return whatsappClient;
}
*/

// Twilio WhatsApp API implementation
export async function sendWhatsAppMessageViaTwilio(to: string, message: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('Twilio credentials not configured. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_NUMBER in your environment variables.');
  }

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
        },
        body: new URLSearchParams({
          From: `whatsapp:${fromNumber}`,
          To: `whatsapp:${to}`,
          Body: message,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Twilio API error: ${error.message}`);
    }

    const data = await response.json();
    return {
      success: true,
      messageId: data.sid,
      status: data.status,
    };
  } catch (error) {
    console.error('Error sending WhatsApp message via Twilio:', error);
    throw error;
  }
}

// Placeholder function for sending messages (choose your method)
export async function sendWhatsAppMessage(to: string, message: string) {
  // Choose your implementation:
  // Option 1: Use Twilio (uncomment below)
  // return await sendWhatsAppMessageViaTwilio(to, message);

  // Option 2: Use whatsapp-web.js (uncomment the code above and below)
  // return await sendWhatsAppMessage(to, message);

  // For now, returning a mock response
  console.log(`[MOCK] Sending WhatsApp message to ${to}: ${message}`);
  return {
    success: true,
    message: 'Message queued (mock mode). Configure WhatsApp service to actually send messages.',
    mock: true,
  };
}

// JavaScript API integration for custom automation
export interface WhatsAppAutomationConfig {
  candidateId: string;
  triggers: AutomationTrigger[];
  enabled: boolean;
}

export interface AutomationTrigger {
  id: string;
  name: string;
  condition: 'status_change' | 'doh_status_change' | 'time_based' | 'keyword_response';
  conditionValue: string;
  action: 'send_message' | 'send_template' | 'update_status' | 'custom_script';
  actionValue: string;
  customScript?: string; // JavaScript code to execute
}

// Execute custom JavaScript automation
export async function executeAutomation(
  trigger: AutomationTrigger,
  context: { candidate: any; message?: string }
) {
  try {
    if (trigger.action === 'send_message') {
      await sendWhatsAppMessage(context.candidate.whatsappNumber, trigger.actionValue);
    } else if (trigger.action === 'custom_script' && trigger.customScript) {
      // Execute custom JavaScript
      const scriptFunction = new Function('context', 'sendMessage', trigger.customScript);
      await scriptFunction(context, sendWhatsAppMessage);
    }

    return { success: true };
  } catch (error) {
    console.error('Error executing automation:', error);
    throw error;
  }
}

// DOH Registration Templates
export const DOH_TEMPLATES = {
  initial_requirements: (firstName: string) => `
Hi ${firstName},

Welcome to our healthcare recruitment process! To proceed with your DOH (Department of Health - Abu Dhabi) registration, please prepare the following documents:

📄 Required Documents:
1. Valid passport (color copy)
2. Professional license from your home country
3. Educational certificates (degree and transcripts)
4. Experience letters from previous employers
5. Good standing certificate
6. Passport-sized photographs

Please upload these documents through our portal or send them via WhatsApp.

Feel free to reach out if you have any questions!

Best regards,
Recruitment Team
  `.trim(),

  documents_received: (firstName: string) => `
Hi ${firstName},

Thank you for submitting your documents. We have received them and are currently reviewing for completeness.

We will update you within 2-3 business days on the next steps.

Best regards,
Recruitment Team
  `.trim(),

  application_submitted: (firstName: string, applicationNumber: string) => `
Hi ${firstName},

Good news! Your DOH registration application has been submitted successfully.

📋 Application Details:
- Application Number: ${applicationNumber}
- Status: Under Review
- Expected Timeline: 2-4 weeks

You will receive updates via email and SMS from DOH directly. We will also keep you updated throughout the process.

Best regards,
Recruitment Team
  `.trim(),

  additional_documents: (firstName: string, documents: string[]) => `
Hi ${firstName},

The DOH has requested additional documents for your application:

${documents.map((doc, i) => `${i + 1}. ${doc}`).join('\n')}

Please provide these documents at your earliest convenience to avoid delays in your application.

Best regards,
Recruitment Team
  `.trim(),

  doh_approved: (firstName: string, licenseNumber: string) => `
🎉 Congratulations ${firstName}!

Your DOH registration has been APPROVED!

🏥 License Details:
- License Number: ${licenseNumber}
- Status: Active

Welcome to Abu Dhabi's healthcare system! We're excited to have you on board.

Next steps will be communicated separately regarding your employment contract.

Best regards,
Recruitment Team
  `.trim(),

  interview_scheduled: (firstName: string, date: string, time: string) => `
Hi ${firstName},

Your interview has been scheduled!

📅 Interview Details:
- Date: ${date}
- Time: ${time}
- Format: Video Call (link will be sent separately)

Please confirm your availability by replying to this message.

Best regards,
Recruitment Team
  `.trim(),
};
