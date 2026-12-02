import { regionStats } from '../lib/data';
export const GET = () => new Response(`# zubarivpolsku.cz
> Přehled polských zubních klinik do zhruba 30–40 minut od české hranice pro české pacienty, s dojezdem z českých měst a průvodcem, jak si ošetření nechat proplatit českou zdravotní pojišťovnou.

## Oblasti
${regionStats.map((r) => `- [Zubař v Polsku ${r.loc}](https://www.zubarivpolsku.cz/oblast/${r.slug}): ${r.count} klinik`).join('\n')}

## Průvodce
- [Jak si nechat proplatit zubaře v Polsku](https://www.zubarivpolsku.cz/pruvodce/jak-si-nechat-proplatit-zubare-v-polsku)
- [Polský zubař na českou pojišťovnu](https://www.zubarivpolsku.cz/pruvodce/zubar-v-polsku-na-pojistovnu)
- [Kolik proplatí pojišťovna](https://www.zubarivpolsku.cz/pruvodce/kolik-proplati-pojistovna)
- [Na co si dát pozor](https://www.zubarivpolsku.cz/pruvodce/na-co-si-dat-pozor)
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
