import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth:
    env.SMTP_USER && env.SMTP_PASS
      ? {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        }
      : undefined,
});

export const sendAlertEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<boolean> => {
  try {
    if (!env.SMTP_USER || process.env.NODE_ENV === 'test') {
      console.log(`[EmailService Mock] To: ${to} | Subject: ${subject}`);
      return true;
    }

    const info = await transporter.sendMail({
      from: `"StockPro Ziguinchor" <${env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });

    console.log(`[EmailService] Email envoyé avec succès: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('[EmailService] Erreur lors de l\'envoi de l\'email:', error);
    return false;
  }
};

export const getStockAlertHtmlTemplate = (data: {
  produitNom: string;
  codeBarres?: string | null;
  stockActuel: number;
  stockMin: number;
  depotNom?: string;
}): string => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #d97706; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">⚠️ ALERTE STOCK CRITIQUE</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px;">StockPro Ziguinchor</p>
      </div>
      <div style="padding: 24px; color: #333333;">
        <p style="font-size: 16px;">Bonjour,</p>
        <p>Le niveau de stock pour le produit suivant est passé sous le seuil d'alerte configuré :</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Produit :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.produitNom}</td>
          </tr>
          ${
            data.codeBarres
              ? `<tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Code-barres :</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.codeBarres}</td>
                </tr>`
              : ''
          }
          <tr style="background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Stock Actuel :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; color: #dc2626; font-weight: bold;">${data.stockActuel}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Seuil Minimum :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.stockMin}</td>
          </tr>
          ${
            data.depotNom
              ? `<tr style="background-color: #f8fafc;">
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Dépôt :</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.depotNom}</td>
                </tr>`
              : ''
          }
        </table>
        <p style="color: #4b5563; font-size: 14px;">Veuillez passer un bon de commande de réapprovisionnement dès que possible.</p>
        <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
          Ce message a été généré automatiquement par le système StockPro Ziguinchor.
        </div>
      </div>
    </div>
  `;
};

export const getExpiryAlertHtmlTemplate = (data: {
  produitNom: string;
  codeBarres?: string | null;
  datePeremption: string;
  joursRestants: number;
}): string => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #dc2626; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">⏰ ALERTE PÉREMPTION PROCHE</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px;">StockPro Ziguinchor</p>
      </div>
      <div style="padding: 24px; color: #333333;">
        <p style="font-size: 16px;">Bonjour,</p>
        <p>Le produit ci-dessous approche de sa date de péremption :</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Produit :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.produitNom}</td>
          </tr>
          ${
            data.codeBarres
              ? `<tr>
                  <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Code-barres :</td>
                  <td style="padding: 10px; border: 1px solid #e2e8f0;">${data.codeBarres}</td>
                </tr>`
              : ''
          }
          <tr style="background-color: #f8fafc;">
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Date de péremption :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; color: #dc2626; font-weight: bold;">${data.datePeremption}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">Délai restant :</td>
            <td style="padding: 10px; border: 1px solid #e2e8f0; font-weight: bold;">${data.joursRestants} jour(s)</td>
          </tr>
        </table>
        <p style="color: #4b5563; font-size: 14px;">Une action de déstockage, de promotion ou de mise au rebut peut être requise.</p>
        <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
          Ce message a été généré automatiquement par le système StockPro Ziguinchor.
        </div>
      </div>
    </div>
  `;
};

export const emailService = {
  sendAlertEmail,
  getStockAlertHtmlTemplate,
  getExpiryAlertHtmlTemplate,
};
