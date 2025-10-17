const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.sendgrid.net",
  port: 587,
  auth: {
    user: "apikey", // literally "apikey"
    pass: process.env.SENDGRID_API_KEY, // your API key
  },
});

const sendOtpEmail = async (to, otp) => {
  try {
    const info = await transporter.sendMail({
      from: '"RemoteAuth Demo" <bhaskarvb28@gmail.com>',
      to,
      subject: "Your OTP Code",
      text: `Your OTP code is: ${otp}`,
      html: `<p>Your OTP code is: <b>${otp}</b></p>`,
    });

    console.log("Email sent via SendGrid:", info.response);
    return true;
  } catch (err) {
    console.error("Error sending OTP email:", err);
    return false;
  }
};

module.exports = { sendOtpEmail };
