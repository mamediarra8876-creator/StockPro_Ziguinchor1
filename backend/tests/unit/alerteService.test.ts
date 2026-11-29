import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkAlertes } from '../../src/services/alerteService';
import { prisma } from '../../src/config/prisma';
import { emailService } from '../../src/services/emailService';
import { smsService } from '../../src/services/smsService';

vi.mock('../../src/config/prisma', () => ({
  prisma: {
    alerte: {
      findMany: vi.fn(),
      update: vi.fn(),
    },
    historiqueAlerte: {
      create: vi.fn(),
    },
  },
}));

vi.mock('../../src/services/emailService', () => ({
  emailService: {
    sendAlertEmail: vi.fn().mockResolvedValue(true),
    getStockAlertHtmlTemplate: vi.fn().mockReturnValue('<html>mock-stock</html>'),
    getExpiryAlertHtmlTemplate: vi.fn().mockReturnValue('<html>mock-expiry</html>'),
  },
}));

vi.mock('../../src/services/smsService', () => ({
  smsService: {
    sendSMS: vi.fn().mockResolvedValue(true),
  },
}));

describe('AlerteService Unit Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait déclencher une alerte de STOCK_MIN quand le stock est inférieur ou égal au seuil', async () => {
    const mockStockAlerts = [
      {
        id: 'alerte-1',
        type: 'STOCK_MIN',
        seuil: 10,
        active: true,
        notifEmail: true,
        notifSMS: true,
        produit: {
          id: 'prod-1',
          nom: 'Riz Dina 25kg',
          stockMin: 10,
          codeBarres: '60440001',
          stockDepots: [
            { quantite: 2 },
            { quantite: 3 },
          ], // total = 5 <= 10
        },
      },
    ];

    (prisma.alerte.findMany as any)
      .mockResolvedValueOnce(mockStockAlerts) // for STOCK_MIN query
      .mockResolvedValueOnce([]); // for PEREMPTION query

    (prisma.historiqueAlerte.create as any).mockResolvedValue({});
    (prisma.alerte.update as any).mockResolvedValue({});

    const result = await checkAlertes();

    expect(result.triggeredCount).toBe(1);
    expect(result.stockAlerts).toContain('Riz Dina 25kg');

    expect(emailService.sendAlertEmail).toHaveBeenCalled();
    expect(smsService.sendSMS).toHaveBeenCalled();
    expect(prisma.historiqueAlerte.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          alerteId: 'alerte-1',
          channels: expect.stringContaining('EMAIL'),
        }),
      })
    );
    expect(prisma.alerte.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'alerte-1' },
      })
    );
  });

  it('ne devrait pas déclencher d\'alerte si le stock dépasse le seuil', async () => {
    const mockStockAlerts = [
      {
        id: 'alerte-2',
        type: 'STOCK_MIN',
        seuil: 5,
        active: true,
        notifEmail: true,
        notifSMS: false,
        produit: {
          id: 'prod-2',
          nom: 'Huile Dinor 5L',
          stockMin: 5,
          stockDepots: [{ quantite: 10 }, { quantite: 15 }], // total = 25 > 5
        },
      },
    ];

    (prisma.alerte.findMany as any)
      .mockResolvedValueOnce(mockStockAlerts)
      .mockResolvedValueOnce([]);

    const result = await checkAlertes();

    expect(result.triggeredCount).toBe(0);
    expect(prisma.historiqueAlerte.create).not.toHaveBeenCalled();
    expect(emailService.sendAlertEmail).not.toHaveBeenCalled();
  });

  it('devrait déclencher une alerte de PEREMPTION quand la date est proche (<= joursAvant)', async () => {
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 10); // Expiration in 10 days

    const mockPeremptionAlerts = [
      {
        id: 'alerte-3',
        type: 'PEREMPTION',
        joursAvant: 30,
        active: true,
        notifEmail: true,
        notifSMS: false,
        produit: {
          id: 'prod-3',
          nom: 'Jus Présséa Mangue 1L',
          codeBarres: '60440009',
          datePeremption: expirationDate,
        },
      },
    ];

    (prisma.alerte.findMany as any)
      .mockResolvedValueOnce([]) // for STOCK_MIN query
      .mockResolvedValueOnce(mockPeremptionAlerts); // for PEREMPTION query

    (prisma.historiqueAlerte.create as any).mockResolvedValue({});
    (prisma.alerte.update as any).mockResolvedValue({});

    const result = await checkAlertes();

    expect(result.triggeredCount).toBe(1);
    expect(result.expiryAlerts).toContain('Jus Présséa Mangue 1L');
    expect(emailService.sendAlertEmail).toHaveBeenCalled();
    expect(smsService.sendSMS).not.toHaveBeenCalled();
    expect(prisma.historiqueAlerte.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          alerteId: 'alerte-3',
          channels: expect.stringContaining('EMAIL'),
        }),
      })
    );
  });
});
