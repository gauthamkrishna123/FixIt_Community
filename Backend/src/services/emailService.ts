import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

interface EmailData {
    to: string;
    subject: string;
    message: string;
}

export const sendEmail = async (
    data: EmailData
): Promise<void> => {
    try {
        await transporter.sendMail({
            from: `"Fix-It Community" <${process.env.EMAIL_USER}>`,
            to: data.to,
            subject: data.subject,
            text: data.message
        });

        console.log(`Email sent successfully to ${data.to}`);

    } catch (error) {
        console.error("Email sending failed:", error);
    }
};