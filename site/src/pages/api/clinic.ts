import { handler, json, db, str, email, hash, sendMail, adminEmail, rateLimit, HttpError } from '../../lib/server';
export const prerender = false;

// Zgłoszenie gabinetu (polski formularz na /dla-gabinetow).
export const POST = handler(async (b, { ip }) => {
  const lang = b.lang === 'cs' ? 'cs' : 'pl';
  const t = (pl: string, cs: string) => (lang === 'pl' ? pl : cs);
  const clinic_name = str(b.clinic_name, { min: 2, max: 150, name: t('Nazwa gabinetu', 'Název kliniky') });
  const name = str(b.name, { min: 2, max: 100, name: t('Imię i nazwisko', 'Jméno') });
  const phone = str(b.phone, { min: 9, max: 30, name: t('Telefon', 'Telefon') });
  const mail = email(b.email);
  const city = str(b.city, { min: 2, max: 80, name: t('Miejscowość', 'Město') });
  const message = str(b.message, { max: 2000, name: t('Wiadomość', 'Zpráva') });
  if (!b.consent) throw new HttpError(400, t('Prosimy o zgodę na przetwarzanie danych.', 'Pro odeslání potřebuji souhlas se zpracováním údajů.'));
  const ih = ip ? hash(ip) : null;
  await rateLimit(ih, 3);
  const { error } = await db().from('leads').insert({ kind: 'clinic', clinic_name, name, phone, email: mail, region: city, message, lang, ip_hash: ih });
  if (error) throw error;
  if (adminEmail().length) await sendMail({
    to: adminEmail(), replyTo: mail, subject: `[zubarivpolsku] Klinika se hlásí: ${clinic_name} (${city})`,
    text: `Klinika: ${clinic_name}\nMěsto: ${city}\nKontakt: ${name}\nTelefon: ${phone}\nE-mail: ${mail}\nJazyk formuláře: ${lang}\n\n${message || '(bez zprávy)'}`,
  });
  return json({ ok: true, message: t('Dziękuję! Odezwę się w ciągu dwóch dni roboczych.', 'Děkuji, ozvu se do dvou pracovních dnů.') });
});
