import { Resend } from "resend";
import { FRONTEND_URL, RESEND_API_KEY } from "./env";

const resend = new Resend(RESEND_API_KEY);

export const sendVerificationEmail = async (email: string, code: string) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Email de vérification",
      html: `
        <h1>Email de vérification</h1>
        <p>Votre de vérification est: <strong>${code}</strong></p>
        <p>Ce code expire dans 24h.</p>
      `,
    });

    // S'il y a une erreur dans la réponse
    if (error) {
      console.error("Erreur renvoyée par Resend:", error);
      return;
    }

    // Si la requête a réussi
    console.log("Email envoyé avec succès ! ID:", data.id);
  } catch (error) {
    console.error("Erreur d'envoi d'email de vérification:", error);
    throw new Error("Erreur d'envoi d'email de vérification");
  }
};

export const sendPasswordResetEmail = async (email: string, token: string) => {
  try {
    const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;

    const { data, error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: email,
      subject: "Password Reset Request",
      html: `
        <h1>Reinitialiser mon mot de passe</h1>
        <p>Cliquez sur ce lien pour réinitialiser votre mot de passe:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>Ce lien expirera dans 1h.</p>
      `,
    });

    // S'il y a une erreur dans la réponse
    if (error) {
      console.error("Erreur renvoyée par Resend:", error);
      return;
    }

    // Si la requête a réussi
    console.log("Email envoyé avec succès ! ID:", data.id);
  } catch (error) {
    console.error("Erreur d'envoi d'email de réinitialisation:", error);
    throw new Error("Erreur d'envoi d'email de réinitialisation:");
  }
};
