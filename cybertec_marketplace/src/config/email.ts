import nodemailer from 'nodemailer';
import { env } from './env';

const transporter = nodemailer.createTransport({
  host: env.AWS_SES_ENDPOINT,
  port: parseInt(env.AWS_SES_PORT || '587'),
  secure: false, // TLS, não SSL
  auth: {
    user: env.AWS_SES_USERNAME,
    pass: env.AWS_SES_PASSWORD,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  return transporter.sendMail({
    from: env.AWS_SES_FROM_EMAIL,
    to,
    subject,
    html,
  });
};

export default transporter;