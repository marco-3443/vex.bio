import { sanitizeText } from './securityShield.js';

export function escapeHtml(value) {
  return sanitizeText(value);
}
