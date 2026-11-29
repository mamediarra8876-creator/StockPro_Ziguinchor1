import cron from 'node-cron';
import { prisma } from '../config/prisma';
import { emailService } from './emailService';
import { smsService } from './smsService';
import { env } from '../config/env';

export interface AlertCheckResult {
  triggeredCount: number;
  stockAlerts: string[];
  expiryAlerts: string[];
}

export const checkAlertes = async (): Promise<AlertCheckResult> => {
  const result: AlertCheckResult = {
    triggeredCount: 0,
    stockAlerts: [],
    expiryAlerts: [],
  };

  try {
    // 1. Check STOCK_MIN alerts
    const stockAlerts = await prisma.alerte.findMany({
      where: {
        active: true,
        type: 'STOCK_MIN',
      },
      include: {
        produit: {
          include: {
            stockDepots: true,
          },
        },
      },
    });

    for (const alerte of stockAlerts) {
      if (!alerte.produit) continue;

      const totalStock = alerte.produit.stockDepots.reduce(
        (sum, item) => sum + item.quantite,
        0
      );
      const seuil = alerte.seuil !== null && alerte.seuil !== undefined ? alerte.seuil : alerte.produit.stockMin;

      if (totalStock <= seuil) {
        const message = `Alerte Stock Critique : Le stock total de "${alerte.produit.nom}" est à ${totalStock} (seuil: ${seuil}).`;
        const channels: string[] = [];

        if (alerte.notifEmail) {
          channels.push('EMAIL');
          const html = emailService.getStockAlertHtmlTemplate({
            produitNom: alerte.produit.nom,
            codeBarres: alerte.produit.codeBarres,
            stockActuel: totalStock,
            stockMin: seuil,
          });
          await emailService.sendAlertEmail(
            env.EMAIL_FROM,
            `[StockPro] Alerte Stock Bas - ${alerte.produit.nom}`,
            html
          );
        }

        if (alerte.notifSMS) {
          channels.push('SMS');
          await smsService.sendSMS(
            '+221770000000',
            `[StockPro] Stock critique pour ${alerte.produit.nom}: ${totalStock} restants.`
          );
        }

        await prisma.historiqueAlerte.create({
          data: {
            alerteId: alerte.id,
            message,
            channels: channels.join(','),
          },
        });

        await prisma.alerte.update({
          where: { id: alerte.id },
          data: { lastTriggered: new Date() },
        });

        result.triggeredCount++;
        result.stockAlerts.push(alerte.produit.nom);
      }
    }

    // 2. Check PEREMPTION alerts
    const peremptionAlerts = await prisma.alerte.findMany({
      where: {
        active: true,
        type: 'PEREMPTION',
      },
      include: {
        produit: true,
      },
    });

    const now = new Date();
    for (const alerte of peremptionAlerts) {
      if (!alerte.produit || !alerte.produit.datePeremption) continue;

      const datePeremption = new Date(alerte.produit.datePeremption);
      const diffTime = datePeremption.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const joursAvant = alerte.joursAvant ?? 30;

      if (diffDays <= joursAvant) {
        const dateStr = datePeremption.toLocaleDateString('fr-FR');
        const message = `Alerte Péremption : Le produit "${alerte.produit.nom}" expire le ${dateStr} (dans ${diffDays} jours).`;
        const channels: string[] = [];

        if (alerte.notifEmail) {
          channels.push('EMAIL');
          const html = emailService.getExpiryAlertHtmlTemplate({
            produitNom: alerte.produit.nom,
            codeBarres: alerte.produit.codeBarres,
            datePeremption: dateStr,
            joursRestants: diffDays,
          });
          await emailService.sendAlertEmail(
            env.EMAIL_FROM,
            `[StockPro] Alerte Péremption - ${alerte.produit.nom}`,
            html
          );
        }

        if (alerte.notifSMS) {
          channels.push('SMS');
          await smsService.sendSMS(
            '+221770000000',
            `[StockPro] Péremption imminente pour ${alerte.produit.nom}: expire le ${dateStr}.`
          );
        }

        await prisma.historiqueAlerte.create({
          data: {
            alerteId: alerte.id,
            message,
            channels: channels.join(','),
          },
        });

        await prisma.alerte.update({
          where: { id: alerte.id },
          data: { lastTriggered: new Date() },
        });

        result.triggeredCount++;
        result.expiryAlerts.push(alerte.produit.nom);
      }
    }
  } catch (error) {
    console.error('[AlerteService] Erreur lors de l\'exécution des alertes:', error);
  }

  return result;
};

export const startAlerteCronJob = (): cron.ScheduledTask => {
  console.log('[AlerteService] Planificateur de tâches de vérification d\'alertes démarré (0 * * * *).');
  return cron.schedule('0 * * * *', async () => {
    console.log('[AlerteService] Exécution programmée du contrôle d\'alertes...');
    const res = await checkAlertes();
    console.log(`[AlerteService] Contrôle terminé : ${res.triggeredCount} alertes déclenchées.`);
  });
};

export const alerteService = {
  checkAlertes,
  startAlerteCronJob,
};
