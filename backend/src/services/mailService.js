import { env } from "../config/env.js";
import { getMailTransporter } from "../config/mail.js";

export async function sendMail({ to, subject, html }) {
  if (!env.mail.host) {
    console.log("Mail host missing. Email skipped.");
    console.log({ to, subject, html });
    return;
  }

  await getMailTransporter().sendMail({
    from: env.mail.from,
    to,
    subject,
    html,
  });
}
