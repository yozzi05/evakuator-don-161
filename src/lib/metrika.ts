// Яндекс Метрика: номер счётчика задаётся при сборке (NEXT_PUBLIC_YM_ID).
// Без номера счётчик не подключается, а goal() ничего не делает.

export const YM_ID = Number(process.env.NEXT_PUBLIC_YM_ID) || 0;

/** Цели для Директа. В Метрике создаются как цели «JavaScript-событие» с этими идентификаторами. */
export const GOALS = {
  call: 'call', // нажали на телефон
  max: 'max', // перешли в чат MAX
  calc: 'calc', // калькулятор показал цену
  orderOpen: 'order_open', // открыли форму заказа
  orderSend: 'order_send', // заявка отправлена или передана в MAX
  geo: 'geo', // отправили геопозицию с трассы
} as const;
export type Goal = (typeof GOALS)[keyof typeof GOALS];

type Ym = (id: number, method: string, ...args: unknown[]) => void;

export function goal(name: Goal, params?: Record<string, unknown>) {
  if (!YM_ID || typeof window === 'undefined') return;
  const ym = (window as unknown as { ym?: Ym }).ym;
  if (typeof ym === 'function') ym(YM_ID, 'reachGoal', name, params);
}
