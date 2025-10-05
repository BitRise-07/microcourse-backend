// src/utils/mailSender.js
const nodemailer = require("nodemailer");

const mailSender = async (mail, subject, html) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: 465,
      secure: true,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: `"MicroCourses" <${process.env.MAIL_USER}>`,
      to: mail,
      subject,
      html,
    });
    return info;
  } catch (err) {
    console.error("Mail error:", err);
    throw err;
  }
};

module.exports = mailSender;
