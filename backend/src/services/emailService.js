/**
 * Email Service
 * Handles all email sending operations
 */

import { 
  sendEmail, 
  generateVerificationEmailHTML,
  generatePasswordResetEmailHTML,
  generateWelcomeEmailHTML,
  generatePasswordChangedEmailHTML
} from '../utils/emailHelper.js';

/**
 * Send email verification with 6-digit code
 */
export const sendVerificationEmail = async (email, verificationCode) => {
  const subject = 'Verify Your Email - FunCircle';
  const body = generateVerificationEmailHTML(verificationCode);

  await sendEmail(email, { subject, body });
  return true;
};

/**
 * Send password reset email with 6-digit code
 */
export const sendPasswordResetEmail = async (email, resetCode) => {
  const subject = 'Password Reset - FunCircle';
  const body = generatePasswordResetEmailHTML(resetCode);

  await sendEmail(email, { subject, body });
  return true;
};

/**
 * Send welcome email
 */
export const sendWelcomeEmail = async (email, displayName) => {
  const subject = 'Welcome to FunCircle! 🎉';
  const body = generateWelcomeEmailHTML(displayName);

  await sendEmail(email, { subject, body });
  return true;
};

/**
 * Send password changed notification
 */
export const sendPasswordChangedEmail = async (email, displayName) => {
  const subject = 'Password Changed Successfully - FunCircle';
  const body = generatePasswordChangedEmailHTML(displayName);

  await sendEmail(email, { subject, body });
  return true;
};
