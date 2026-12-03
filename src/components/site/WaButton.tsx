import { WHATSAPP_URL } from '@/config/avatars';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppGlyph } from './icons';
import { Button } from '@/components/ui/button';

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
    <Button asChild className={`primary-cta min-h-[52px] h-auto px-7 py-3.5 text-[1.05rem] font-medium ${className}`}>
      <a
        href={`${WHATSAPP_URL}?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWhatsAppClick(source)}
      >
        <WhatsAppGlyph className="h-5 w-5 shrink-0" />
        {label}
      </a>
    </Button>
  );
}
