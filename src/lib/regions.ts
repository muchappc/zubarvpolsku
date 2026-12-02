export type Region = {
  slug: string; name: string; short: string; loc: string; czTowns: string[]; plTowns: string[]; intro: string;
};
// Oblasti podle nejbližšího českého města. „loc“ = 6. pád pro nadpisy („zubař v Polsku u …“).
export const REGIONS: Region[] = [
  { slug: 'ostravsko-karvinsko-tesinsko', name: 'Ostravsko, Karvinsko a Těšínsko', short: 'Ostrava, Karviná, Těšín', loc: 'u Ostravy, Karviné a Těšína',
    czTowns: ['Ostrava', 'Karviná', 'Havířov', 'Český Těšín', 'Třinec', 'Bohumín', 'Orlová', 'Jablunkov'],
    plTowns: ['Cieszyn', 'Jastrzębie-Zdrój', 'Wodzisław Śląski', 'Godów', 'Gorzyce', 'Ustroń', 'Rybnik'],
    intro: 'Nejhustší síť polských ordinací je hned za hranicí u Karviné, Bohumína a Českého Těšína. Do polského Cieszyna se z Českého Těšína dojde pěšky přes most, do Godówa nebo Gorzyc je to z Karviné a Bohumína kolem deseti minut autem.' },
  { slug: 'opavsko-hlucinsko', name: 'Opavsko a Hlučínsko', short: 'Opava, Hlučín', loc: 'u Opavy a Hlučína',
    czTowns: ['Opava', 'Hlučín', 'Kravaře'], plTowns: ['Racibórz', 'Kietrz', 'Krzyżanowice'],
    intro: 'Pro Opavsko a Hlučínsko je nejbližším větším polským městem Racibórz (Ratiboř). Z Hlučína nebo Opavy se tam dostanete zhruba za půl hodiny.' },
  { slug: 'krnovsko-osoblazsko', name: 'Krnovsko a Osoblažsko', short: 'Krnov, Osoblaha', loc: 'u Krnova a Osoblahy',
    czTowns: ['Krnov', 'Bruntál', 'Osoblaha', 'Město Albrechtice'], plTowns: ['Głubczyce', 'Prudnik', 'Biała'],
    intro: 'Z Krnova je to do polských Głubczyc kolem dvaceti minut, z Osoblažska do Prudniku nebo Białé ještě blíž.' },
  { slug: 'jesenicko', name: 'Jesenicko', short: 'Jeseník, Zlaté Hory, Javorník', loc: 'u Jeseníku',
    czTowns: ['Jeseník', 'Zlaté Hory', 'Javorník', 'Mikulovice'], plTowns: ['Głuchołazy', 'Nysa', 'Paczków', 'Otmuchów'],
    intro: 'Głuchołazy leží jen pár kilometrů od Mikulovic a Zlatých Hor, Paczków je kousek za Javorníkem. Větší výběr najdete v Nyse.' },
  { slug: 'nachodsko-broumovsko-kralicko', name: 'Náchodsko, Broumovsko a Králicko', short: 'Náchod, Broumov, Králíky', loc: 'u Náchoda, Broumova a Králík',
    czTowns: ['Náchod', 'Broumov', 'Hronov', 'Police nad Metují', 'Králíky', 'Nové Město nad Metují'], plTowns: ['Kłodzko', 'Nowa Ruda', 'Radków', 'Polanica-Zdrój', 'Międzylesie', 'Bystrzyca Kłodzka'],
    intro: 'Kladsko je oblast, kam Češi za zubaři jezdí nejčastěji. Z Broumova je to do Nowe Rudy nebo Radkówa kolem dvaceti minut, z Králík do Międzylesí ještě méně. Ordinace v Międzylesí má jako jediná smlouvu s českými pojišťovnami.' },
  { slug: 'trutnovsko-krkonose', name: 'Trutnovsko a Krkonoše', short: 'Trutnov, Žacléř', loc: 'u Trutnova a Žacléře',
    czTowns: ['Trutnov', 'Žacléř', 'Vrchlabí', 'Harrachov'], plTowns: ['Kamienna Góra', 'Karpacz', 'Szklarska Poręba', 'Głuszyca', 'Wałbrzych'],
    intro: 'Ze Žacléře je to do Kamienné Góry zhruba dvacet minut, z Harrachova do Szklarske Poręby ještě méně.' },
  { slug: 'liberecko-frydlantsko', name: 'Liberecko a Frýdlantsko', short: 'Liberec, Frýdlant, Hrádek', loc: 'u Liberce a Frýdlantu',
    czTowns: ['Liberec', 'Frýdlant', 'Hrádek nad Nisou', 'Nové Město pod Smrkem', 'Jablonec nad Nisou'], plTowns: ['Bogatynia', 'Zawidów', 'Świeradów-Zdrój', 'Mirsk', 'Zgorzelec'],
    intro: 'Z Hrádku nad Nisou je to do Bogatynie zhruba čtvrt hodiny, z Nového Města pod Smrkem do Świeradówa-Zdroje ještě méně.' },
];
export const REGION_BY_SLUG = Object.fromEntries(REGIONS.map((r) => [r.slug, r])) as Record<string, Region>;
