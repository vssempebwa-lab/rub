const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Rub Shoots team, I would like to book a photography session.';

/**
 * Builds a WhatsApp click-to-chat URL from either a full wa.me/WhatsApp URL
 * or a phone number such as `+256705500291`.
 */
export function buildWhatsAppUrl(
  value?: string | null,
  message: string = DEFAULT_WHATSAPP_MESSAGE,
): string {
  if (!value) return '';

  const text = message ? `text=${encodeURIComponent(message)}` : '';

  if (/^https?:\/\//i.test(value)) {
    return text ? `${value}${value.includes('?') ? '&' : '?'}${text}` : value;
  }

  const digits = value.replace(/\D/g, '');
  if (!digits) return '';

  return `https://wa.me/${digits}${text ? `?${text}` : ''}`;
}
