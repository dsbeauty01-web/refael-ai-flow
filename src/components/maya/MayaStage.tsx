import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useT } from '@/components/refael/i18n';
import { MAYA_IDLE, MAYA_POSTER, MAYA_SPEAKING } from '@/config/avatars';
import { Button } from '@/components/ui/button';
import { SoundButton, useSound } from '@/components/site/autoplay';
import { WhatsAppGlyph } from '@/components/site/icons';

/** Recorded clips retain the existing wake flow, with no labels over the footage. */
export default function MayaStage({ clip, speakOnWake = true, overlay, className = '', hero = false }: {
  clip?: string;
  speakOnWake?: boolean;
  overlay?: ReactNode;
  className?: string;
  hero?: boolean;
}) {
  const { pick, language } = useT();
  const [speaking, setSpeaking] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { muted, toggle } = useSound(videoRef);
  const speakingSrc = MAYA_SPEAKING[language];
  useEffect(() => {
    if (!speaking) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    v.currentTime = 0;
    v.play().catch(() => setBlocked(true));
  }, [speaking]);
  const wake = () => {
    if (!speakOnWake) return;
    setBlocked(false);
    setSpeaking(true);
    const v = videoRef.current;
    if (v) {
      v.muted = false;
      v.volume = 1;
      v.loop = false;
      v.src = speakingSrc;
      v.load();
      v.play().catch(() => setBlocked(true));
    }
  };
  return (
    <div className={`relative mx-auto w-full max-w-[440px] ${className}`}>
      <div className={`video-frame ${hero ? 'hero-video' : ''}`} data-ratio="9/16">
        <video
          ref={videoRef}
          src={speaking ? speakingSrc : clip ?? MAYA_IDLE}
          poster={MAYA_POSTER}
          autoPlay
          muted={!speaking}
          playsInline
          preload={hero ? 'metadata' : 'none'}
          loop={!speaking}
          onEnded={() => setSpeaking(false)}
          className="w-full h-auto"
          aria-label={pick('מיה, אווטארית חיה בגוף מלא', 'Maya, a full-body live avatar', 'มายา อวตารเสมือนจริงแบบเต็มตัว')}
        />
        <SoundButton muted={muted} onClick={() => speaking ? toggle() : wake()} className="absolute bottom-3 right-3" />
      </div>
      {overlay && <div className="mt-2">{overlay}</div>}
      {speaking && !blocked && <p className="video-caption">{pick('הקול שלה, חי', 'Her real voice', 'เสียงจริงของมายา')}</p>}
      {blocked && (
        <Button variant="outline" onClick={() => {
          const v = videoRef.current;
          if (v) { v.muted = false; v.play().then(() => setBlocked(false)).catch(() => {}); }
        }} className="mt-2 h-auto whitespace-normal">
          {pick('הדפדפן חסם את הקול, הקישו להפעלה', 'Your browser blocked the sound, tap to play', 'เบราว์เซอร์บล็อกเสียงไว้ แตะเพื่อเล่น')}
        </Button>
      )}
      {speakOnWake && (
        <div className="mt-6 flex justify-center">
          <Button onClick={wake} className="primary-cta h-auto px-7 py-3.5 text-[0.95rem]">
            <WhatsAppGlyph className="w-5 h-5" />
            {pick('דברו איתה עכשיו', 'Talk to her now', 'คุยกับมายาตอนนี้')}
          </Button>
        </div>
      )}
    </div>
  );
}
