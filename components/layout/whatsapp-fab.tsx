import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

type WhatsAppFabProps = {
  phone?: string;
  whatsappUrl?: string;
};

/**
 * Floating click-to-chat button shown across the public marketing site.
 */
export function WhatsAppFab({ phone, whatsappUrl }: WhatsAppFabProps) {
  const href = whatsappUrl
    ? buildWhatsAppUrl(whatsappUrl)
    : buildWhatsAppUrl(phone);

  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Rub Shoots on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/25 transition-colors hover:bg-[#1EBE5D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
    >
      <WhatsAppIcon className="h-5 w-5" />
      <span className="hidden sm:inline">Chat on WhatsApp</span>
    </a>
  );
}
