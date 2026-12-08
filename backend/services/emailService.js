import transporter from "../config/mailSMTP.js";

const sendEmail = async (to, subject, html) => {
    return await transporter.sendMail({
        from: process.env.EMAIL,
        to,
        subject,
        html
    });
};

const otpSendMail = async (to, subject, name) => {
    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP

    await sendEmail(
        to,
        subject,
        `
        <h3>Dear ${name || "User"},</h3>
        <p>Use this OTP to reset your password:</p>
        <h1>${otp}</h1>
        <p>Make sure to keep this OTP confidential and do not share it with anyone.</p>
        <p>Thank you for using our service!</p>
        `
    );

    return otp; // FIX: was returning undefined 'otp' while the generated value was in 'opt'
};

const sendLoginMail = async (to, name) => {
    return await sendEmail(
        to,
        'Login To HimalYatra',
        `<p>Dear ${name},</p>
        <p>You have successfully logged in to your account.</p>
        <p>If you did not initiate this login, please contact our support team immediately.</p>
        <p>Thank you for using our service!</p>`
    );
};

const mailService = {
    sendEmail,
    sendLoginMail,
    otpSendMail
};

export default mailService;
