import transporter from '../config/nodemailer.js';

const sendEmail = async (options) => {
  const mailOptions = {
    from: `"${process.env.FROM_NAME || 'InterviewHub Support'}" <${process.env.FROM_EMAIL || 'noreply@interviewhub.com'}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error('Error sending email: ', error);
    // Do not throw; prevent email failures from halting the system
    return null;
  }
};

export const sendWelcomeEmail = async (userEmail, userName) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <h2 style="color: #6366f1; text-align: center;">Welcome to InterviewHub, ${userName}!</h2>
      <p>Thank you for joining our community of students preparing for career placements.</p>
      <p>With InterviewHub, you can:</p>
      <ul>
        <li>Share your own recruitment experiences to help peers.</li>
        <li>Browse and search interview questions by company name, role, and difficulty.</li>
        <li>Bookmark posts for last-minute revisions.</li>
        <li>Interact and discuss preparation strategies.</li>
      </ul>
      <p>Good luck with your preparation!</p>
      <p style="margin-top: 30px; font-size: 12px; color: #888; text-align: center;">This is an automated message, please do not reply directly.</p>
    </div>
  `;

  return sendEmail({
    to: userEmail,
    subject: 'Welcome to InterviewHub! 🚀',
    text: `Welcome to InterviewHub, ${userName}! Thank you for joining our community of students preparing for placements.`,
    html
  });
};

export const sendResetPasswordEmail = async (userEmail, resetUrl) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <h2 style="color: #6366f1; text-align: center;">Password Reset Request</h2>
      <p>You requested a password reset for your InterviewHub account.</p>
      <p>Please click the button below to set a new password. This link is valid for 10 minutes:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
      <p style="word-break: break-all; color: #6366f1;">${resetUrl}</p>
      <p>If you did not request a password reset, please ignore this email.</p>
    </div>
  `;

  return sendEmail({
    to: userEmail,
    subject: 'InterviewHub - Password Reset Request 🔑',
    text: `You requested a password reset. Please use the following link to reset your password: ${resetUrl}`,
    html
  });
};

export const sendNotificationEmail = async (userEmail, notificationMessage, relatedPostUrl) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <h2 style="color: #6366f1; text-align: center;">New Notification on InterviewHub</h2>
      <p>${notificationMessage}</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${relatedPostUrl}" style="background-color: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">View Post</a>
      </div>
      <p style="margin-top: 30px; font-size: 12px; color: #888; text-align: center;">To turn off email notifications, update your preferences in your profile settings.</p>
    </div>
  `;

  return sendEmail({
    to: userEmail,
    subject: 'New Notification on InterviewHub 🔔',
    text: notificationMessage,
    html
  });
};
