'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { GeoPoint } from '@/lib/geo';
import type { Extras, Quote } from '@/lib/pricing';
import { STATIC_EXPORT } from '@/lib/api-client';
import OrderDialog from './OrderDialog';
import QuickOrder from './QuickOrder';
import { goal, GOALS } from '@/lib/metrika';

export interface CalcSnapshot {
  mode: 'intercity' | 'city';
  from: GeoPoint | null;
  to: GeoPoint | null;
  distanceKm?: number;
  distanceSource?: 'route' | 'manual';
  categoryId?: string;
  extras: Extras;
  quote: Quote;
}

export interface M4Snapshot {
  km: string;
  direction: string;
  landmark: string;
  coords?: { lat: number; lon: number; accuracy?: number };
}

export type OrderRequest =
  | { service: 'individual' | 'shared'; calc: CalcSnapshot }
  | { service: 'help'; m4: M4Snapshot };

interface Ctx {
  snapshot: CalcSnapshot | null;
  setSnapshot: (s: CalcSnapshot | null) => void;
  openOrder: (r: OrderRequest) => void;
  orderOpen: boolean;
  /** Пользователь начал с «Подобрать рейс» до расчёта: после расчёта предлагаем попутку первой. */
  wantShared: boolean;
  setWantShared: (v: boolean) => void;
}

const OrderContext = createContext<Ctx | null>(null);

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrder outside OrderProvider');
  return ctx;
}

// без сервера (GitHub Pages) заявку принять некому: человек звонит или пишет в MAX
const Dialog = STATIC_EXPORT ? QuickOrder : OrderDialog;

export default function OrderProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<CalcSnapshot | null>(null);
  const [request, setRequest] = useState<OrderRequest | null>(null);
  const [wantShared, setWantShared] = useState(false);
  const openOrder = useCallback((r: OrderRequest) => {
    goal(GOALS.orderOpen, { service: r.service });
    setRequest(r);
  }, []);
  const value = useMemo(
    () => ({ snapshot, setSnapshot, openOrder, orderOpen: !!request, wantShared, setWantShared }),
    [snapshot, openOrder, request, wantShared],
  );
  return (
    <OrderContext.Provider value={value}>
      {children}
      {request && <Dialog request={request} onClose={() => setRequest(null)} />}
    </OrderContext.Provider>
  );
}
