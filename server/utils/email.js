/* eslint-disable */
const nodemailer = require('nodemailer');

const fromAddress = process.env.EMAIL_FROM || 'noreply@vehicle-management.local';
const smtpHost = process.env.EMAIL_HOST;
const smtpPort = Number(process.env.EMAIL_PORT || 587);
const smtpUser = process.env.EMAIL_USER;
const smtpPass = process.env.EMAIL_PASS;

const createTransporter = async () => {
  if (smtpHost && smtpUser && smtpPass) {
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }

  const testAccount = await nodemailer.createTestAccount();
  return nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

const sendTripStatusEmail = async ({ to, name, status, destination, purpose, startTime }) => {
  const transporter = await createTransporter();
  const subject = `Your trip request is now ${status}`;
  const formattedDate = new Date(startTime).toLocaleString();
  const messageText = `Hello ${name},

Your trip request has been updated to "${status}".

Destination: ${destination}
Purpose: ${purpose}
Date: ${formattedDate}

If you have any questions, please contact your fleet administrator.

Thank you,
Fleet Management Team`;
  const messageHtml = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111;">
      <h2>Your trip request status has changed</h2>
      <p>Hello ${name},</p>
      <p>Your trip request has been updated to <strong>${status}</strong>.</p>
      <table cellpadding="0" cellspacing="0" style="width:100%; max-width:560px; border-collapse:collapse;">
        <tr>
          <td style="padding:8px 0;font-weight:600;">Destination:</td>
          <td style="padding:8px 0;">${destination}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;font-weight:600;">Purpose:</td>
          <td style="padding:8px 0;">${purpose}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;font-weight:600;">Date:</td>
          <td style="padding:8px 0;">${formattedDate}</td>
        </tr>
      </table>
      <p>If you have any questions, please contact your fleet administrator.</p>
      <p>Thank you,<br/>Fleet Management Team</p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: fromAddress,
    to,
    subject,
    text: messageText,
    html: messageHtml,
  });

  const previewUrl = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null;
  return { info, previewUrl };
};

module.exports = { sendTripStatusEmail };
