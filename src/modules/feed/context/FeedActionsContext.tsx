import React, { createContext, useContext } from 'react';

export type OpenPostOptionsPayload = {
  postId: string;
  userId1?: string;
  userId2?: string;
  createdBy: boolean;
  metId?: string;
  data?: unknown;
  activeMediaIndex?: number;
};

export type FeedActions = {
  openPostOptions: (payload: OpenPostOptionsPayload) => void;
  openShare: (postId: string) => void;
};

const FeedActionsContext = createContext<FeedActions | null>(null);

export const FeedActionsProvider = FeedActionsContext.Provider;

export const useFeedActions = (): FeedActions => {
  const ctx = useContext(FeedActionsContext);
  if (!ctx) throw new Error('useFeedActions must be used within FeedActionsProvider');
  return ctx;
};

