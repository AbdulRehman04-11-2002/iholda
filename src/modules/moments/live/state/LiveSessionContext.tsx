import React, { createContext, useContext, useMemo, useReducer } from 'react';

import { LiveMode, LiveSessionRuntimeState, UnifiedLiveSource } from '../domain/types';
import {
  createLiveSessionInitialState,
  liveSessionReducer,
  LiveSessionAction,
} from './liveSessionReducer';

type LiveSessionContextValue = {
  state: LiveSessionRuntimeState;
  dispatch: React.Dispatch<LiveSessionAction>;
  source?: UnifiedLiveSource;
};

const LiveSessionContext = createContext<LiveSessionContextValue | null>(null);

type LiveSessionProviderProps = {
  children: React.ReactNode;
  mode: LiveMode;
  isViewer: boolean;
  source?: UnifiedLiveSource;
  channelName: string | null;
  streamToken: string | null;
};

export const LiveSessionProvider = ({
  children,
  mode,
  isViewer,
  source,
  channelName,
  streamToken,
}: LiveSessionProviderProps) => {
  const [state, dispatch] = useReducer(
    liveSessionReducer,
    createLiveSessionInitialState(mode, isViewer, channelName, streamToken)
  );

  const value = useMemo(
    () => ({
      state,
      dispatch,
      source,
    }),
    [source, state]
  );

  return <LiveSessionContext.Provider value={value}>{children}</LiveSessionContext.Provider>;
};

export const useLiveSession = () => {
  const context = useContext(LiveSessionContext);

  if (!context) {
    throw new Error('useLiveSession must be used inside LiveSessionProvider');
  }

  return context;
};
