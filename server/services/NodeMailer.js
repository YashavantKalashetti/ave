require('dotenv').config()
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_NODEMAILER,
    pass: (process.env.PASSKEY_NODEMAILER || '').replace(/\s/g, '')
  }
});

const sendEmail = mailOptions => transporter.sendMail(mailOptions);

module.exports = sendEmail;

