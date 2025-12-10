import nodemailer from "nodemailer"; 
import dotenv from "dotenv";

dotenv.config({
  path: process.env.NODE_ENV === "test" ? ".env.test" : ".env",
});

const transporter = nodemailer.createTransport({
  service: "gmail", // Use service instead of host/port for Gmail
  auth: {
    user: process.env.EMAIL, // Your Gmail address
    pass: process.env.EMAIL_PASSWORD, // App password (not your Gmail password)
  },
});

export const sendOTPEmail = async (to, otp) => {
  const mailOptions = {
    from: process.env.EMAIL,
    to,
    subject: "Your Secure OTP for MANA ANGADI Account Verification",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e5e5e5; border-radius: 8px;">
        <h2 style="color: #2c3e50; text-align: center;">MANA ANGADI</h2>
        <p style="font-size: 14px; color: #333;">Hello,</p>

        <p style="font-size: 14px; color: #333;">
          We received a request to verify your account on <strong>MANA ANGADI</strong>, our multi-vendor e-commerce platform.
        </p>

        <p style="font-size: 14px; color: #333;">
          Please use the following One-Time Password (OTP) to complete your verification:
        </p>

        <div style="text-align: center; margin: 25px 0;">
          <span style="font-size: 28px; letter-spacing: 5px; font-weight: bold; color: #27ae60;">
            ${otp}
          </span>
        </div>

        <p style="font-size: 14px; color: #333;">
          This OTP is valid for a limited time and can only be used once for security reasons.
        </p>

        <p style="font-size: 14px; color: #333;">
          If you did not request this OTP, please ignore this email or contact our support team immediately.
        </p>

        <hr style="margin: 25px 0;">

        <p style="font-size: 13px; color: #777;">
          Thank you for choosing <strong>MANA ANGADI</strong> for your online shopping and business needs.
        </p>

        <p style="font-size: 13px; color: #777;">
          Regards,<br>
          <strong>MANA ANGADI Support Team</strong>
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  if (process.env.NODE_ENV === "test") {
    transporter.close();
}
};

export const sendForgetPasswordEmail = async (to, otp) => {
  const mailOptions = {
    from: process.env.EMAIL,
    to,
    subject: "Your Password Reset OTP for MANA ANGADI Account ",
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e5e5e5; border-radius: 8px;">
        <h2 style="color: #2c3e50; text-align: center;">MANA ANGADI</h2>
        <p style="font-size: 14px; color: #333;">Hello,</p>

        <p style="font-size: 14px; color: #333;">
          We received a request to verify your account on <strong>MANA ANGADI</strong>, our multi-vendor e-commerce platform.
        </p>

        <p style="font-size: 14px; color: #333;">
          Please use the following One-Time Password (OTP) to complete your verification:
        </p>

        <div style="text-align: center; margin: 25px 0;">
          <span style="font-size: 28px; letter-spacing: 5px; font-weight: bold; color: #27ae60;">
            ${otp}
          </span>
        </div>

        <p style="font-size: 14px; color: #333;">
          This OTP is valid for a limited time and can only be used once for security reasons.
        </p>

        <p style="font-size: 14px; color: #333;">
          If you did not request this OTP, please ignore this email or contact our support team immediately.
        </p>

        <hr style="margin: 25px 0;">

        <p style="font-size: 13px; color: #777;">
          Thank you for choosing <strong>MANA ANGADI</strong> for your online shopping and business needs.
        </p>

        <p style="font-size: 13px; color: #777;">
          Regards,<br>
          <strong>MANA ANGADI Support Team</strong>
        </p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  if (process.env.NODE_ENV === "test") {
    transporter.close();
}
};
