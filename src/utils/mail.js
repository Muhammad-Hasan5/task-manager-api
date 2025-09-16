import nodemailer from "nodemailer";
import Mailgen from "mailgen";

const sendEmail = async function (options) {
    const mailgenerator = new Mailgen({
        theme: "default",
        product: {
            name: "Doit",
            link: "http://Doit.com",
        },
    });

    const textualMail = mailgenerator.generate(options.mailgenContent);
    const HTMLmail = mailgenerator.generate(options.mailgenContent);

    const transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: process.env.MAIL_PORT,
        secure: false,
        auth: {
            user: process.env.MAIL_USERNAME,
            pass: process.env.MAIL_PASSWORD,
        },
    });

    const mail = {
        from: "mail.support@doit.com",
        to: options.email,
        subject: options.subject,
        text: textualMail,
        html: HTMLmail,
    };

    try {
        await transporter.sendMail(mail);
    } catch (error) {
        console.error("There is an issue sending email, check credentials.", error);
    }
};

const emailVerificationMailgenContent = function (username, verificationURL) {
    return {
        body: {
            name: username,
            intro: "please verify your email",
            action: {
                button: {
                    text: "Verify email",
                    color: "#22BC66",
                    link: verificationURL,
                },
            },
            outro: "Need help or ask questions? Feel free to reply this email.",
        },
    };
};

const forgotPasswordMailgenContent = function (username, forgotPasswordURL) {
    return {
        body: {
            name: username,
            intro: "please reset your password",
            action: {
                button: {
                    text: "reset password",
                    color: "#22BC66",
                    link: forgotPasswordURL,
                },
            },
            outro: "Need help or ask questions? Feel free to reply this email.",
        },
    };
};

export { sendEmail, emailVerificationMailgenContent, forgotPasswordMailgenContent };
