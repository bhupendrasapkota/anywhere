/**
 * Email Helper
 * Handles email sending using Resend service
 */

import config from '../config/config.js';
import { Resend } from 'resend';

// Initialize Resend with API key
const resend = new Resend(config.apiKey);

/**
 * Send email using Resend service
 * @param {string} receiverEmail - Recipient email address
 * @param {Object} emailData - Email content
 * @param {string} emailData.subject - Email subject
 * @param {string} emailData.body - Email HTML body
 * @returns {Promise<Object>} Response from Resend
 */
export const sendEmail = async (receiverEmail, { subject, body }) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'noreply@otp.nepwears.tech',
      to: [receiverEmail],
      subject,
      html: body,
    });

    if (error) {
      console.error('Resend email error:', error);
      throw new Error('Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Email sending error:', error);
    throw error;
  }
};

/**
 * Generate HTML template for verification code
 */
export const generateVerificationEmailHTML = (verificationCode) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .code { font-size: 32px; letter-spacing: 5px; color: #4CAF50; font-weight: bold; text-align: center; margin: 20px 0; padding: 20px; background: white; border-radius: 8px; border: 2px dashed #4CAF50; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to FunCircle!</h1>
        </div>
        <div class="content">
          <p>Thank you for joining FunCircle! To complete your registration, please verify your email address.</p>
          <p>Your verification code is:</p>
          <div class="code">${verificationCode}</div>
          <p><strong>This code will expire in 15 minutes.</strong></p>
          <p>If you didn't create an account with FunCircle, please ignore this email.</p>
        </div>
        <div class="footer">
          <p>© 2025 FunCircle. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generate HTML template for password reset code
 */
export const generatePasswordResetEmailHTML = (resetCode) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .code { font-size: 32px; letter-spacing: 5px; color: #FF5722; font-weight: bold; text-align: center; margin: 20px 0; padding: 20px; background: white; border-radius: 8px; border: 2px dashed #FF5722; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 15px 0; border-radius: 4px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 Password Reset Request</h1>
        </div>
        <div class="content">
          <p>We received a request to reset your password for your FunCircle account.</p>
          <p>Your password reset code is:</p>
          <div class="code">${resetCode}</div>
          <p><strong>This code will expire in 15 minutes.</strong></p>
          <div class="warning">
            <strong>⚠️ Security Notice:</strong> If you didn't request a password reset, please ignore this email and ensure your account is secure.
          </div>
        </div>
        <div class="footer">
          <p>© 2025 FunCircle. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generate HTML template for welcome email
 */
export const generateWelcomeEmailHTML = (displayName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #667eea; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎊 Welcome to FunCircle, ${displayName}!</h1>
        </div>
        <div class="content">
          <p>Your email has been verified successfully! You're now part of the FunCircle community.</p>
          <h3>🚀 What you can do:</h3>
          <div class="feature">📍 Discover nearby events and moments</div>
          <div class="feature">🎉 Create and share your own events</div>
          <div class="feature">💬 Chat with event participants</div>
          <div class="feature">🎟️ Purchase tickets for paid events</div>
          <div class="feature">✅ Check-in to events you attend</div>
          <p>Get started now and explore what's happening around you!</p>
        </div>
        <div class="footer">
          <p>© 2025 FunCircle. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generate HTML template for password changed notification
 */
export const generatePasswordChangedEmailHTML = (displayName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .success { background: #d4edda; border-left: 4px solid #28a745; padding: 12px; margin: 15px 0; border-radius: 4px; color: #155724; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 15px 0; border-radius: 4px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Password Changed Successfully</h1>
        </div>
        <div class="content">
          <p>Hi ${displayName},</p>
          <div class="success">
            <strong>✓ Confirmed:</strong> Your password was successfully changed.
          </div>
          <p>Your account security has been updated. You can now use your new password to log in to FunCircle.</p>
          <div class="warning">
            <strong>⚠️ Didn't change your password?</strong><br>
            If you didn't make this change, please contact our support team immediately to secure your account.
          </div>
        </div>
        <div class="footer">
          <p>© 2025 FunCircle. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export default {
  sendEmail,
  generateVerificationEmailHTML,
  generatePasswordResetEmailHTML,
  generateWelcomeEmailHTML,
  generatePasswordChangedEmailHTML
};
