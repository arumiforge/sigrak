/**
 * Indonesian phone and WhatsApp numbers in the browser: the same
 * implementation as the server (app/accounts/phone.ts, D-502), so the
 * input shows `0812-3456-7890` exactly as the server will.
 */
export {
  formatPhone,
  formatPhoneInput,
  maskPhone,
  normalizeWhatsApp,
} from '../../app/accounts/phone'
