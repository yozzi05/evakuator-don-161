// Карта редиректов со старого сайта на новые адреса.
// Сохранённые URL (/uslugi/, /uslugi/mezhgorod/, /uslugi/m4-don/, /ceny/, /avtopark/,
// /rayony/, /kontakty/, /privacy/, /soglasie-na-obrabotku-personalnyh-dannyh/, /cookies/)
// существуют и в новой версии и редиректов не требуют.

export const LEGACY_REDIRECTS: { source: string; destination: string }[] = [
  { source: '/uslugi/evakuaciya-posle-dtp/', destination: '/uslugi/' },
  { source: '/uslugi/evakuator-manipulyator/', destination: '/ceny/' },
  { source: '/uslugi/legkovye-avtomobili/', destination: '/ceny/' },
  { source: '/uslugi/krossovery-i-vnedorozhniki/', destination: '/ceny/' },
  { source: '/uslugi/miniveny/', destination: '/ceny/' },
  { source: '/uslugi/gazeli-i-kommercheskiy-transport/', destination: '/ceny/' },
  { source: '/uslugi/mototehnika/', destination: '/ceny/' },
  { source: '/uslugi/spectehnika/', destination: '/ceny/' },
  ...['voroshilovskiy', 'zheleznodorozhnyy', 'kirovskiy', 'leninskiy', 'oktyabrskiy', 'pervomayskiy', 'proletarskiy', 'sovetskiy'].map(
    (d) => ({ source: `/rayony/${d}/`, destination: '/rayony/' }),
  ),
];
