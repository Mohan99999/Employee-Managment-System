import 'dotenv/config';
import { sendOTP } from './src/utils/mailer.js';

async function test() {
  console.log("Testing email with:");
  console.log("SMTP_HOST:", process.env.SMTP_HOST);
  console.log("SMTP_USER:", process.env.SMTP_USER);
  console.log("Attempting to send test email...");
  
  try {
    await sendOTP('valaparlamohan123@gmail.com', '123456', 'verification');
    console.log("Test email sent function completed. Check logs above for any errors.");
  } catch (err) {
    console.error("Error sending test email:", err);
  }
}

test();
