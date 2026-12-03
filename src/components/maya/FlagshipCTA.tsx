import { WhatsAppGlyph } from '@/components/site/icons';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useT } from '@/components/refael/i18n';
import FadeUp from '@/components/refael/FadeUp';
import { N8N_LEAD_WEBHOOK, WHATSAPP_URL } from '@/config/avatars';
import { trackLeadSubmit, trackLeadError, trackWhatsAppClick, getStoredUtm } from '@/lib/analytics';

type State = 'idle' | 'submitting' | 'success' | 'error';

/** Submitted by English value so leads stay comparable in the inbox. */
const FIELDS = [
  { value: 'Clinic',   he: 'מרפאה',   en: 'Clinic', th: 'คลินิก' },
  { value: 'Office',   he: 'משרד',    en: 'Office', th: 'สำนักงาน' },
  { value: 'Store',    he: 'חנות',    en: 'Store', th: 'ร้านค้า' },
  { value: 'Museum',   he: 'מוזיאון', en: 'Museum', th: 'พิพิธภัณฑ์' },
  { value: 'Other',    he: 'אחר',     en: 'Other', th: 'อื่นๆ' },
];

export default function FlagshipCTA() {
  const { pick, tr, fontDisplay, language } = useT();
  const [state, setState] = useState<State>('idle');
  const [form, setForm] = useState({ name: '', company: '', field: '', phone: '', use: '' });

  function whatsappFallback() {
    const lines = [
      pick('היי רפאל, אני רוצה מאיה:', 'Hi Refael, I want a Maya:', 'สวัสดีคุณราฟาเอล สนใจอยากได้มายา:'),
      `${pick('שם', 'Name', 'ชื่อ')}: ${form.name}`,
      `${pick('עסק', 'Business', 'ธุรกิจ')}: ${form.company}`,
      `${pick('תחום', 'Field', 'ประเภทธุรกิจ')}: ${form.field}`,
      `${pick('טלפון', 'Phone', 'โทรศัพท์')}: ${form.phone}`,
      form.use ? `${pick('מה היא תעשה אצלי', 'What she\'ll do', 'งานที่อยากให้มายาทำ')}: ${form.use}` : '',
    ].filter(Boolean);
    return `${WHATSAPP_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.phone || !form.field) return;
    setState('submitting');
    try {
      const res = await fetch(N8N_LEAD_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, place: form.field, source: 'maya flagship', language, utm: getStoredUtm() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('success');
      trackLeadSubmit('maya_flagship', language);
      setForm({ name: '', company: '', field: '', phone: '', use: '' });
    } catch {
      // A dead webhook must never swallow a lead — hand them to WhatsApp with
      // everything already written out.
      setState('error');
      trackLeadError('maya_flagship');
      trackWhatsAppClick('maya_flagship_fallback');
      window.open(whatsappFallback(), '_blank', 'noopener,noreferrer');
    }
  }

  const inputCls =
    'w-full bg-paper/70 border border-ink/15 rounded-xl px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted-foreground/60 focus:border-live-a focus:outline-none transition-colors [color-scheme:light]';

  return (
    <section id="contact" className="relative hero-bg py-24 sm:py-32 px-5">
      <div className="absolute inset-0 grid-veil pointer-events-none" aria-hidden />
      <div className="relative max-w-[720px] mx-auto text-center">
        <FadeUp>
          <h2 className={`${fontDisplay} text-[clamp(2.1rem,5vw,3.4rem)] leading-[1.1] text-ink`}>
            {pick('רוצים מאיה משלכם?', 'Want your own Maya?', 'อยากมีมายาเป็นของตัวเองไหม?')}
          </h2>
          <p className="mt-4 text-[1.05rem] text-muted-foreground">
            {pick('ספרו לנו על העסק, ומאיה עצמה תחזור אליכם. באמת.', 'Tell us about your business, and Maya herself will call you back. Really.', 'เล่าเรื่องธุรกิจของคุณให้เราฟัง แล้วมายาจะเป็นคนโทรกลับหาคุณเอง ไม่ได้พูดเล่น')}
          </p>
        </FadeUp>

        <FadeUp className="w-full">
          <form onSubmit={onSubmit} className="surface p-6 sm:p-8 mt-10 space-y-4 text-start">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fc-name" className="block text-[0.8rem] font-semibold text-ink/70 mb-2">{pick('שם', 'Name', 'ชื่อ')} *</label>
                <input id="fc-name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label htmlFor="fc-company" className="block text-[0.8rem] font-semibold text-ink/70 mb-2">{pick('עסק', 'Business', 'ธุรกิจ')}</label>
                <input id="fc-company" value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} className={inputCls} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fc-field" className="block text-[0.8rem] font-semibold text-ink/70 mb-2">{pick('תחום', 'Field', 'ประเภทธุรกิจ')} *</label>
                <select id="fc-field" required value={form.field} onChange={e => setForm(f => ({ ...f, field: e.target.value }))} className={`${inputCls} appearance-none`}>
                  <option value="" disabled>{pick('בחרו…', 'Select…', 'เลือก…')}</option>
                  {FIELDS.map(p => <option key={p.value} value={p.value}>{tr(p)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="fc-phone" className="block text-[0.8rem] font-semibold text-ink/70 mb-2">{pick('טלפון', 'Phone', 'โทรศัพท์')} *</label>
                <input id="fc-phone" required type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={inputCls} />
              </div>
            </div>
            <div>
              <label htmlFor="fc-message" className="block text-[0.8rem] font-semibold text-ink/70 mb-2">
                {pick('מה היא תעשה אצלכם?', 'What will she do for you?', 'อยากให้มายาช่วยงานอะไร?')}
              </label>
              <textarea id="fc-message"
                rows={3}
                value={form.use}
                onChange={e => setForm(f => ({ ...f, use: e.target.value }))}
                placeholder={pick('למשל: מקבלת מטופלים בקליניקה, קובעת תורים, עונה על שאלות…', 'e.g. greets patients at the clinic, books appointments, answers questions…', 'เช่น ต้อนรับคนไข้ที่คลินิก นัดหมาย ตอบคำถาม…')}
                className={`${inputCls} resize-none`}
              />
            </div>

            <Button
              type="submit"
              disabled={state === 'submitting'}
              className="w-full bg-live-gradient text-white font-semibold py-3.5 rounded-full text-[0.95rem] shadow-[0_10px_28px_-10px_rgba(0,184,217,0.55)] hover:brightness-110 transition disabled:opacity-60"
            >
              <WhatsAppGlyph className="w-5 h-5" />
              {state === 'submitting' ? pick('שולח…', 'Sending…', 'กำลังส่ง…') : pick('היא תחזור אליכם', 'She\'ll call you back', 'ให้มายาโทรกลับ')}
            </Button>

            {state === 'success' && (
              <p className="text-[0.9rem] font-semibold text-live-gradient">{pick('קיבלנו! נחזור אליכם עוד היום.', 'Got it! We\'ll get back to you today.', 'ได้รับข้อมูลแล้ว! เราจะติดต่อกลับภายในวันนี้')}</p>
            )}
            {state === 'error' && (
              <div className="text-[0.9rem] text-muted-foreground">
                {pick('פתחנו לכם וואטסאפ עם הפרטים, רק תשלחו. אם לא נפתח:', 'We opened WhatsApp with your details, just hit send. If it didn\'t open:', 'เราเปิด WhatsApp พร้อมข้อมูลของคุณไว้แล้ว แค่กดส่ง หากหน้าต่างไม่เปิดขึ้นมา:')}{' '}
                <a href={whatsappFallback()} target="_blank" rel="noopener noreferrer" className="text-live-gradient font-semibold underline">WhatsApp</a>
              </div>
            )}
          </form>
        </FadeUp>

        <FadeUp>
          <p className="mt-8 text-[0.82rem] text-muted-foreground tracking-wide">
            {pick(
              'נבנה בישראל · קוד פתוח · הדמות והידע בבעלות הלקוח · אפס נעילה לספק',
              'Built in Israel · open source · the figure and knowledge are the client\'s · zero vendor lock-in', 'พัฒนาในอิสราเอล · โอเพนซอร์ส · ตัวละครและข้อมูลความรู้เป็นของลูกค้า · ไม่ผูกขาดกับผู้ให้บริการรายใด'
            )}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
