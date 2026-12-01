import { WHATSAPP_URL } from '@/config/avatars';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppGlyph } from './icons';

/** The one CTA a page has: WhatsApp to Refael's number, with a prefilled first line. */
export default function WaButton({
  text,
  label,
  source,
  className = '',
}: {
  text: string;
  label: string;
  source: string;
  className?: string;
}) {
  return (
    <a
      href={`${WHATSAPP_URL}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(source)}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-7 py-3.5 text-[1.05rem] font-bold text-[#06210f] shadow-[0_14px_34px_-10px_rgba(37,211,102,0.7)] transition hover:brightness-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40 ${className}`}
    >
      <WhatsAppGlyph className="h-5 w-5" />
      {label}
    </a>
  );
}
