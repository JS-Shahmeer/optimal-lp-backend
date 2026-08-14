import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

let accessToken = null;
let tokenExpiresAt = null;

async function getAccessToken() {
  // Return cached token if still valid
  if (accessToken && tokenExpiresAt && Date.now() < tokenExpiresAt) {
    return accessToken;
  }

  try {
    const response = await axios.post(
      `https://login.microsoftonline.com/${process.env.TENANT_ID}/oauth2/v2.0/token`,
      new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.CLIENT_SECRET,
        scope: 'https://graph.microsoft.com/.default',
        grant_type: 'client_credentials',
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    accessToken = response.data.access_token;
    tokenExpiresAt = Date.now() + response.data.expires_in * 1000 - 60000; // Refresh 1 min before expiry
    return accessToken;
  } catch (error) {
    console.error('❌ Error getting access token:', error.response?.data || error.message);
    throw new Error('Failed to authenticate with Microsoft Graph API');
  }
}

async function sendEmail(to, subject, htmlBody) {
  try {
    const token = await getAccessToken();

    const emailPayload = {
      message: {
        subject: subject,
        body: {
          contentType: 'HTML',
          content: htmlBody,
        },
        toRecipients: [
          {
            emailAddress: {
              address: to,
            },
          },
        ],
      },
      saveToSentItems: true,
    };

    const response = await axios.post(
      `https://graph.microsoft.com/v1.0/users/${process.env.EMAIL_USER}/sendMail`,
      emailPayload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log(`✅ Email sent to ${to}`);
    return response.status === 202;
  } catch (error) {
    console.error(`❌ Error sending email to ${to}:`, error.response?.data || error.message);
    throw error;
  }
}

export async function sendSubmissionEmails(formData) {
  const { client_name, email, phone, service, information } = formData;

  const userEmailTemplate = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(to right, #ff7a3d, #ff4d2d); color: white; padding: 20px; border-radius: 8px; text-align: center; }
          .content { padding: 20px 0; }
          .field { margin: 15px 0; }
          .label { font-weight: bold; color: #ff7418; }
          .footer { text-align: center; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Thank You for Contacting Optimal IT Solutions</h2>
          </div>
          <div class="content">
            <p>Hi ${client_name},</p>
            <p>We've received your consultation request and appreciate your interest in our services.</p>
            <div class="field">
              <div class="label">Service Requested:</div>
              <div>${service}</div>
            </div>
            <p>Our team will review your information and get back to you within one business day.</p>
            <p>Thank you for choosing Optimal IT Solutions!</p>
            <p><strong>Best regards,</strong><br>Optimal IT Solutions Team</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Optimal IT Solutions. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const adminEmailTemplate = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #0A0A0A; color: white; padding: 20px; border-radius: 8px; text-align: center; }
          .content { padding: 20px 0; }
          .field { margin: 15px 0; padding: 10px; background: #f5f5f5; border-left: 4px solid #ff7418; }
          .label { font-weight: bold; color: #ff7418; }
          .footer { text-align: center; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>New Consultation Request</h2>
          </div>
          <div class="content">
            <p>You have received a new consultation request:</p>
            <div class="field">
              <div class="label">Client Name:</div>
              <div>${client_name}</div>
            </div>
            <div class="field">
              <div class="label">Email:</div>
              <div>${email}</div>
            </div>
            <div class="field">
              <div class="label">Phone:</div>
              <div>${phone}</div>
            </div>
            <div class="field">
              <div class="label">Service:</div>
              <div>${service}</div>
            </div>
            <div class="field">
              <div class="label">Information:</div>
              <div>${information.replace(/\n/g, '<br>')}</div>
            </div>
            <p><strong>Submitted at:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 Optimal IT Solutions. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    // Send email to user
    await sendEmail(
      email,
      'Thank You for Your Consultation Request - Optimal IT Solutions',
      userEmailTemplate
    );

    // Send email to admin
    await sendEmail(
      process.env.EMAIL_RECEIVER,
      `New Consultation Request from ${client_name}`,
      adminEmailTemplate
    );

    return true;
  } catch (error) {
    console.error('❌ Error sending submission emails:', error);
    throw error;
  }
}
