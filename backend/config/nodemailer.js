import nodemailer from 'nodemailer';

// Create transporter. If SMTP credentials are not set, we will fall back to a mock transporter.
let transporter;

const isSmtpConfigured = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 2525,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
  console.log('Nodemailer SMTP Transporter configured.');
} else {
  // Mock transporter that logs emails to console for local development
  transporter = {
    sendMail: async (options) => {
      console.log('====== MOCK EMAIL SENT ======');
      console.log(`To: ${options.to}`);
      console.log(`Subject: ${options.subject}`);
      console.log(`Body:\n${options.text || options.html}`);
      console.log('=============================');
      return { messageId: 'mock-id-12345' };
    }
  };
  console.log('SMTP credentials not configured. Email service will run in console-mock mode.');
}

export default transporter;
