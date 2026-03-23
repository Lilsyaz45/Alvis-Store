import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

console.log('📧 Email Diagnostics\n');
console.log('EMAIL_USER:', process.env.EMAIL_USER || '❌ NOT SET');
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? `✅ Set (length: ${process.env.EMAIL_PASSWORD.length})` : '❌ NOT SET');
console.log('EMAIL_HOST:', process.env.EMAIL_HOST || 'smtp.gmail.com (default)');
console.log('EMAIL_PORT:', process.env.EMAIL_PORT || '587 (default)');
console.log('');

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
  console.error('❌ credentials not found in .env. Exiting.');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

console.log('🔗 Verifying SMTP connection...');
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ SMTP Verification Failed:', error.message);
    console.error('Full error:', error.code, error.response);
  } else {
    console.log('✅ SMTP Connection established! Sending test email...');
    transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: 'ALVIS Store - Email Test',
      text: 'This is a test email from the ALVIS Store backend. If you received this, the email service is working correctly!',
    }, (err, info) => {
      if (err) {
        console.error('❌ Send FAILED:', err.message);
      } else {
        console.log('✅ Email sent successfully! Message ID:', info.messageId);
        console.log('📬 Check your inbox at', process.env.EMAIL_USER);
      }
    });
  }
});
