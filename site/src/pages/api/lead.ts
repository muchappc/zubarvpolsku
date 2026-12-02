import { handler, json, db, str, email, hash, sendMail, adminEmail, siteUrl, rateLimit, HttpError } from '../../lib/server';
import { clinics } from '../../lib/data';
import { REGION_BY_SLUG } from '../../lib/regions';
export const prerender = false;

const TREATMENTS: Record<string, string> = {
  prohlidka: 'Prohlídka / registrace', plomba: 'Plomby a běžné ošetření', hygiena: 'Dentální hygiena',
  korunky: 'Korunky, můstky, protézy', implantaty: 'Implantáty', bolest: 'Bolest / akutní ošetření', jine: 'Jiné',
};
const INSURERS = ['VZP (111)', 'VoZP (201)', 'ČPZP (205)', 'OZP (207)', 'ZPŠ (209)', 'ZP MV ČR (211)', 'RBP (213)'];

export const POST = handler(async (b, { ip }) => {
  const name = str(b.name, { min: 3, max: 100, name: 'Jméno' });
  const phone = str(b.phone, { min: 9, max: 30, name: 'Telefon' });
  const mail = email(b.email);
  const message = str(b.message, { max: 2000, name: 'Zpráva' });
  const treatment = TREATMENTS[b.treatment] ?? 'Jiné';
  const insurer = INSURERS.includes(b.insurer) ? b.insurer : 'neuvedeno';
  const clinic = b.clinic ? clinics.find((c) => c.slug === b.clinic) : undefined;
  const region = REGION_BY_SLUG[b.region]?.slug ?? clinic?.region ?? null;
  if (!b.consent) throw new HttpError(400, 'Pro odeslání potřebuji váš souhlas se zpracováním údajů.');
  const ih = ip ? hash(ip) : null;
  await rateLimit(ih);

  const { error } = await db().from('leads').insert({
    kind: 'patient', clinic_slug: clinic?.slug ?? null, name, phone, email: mail, region, treatment, insurer, message, ip_hash: ih,
  });
  if (error) throw error;

  const where = clinic ? `${clinic.display_name}, ${clinic.city} (${siteUrl()}/klinika/${clinic.slug})` : region ? REGION_BY_SLUG[region].name : 'neuvedeno';
  if (adminEmail().length) await sendMail({
    to: adminEmail(), replyTo: mail,
    subject: `[zubarivpolsku] Poptávka: ${treatment}${clinic ? ' – ' + clinic.display_name : region ? ' – ' + REGION_BY_SLUG[region].short : ''}`,
    text: `Nová poptávka z webu zubarivpolsku.cz\n\nKlinika / oblast: ${where}\nZájem o: ${treatment}\nJméno: ${name}\nTelefon: ${phone}\nE-mail: ${mail}\nPojišťovna: ${insurer}\n\n${message || '(bez zprávy)'}`,
  });
  await sendMail({
    to: mail,
    subject: 'Poptávku jsem přijal – zubarivpolsku.cz',
    text: `Dobrý den,\n\nděkuji za poptávku (${treatment}${clinic ? ', ' + clinic.display_name : ''}). Ověřím volné termíny u kliniky a ozvu se vám na telefon ${phone} nebo e-mail, obvykle do dvou pracovních dnů.\n\nO tom, jestli vás klinika přijme, rozhoduje vždy klinika. Než se ozvu, můžete si přečíst, jak si nechat ošetření proplatit pojišťovnou: ${siteUrl()}/pruvodce/jak-si-nechat-proplatit-zubare-v-polsku\n\nMartin Mucha\nzubarivpolsku.cz`,
  });
  return json({ ok: true, message: 'Hotovo, poptávku jsem přijal. Potvrzení najdete v e-mailu a ozvu se vám, jakmile ověřím termíny.' });
});
