import { v4 as uuidv4 } from 'uuid';

// In-memory store for demo
const payments = new Map<string, { statut: string; telephone: string; montant: number }>();

export const waveService = {
  async initiatePayment(telephone: string, montant: number) {
    const waveRef = 'WAVE-' + uuidv4().substring(0, 8).toUpperCase();
    payments.set(waveRef, { statut: 'EN_ATTENTE', telephone, montant });
    // Simulate async payment processing (random outcome after 10s)
    return { waveRef, statut: 'EN_ATTENTE' };
  },

  async checkPayment(waveRef: string) {
    const payment = payments.get(waveRef);
    if (!payment) throw new Error('Payment not found');
    return { statut: payment.statut, waveRef };
  },

  async simulateWebhook(waveRef: string, statut: 'PAYE' | 'LITIGE') {
    const payment = payments.get(waveRef);
    if (!payment) throw new Error('Payment not found');
    payment.statut = statut;
    payments.set(waveRef, payment);
    return { waveRef, statut: payment.statut };
  },

  // Helper method for unit tests or status inspection
  _getPayment(waveRef: string) {
    return payments.get(waveRef);
  },

  _clear() {
    payments.clear();
  },
};
