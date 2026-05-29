import nodemailer from 'nodemailer';
import ejs from 'ejs';
import path from 'path';

let transporter: nodemailer.Transporter;

async function getTransporter() {
  if (transporter) return transporter;

  const useRealSmtp = process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_USER !== 'your-email@gmail.com';

  if (useRealSmtp) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('Nodemailer initialized with SMTP credentials from .env');
  } else {
    console.log('No SMTP credentials found. Falling back to Ethereal test account...');
    const account = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: {
        user: account.user,
        pass: account.pass,
      },
    });
  }
  return transporter;
}

export async function sendOTP(email: string, otp: string, context: 'verification' | 'reset' = 'verification') {
  const tr = await getTransporter();
  const subject = context === 'verification' ? "Your Verification Code - EMS Admin" : "Your Password Reset Code - EMS Admin";
  const message = context === 'verification' ? "verify your account" : "reset your password";

  try {
    const senderEmail = process.env.SMTP_FROM_EMAIL || 'valaparlamohan123@gmail.com';
    console.log(`[${context}] Attempting to send email to ${email} from ${senderEmail}...`);

    const info = await tr.sendMail({
      from: `"EMS Admin" <${senderEmail}>`,
      to: email,
      subject,
      text: `Your code to ${message} is: ${otp}`,
      html: `<p>Your code to ${message} is: <strong>${otp}</strong></p>`
    });

    const useRealSmtp = process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_USER !== 'your-email@gmail.com';

    if (!useRealSmtp) {
      console.log(`[${context}] Preview URL: %s`, nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error(`Failed to send ${context} email:`, error);
  }
}

export async function sendAccountCreatedEmail(email: string, tempPassword: string, name: string) {
  const tr = await getTransporter();

  try {
    const senderEmail = process.env.SMTP_FROM_EMAIL || 'valaparlamohan123@gmail.com';
    console.log(`[Account Creation] Attempting to send email to ${email} from ${senderEmail}...`);

    const templatePath = path.join(process.cwd(), 'src', 'templates', 'welcome.ejs');
    const emailHtml = await ejs.renderFile(templatePath, { tempPassword, name, email });

    const info = await tr.sendMail({
      from: `"EMS Admin" <${senderEmail}>`,
      to: email,
      subject: "Welcome to EMS - Your Portal Account",
      text: `Welcome ${name}! Your account has been created. Your login email is ${email}. Your temporary password is: ${tempPassword}. Please log in and change your password immediately.`,
      html: emailHtml
    });

    const useRealSmtp = process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_USER !== 'your-email@gmail.com';

    if (!useRealSmtp) {
      console.log(`[Account Creation] Preview URL: %s`, nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error(`Failed to send Account Creation email:`, error);
  }
}
