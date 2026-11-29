import { describe, it, expect, beforeEach } from 'vitest';
import { waveService } from '../../src/services/waveService';

describe('WaveService Unit Tests', () => {
  beforeEach(() => {
    waveService._clear();
  });

  it('devrait initier un paiement Wave avec référence unique et statut EN_ATTENTE', async () => {
    const telephone = '+221775551234';
    const montant = 15000;

    const result = await waveService.initiatePayment(telephone, montant);

    expect(result).toBeDefined();
    expect(result.statut).toBe('EN_ATTENTE');
    expect(result.waveRef).toMatch(/^WAVE-[A-Z0-9]{8}$/);

    const paymentRecord = waveService._getPayment(result.waveRef);
    expect(paymentRecord).toBeDefined();
    expect(paymentRecord?.montant).toBe(15000);
    expect(paymentRecord?.telephone).toBe(telephone);
  });

  it('devrait vérifier un paiement existant par sa référence Wave', async () => {
    const payment = await waveService.initiatePayment('+221770001122', 45000);

    const statusCheck = await waveService.checkPayment(payment.waveRef);
    expect(statusCheck.waveRef).toBe(payment.waveRef);
    expect(statusCheck.statut).toBe('EN_ATTENTE');
  });

  it('devrait lever une erreur lors de la vérification d\'un paiement inexistant', async () => {
    await expect(waveService.checkPayment('WAVE-INEXISTANT')).rejects.toThrow('Payment not found');
  });

  it('devrait mettre à jour le statut du paiement lors d\'un webhook simulé', async () => {
    const payment = await waveService.initiatePayment('+221778889900', 32000);

    const updated = await waveService.simulateWebhook(payment.waveRef, 'PAYE');
    expect(updated.statut).toBe('PAYE');

    const statusAfterWebhook = await waveService.checkPayment(payment.waveRef);
    expect(statusAfterWebhook.statut).toBe('PAYE');
  });

  it('devrait supporter le statut LITIGE lors d\'un webhook simulé', async () => {
    const payment = await waveService.initiatePayment('+221778889900', 10000);

    const updated = await waveService.simulateWebhook(payment.waveRef, 'LITIGE');
    expect(updated.statut).toBe('LITIGE');

    const statusAfterWebhook = await waveService.checkPayment(payment.waveRef);
    expect(statusAfterWebhook.statut).toBe('LITIGE');
  });

  it('devrait lever une erreur si le webhook concerne une référence inconnue', async () => {
    await expect(waveService.simulateWebhook('WAVE-UNKNOWN', 'PAYE')).rejects.toThrow('Payment not found');
  });
});
