import { LiveCapabilities, LiveMode } from './types';

const CAPABILITY_MAP: Record<LiveMode, LiveCapabilities> = {
  casual: {
    cohost: true,
    catalog: false,
    salesActions: false,
  },
  sell: {
    cohost: false,
    catalog: true,
    salesActions: true,
  },
};

export const getLiveCapabilities = (mode: LiveMode): LiveCapabilities => CAPABILITY_MAP[mode];

export const isSellMode = (mode: LiveMode) => mode === 'sell';
