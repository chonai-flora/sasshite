import { useEffect, useState } from 'react';
import type { QuotaResponse } from '../ai/protocol';
import { getQuota } from './api';

export type QuotaState = { kind: 'loading' } | { kind: 'unknown' } | { kind: 'ready'; value: QuotaResponse };

export const useQuota = () => {
  const [quota, setQuota] = useState<QuotaState>({ kind: 'loading' });

  const refresh = () => {
    getQuota()
      .then((value) => setQuota(value === null ? { kind: 'unknown' } : { kind: 'ready', value }))
      .catch(() => setQuota({ kind: 'unknown' }));
  };

  useEffect(refresh, [refresh]);

  return { quota, refresh };
};
