import M4Help from '@/components/M4Help';
import PageHeader from '@/components/PageHeader';
import { CallStrip, Faq, Section } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Эвакуатор на трассе М-4 «Дон», Ростов — круглосуточно',
  description: 'Сломались на трассе М-4 «Дон» в районе Ростова? Позвоните диспетчеру 24/7 или отправьте километр, направление, ориентир или координаты — без адреса назначения.',
  path: '/uslugi/m4-don/',
});

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/m4-don/', label: 'М-4 «Дон»' }]}
        title="Эвакуатор на трассе М-4 «Дон»"
        intro="Укажите километр трассы или отправьте своё местоположение диспетчеру. Или просто позвоните — на связи круглосуточно."
      />
      <div className="wrap pb-10">
        <M4Help />
      </div>
      <Section title="Что дальше">
        <ol className="rule max-w-[760px] border-y border-line">
          <li className="py-4">Диспетчер перезвонит и уточнит место и состояние машины.</li>
          <li className="py-4">Назовёт цену до выезда. За городом — 60&nbsp;₽/км в одну сторону плюс погрузка <span className="nw">от 1 490 ₽</span>.</li>
          <li className="py-4">Отвезём машину в сервис, на стоянку, домой или в другой город.</li>
        </ol>
      </Section>
      <Section tone="surface" title="Вопросы">
        <Faq
          items={[
            ['Можно без адреса назначения?', 'Да. Достаточно места поломки — куда везти, обсудим по телефону.'],
            ['Что если не разрешить геолокацию?', 'Ничего страшного: укажите номер километрового столба, направление и ближайший ориентир или АЗС.'],
            ['Сколько ждать эвакуатор на трассе?', 'Время подачи зависит от места и наличия свободной машины — диспетчер назовёт его при звонке.'],
          ]}
        />
      </Section>
      <CallStrip text="Сломались прямо сейчас? Звоните." />
    </>
  );
}
