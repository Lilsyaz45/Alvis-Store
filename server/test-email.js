import dotenv from 'dotenv';
dotenv.config();
import { sendPasswordResetEmail } from './src/services/email.js';

async function testEmail() {
  console.log('🧪 Starting Email Service Test (Password Reset Flow)...\\n');
  
  if (!process.env.EMAIL_USER) {
    console.warn('⚠️ WARNING: EMAIL_USER is not configured in .env. The service will gracefully skip.');
  }
  
  try {
    // Attempt to send an email. If credentials are wrong or missing, this will explicitly fail or skip
    await sendPasswordResetEmail(
      'test@example.com', 
      'Alvis Tester', 
      'http://localhost:5173/reset-password?token=mock_token_123'
    );
    console.log('\\n✅ Email service executed.');
  } catch (error) {
    console.error('\\n❌ Email service failed to send:', error.message);
  }
}

testEmail();
