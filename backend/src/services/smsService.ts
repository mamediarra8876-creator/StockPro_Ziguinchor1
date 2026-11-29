/**
 * SMS Service — Africa's Talking (HTTP REST implementation)
 * Uses Node.js native fetch (available since Node 18+) instead of the
 * 'africastalking' npm package which pulls grpc (incompatible with Node v24).
 */
import { env } from '../config/env';

const AT_BASE_URL = 'https://api.africastalking.com/version1/messaging';
const AT_SANDBOX_URL = 'https://api.sandbox.africastalking.com/version1/messaging';

const isSandbox = !env.AT_API_KEY || env.AT_API_KEY === 'sandbox' || env.AT_API_KEY === 'test';
const apiUrl = isSandbox ? AT_SANDBOX_URL : AT_BASE_URL;

const normalizePhone = (to: string): string => {
  const trimmed = to.trim();
  if (trimmed.startsWith('+')) return trimmed;
  if (trimmed.startsWith('221')) return '+' + trimmed;
  return '+221' + trimmed;
};

export const sendSMS = async (to: string, message: string): Promise<boolean> => {
  const formattedNumber = normalizePhone(to);

  // Console fallback in test or when no credentials configured
  if (process.env.NODE_ENV === 'test' || !env.AT_API_KEY || !env.AT_USERNAME) {
    console.log(`[SMSService Sandbox] To: ${formattedNumber} | Message: ${message}`);
    return true;
  }

  try {
    const params = new URLSearchParams({
      username: env.AT_USERNAME,
      to: formattedNumber,
      message,
      ...(env.AT_SENDER_ID ? { from: env.AT_SENDER_ID } : {}),
    });

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        apiKey: env.AT_API_KEY,
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`[SMSService] HTTP error ${response.status}: ${text}`);
      // Fallback log on error
      console.log(`[SMSService Fallback] To: ${formattedNumber} | Message: ${message}`);
      return false;
    }

    const data = await response.json() as any;
    console.log('[SMSService] SMS envoyé:', data);
    return true;
  } catch (error) {
    console.error('[SMSService] Erreur envoi SMS, fallback console:', error);
    console.log(`[SMSService Fallback] To: ${formattedNumber} | Message: ${message}`);
    return false;
  }
};

export const smsService = {
  sendSMS,
};
