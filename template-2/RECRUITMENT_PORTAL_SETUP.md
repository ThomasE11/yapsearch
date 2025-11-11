# Healthcare Recruitment Portal - Setup Guide

## Overview

This recruitment portal is designed for tracking healthcare clinicians (nurses, doctors, physiotherapists, etc.) through the recruitment process with a focus on DOH (Department of Health - Abu Dhabi) registration automation via WhatsApp.

## Features

✅ **Candidate Management**
- Track candidates through recruitment stages
- Manage candidate profiles with detailed information
- Upload and store candidate documents
- Add notes and activity logs

✅ **WhatsApp Integration**
- Send messages to candidates via WhatsApp
- Receive incoming messages (webhook)
- Automated responses based on keywords
- DOH registration templates and guidance
- Custom JavaScript automation scripts

✅ **Spreadsheet Import**
- Bulk import candidates from Excel/CSV files
- Download template for easy data entry

✅ **DOH Registration Tracking**
- Track DOH application status
- Automated guidance and reminders
- Document management for DOH requirements

## Technology Stack

- **Frontend**: Next.js 14, React, TailwindCSS
- **Backend**: Next.js API Routes (Node.js)
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Storage**: Firebase Storage
- **WhatsApp**: whatsapp-web.js OR Twilio WhatsApp API

## Initial Setup

### 1. Install Dependencies

```bash
cd template-2
npm install
```

### 2. Configure Firebase

Your Firebase is already configured. Ensure the following environment variables are set in `.env.local`:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Set Up Firestore Database

In Firebase Console:
1. Go to Firestore Database
2. Create the following collections:
   - `candidates` - Stores candidate information
   - `whatsappMessages` - Stores WhatsApp message history

3. Set up Firestore Security Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /candidates/{candidateId} {
      allow read, write: if request.auth != null;
    }
    match /whatsappMessages/{messageId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 4. Set Up Firebase Storage

In Firebase Console:
1. Go to Storage
2. Set up Storage Security Rules:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /candidates/{candidateId}/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## WhatsApp Integration Setup

You have **two options** for WhatsApp integration:

### Option 1: Twilio WhatsApp Business API (Recommended for Production)

**Pros:**
- Official WhatsApp Business API
- Reliable and scalable
- No QR code scanning needed
- Better for production

**Cons:**
- Requires Twilio account
- Costs money (though very affordable)
- Requires WhatsApp Business approval

**Setup Steps:**

1. **Create Twilio Account**
   - Go to https://www.twilio.com
   - Sign up for a free account
   - Get $15 free credit

2. **Set Up WhatsApp Sandbox (for testing)**
   - In Twilio Console, go to Messaging > Try it Out > Send a WhatsApp message
   - Follow instructions to connect your WhatsApp to the sandbox
   - Note your sandbox number (e.g., +1 415 523 8886)

3. **Configure Environment Variables**

   Add to `.env.local`:
   ```env
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_WHATSAPP_NUMBER=+14155238886  # Your Twilio WhatsApp number
   NEXT_PUBLIC_APP_URL=http://localhost:3000  # Or your production URL
   ```

4. **Set Up Webhook**
   - In Twilio Console, go to your WhatsApp sandbox settings
   - Set "When a message comes in" to: `https://yourdomain.com/api/whatsapp/webhook`
   - Set HTTP method to POST

5. **Activate the Integration**

   In `src/lib/whatsapp/whatsappService.ts`, uncomment line 97:
   ```typescript
   // Change from:
   // return await sendWhatsAppMessageViaTwilio(to, message);

   // To:
   return await sendWhatsAppMessageViaTwilio(to, message);
   ```

### Option 2: whatsapp-web.js (For Self-Hosted/Development)

**Pros:**
- Free
- No account needed
- Full access to WhatsApp Web features

**Cons:**
- Requires QR code scanning
- Less stable for production
- Requires keeping connection alive

**Setup Steps:**

1. **Install Puppeteer/Chrome**
   ```bash
   npm install puppeteer
   ```

2. **Enable whatsapp-web.js**

   In `src/lib/whatsapp/whatsappService.ts`, uncomment the whatsapp-web.js implementation (lines 15-120).

3. **Initialize WhatsApp Client**

   Create a startup script or add to your server initialization:
   ```typescript
   import { initializeWhatsAppClient } from '@/lib/whatsapp/whatsappService';
   initializeWhatsAppClient();
   ```

4. **Scan QR Code**
   - Run your server: `npm run dev`
   - Watch the console for QR code
   - Scan the QR code with WhatsApp on your phone
   - Once authenticated, the session will be saved

5. **Activate the Integration**

   In `src/lib/whatsapp/whatsappService.ts`, uncomment the appropriate line in the `sendWhatsAppMessage` function.

## Running the Application

### Development Mode

```bash
npm run dev
```

Access the application at `http://localhost:3000`

### Production Build

```bash
npm run build
npm start
```

## Using the Portal

### 1. Access the Recruitment Portal

Navigate to `http://localhost:3000/candidates`

### 2. Add Candidates

**Option A: Manual Entry**
- Click "Add Candidate" button
- Fill in the candidate information
- Save

**Option B: Bulk Import**
- Click "Import Spreadsheet"
- Download the template
- Fill in your candidate data
- Upload the completed spreadsheet

### 3. Manage Candidates

- Click on a candidate to view their profile
- Edit candidate information
- Upload documents
- Add notes and activity logs
- Track status changes

### 4. WhatsApp Communication

**Sending Messages:**
1. Go to a candidate's profile
2. Click on "WhatsApp" tab
3. Type your message or use a template
4. Click "Send WhatsApp Message"

**Quick Templates Available:**
- Initial DOH Requirements
- Application Submitted
- Additional Documents Required
- DOH Approved
- Interview Scheduled (with customization)

**Receiving Messages:**
- Incoming messages are automatically saved
- Keyword-based auto-responses are triggered
- View message history in the WhatsApp tab

### 5. WhatsApp Automation

**Keyword-Based Automation (Already Active):**
- When candidates send "status" → Automatic status update sent
- When candidates send "documents" → Document requirements sent
- When candidates send "help" → Support information sent

**Custom JavaScript Automation:**

You can add custom automation scripts via the API. Example:

```javascript
// Example: Send DOH reminder if status is "documents_submitted" for 7+ days
const daysSinceSubmission = getDaysSince(candidate.lastContactDate);
if (candidate.dohStatus === 'documents_submitted' && daysSinceSubmission > 7) {
  await sendMessage(
    candidate.whatsappNumber,
    `Hi ${candidate.firstName}, just following up on your DOH application. Please let us know if you need any assistance!`
  );
}
```

To execute custom scripts, use the automation API endpoint:
```bash
POST /api/whatsapp/automation
{
  "candidateId": "abc123",
  "customScript": "your_javascript_code_here"
}
```

## DOH Registration Process

The portal includes built-in DOH registration guidance:

### Workflow:
1. **New Candidate** → Status: "new", DOH: "not_started"
2. **Document Collection** → Send initial requirements template
3. **Documents Received** → Update DOH status to "in_progress"
4. **Application Submission** → Update to "documents_submitted", save application number
5. **Additional Documents** → Send specific document request
6. **Approval** → Update to "approved", send congratulations message

### Required DOH Documents:
- Valid passport (color copy)
- Professional license from home country
- Educational certificates (degree and transcripts)
- Experience letters from previous employers
- Good standing certificate
- Passport-sized photographs

## API Endpoints

### Candidates
- `GET /api/candidates` - Get all candidates (with filters)
- `POST /api/candidates` - Create new candidate
- `GET /api/candidates/[id]` - Get specific candidate
- `PUT /api/candidates/[id]` - Update candidate
- `DELETE /api/candidates/[id]` - Delete candidate
- `POST /api/candidates/[id]` - Add note to candidate
- `POST /api/candidates/[id]/documents` - Upload document
- `DELETE /api/candidates/[id]/documents` - Delete document

### WhatsApp
- `POST /api/whatsapp/send` - Send WhatsApp message
- `POST /api/whatsapp/webhook` - Receive incoming messages (webhook)
- `GET /api/whatsapp/status` - Check WhatsApp connection status
- `POST /api/whatsapp/status` - Initialize WhatsApp client
- `GET /api/whatsapp/automation` - Get automation rules
- `POST /api/whatsapp/automation` - Update automation settings
- `PUT /api/whatsapp/automation` - Execute custom automation script

## Customization

### Adding New Professions

Edit `src/app/candidates/new/page.tsx` line 185 to add more profession options.

### Custom Message Templates

Edit `src/lib/whatsapp/whatsappService.ts` to add or modify DOH templates (lines 156-243).

### Automation Rules

Add custom automation triggers in `src/app/api/whatsapp/webhook/route.ts` (handleAutomatedResponses function).

## Troubleshooting

### WhatsApp Not Sending Messages

1. Check WhatsApp status: `GET /api/whatsapp/status`
2. Verify environment variables are set correctly
3. For Twilio: Check your account balance and sandbox setup
4. For whatsapp-web.js: Check if QR code was scanned and session is active

### Candidates Not Saving

1. Check Firebase credentials
2. Verify Firestore security rules
3. Check browser console for errors

### Documents Not Uploading

1. Verify Firebase Storage is enabled
2. Check Storage security rules
3. Ensure file size is under Firebase limits

### Spreadsheet Import Failing

1. Verify column names match the template
2. Check for required fields (First Name, Last Name, Email, Phone, Profession)
3. Ensure phone numbers are in correct format

## Security Best Practices

1. **Never commit `.env.local`** - Keep credentials secret
2. **Use Firebase Security Rules** - Restrict access to authenticated users only
3. **Validate WhatsApp Numbers** - Ensure numbers are properly formatted
4. **Rate Limiting** - Implement rate limiting for WhatsApp messages to avoid spam
5. **Data Privacy** - Comply with GDPR/data protection laws for candidate information

## Production Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

- Ensure Node.js 18+ is installed
- Set all environment variables
- Run `npm run build && npm start`

## Support

For issues or questions:
- Check the troubleshooting section above
- Review Firebase and Twilio documentation
- Check server logs for error messages

## Future Enhancements

Potential features to add:
- Email notifications
- Calendar integration for interviews
- Advanced reporting and analytics
- Multi-language support
- Video interview scheduling
- Payment tracking for recruitment fees
- Integration with job boards

---

**Built with ❤️ for Healthcare Recruitment**
