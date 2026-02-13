import { useCallback, useEffect, useRef } from 'react';

import {
  appendUniqueActivities,
  normalizeActivityList,
  uniqueActivities,
} from '../../helpers/activityHelpers';
import { useLiveSession } from '../state/LiveSessionContext';

export const useLiveActivity = () => {
  const { dispatch, state } = useLiveSession();
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const applyActivityPayload = useCallback(
    (activityPayload: any) => {
      const payloadChannel = activityPayload?.channelName ?? activityPayload?.channel;
      const currentState = stateRef.current;
      if (payloadChannel && currentState.channelName && payloadChannel !== currentState.channelName) {
        return;
      }

      const nextLikeCount = Number(activityPayload?.likeCount);
      if (Number.isFinite(nextLikeCount)) {
        dispatch({ type: 'PATCH', payload: { likeCount: Math.max(0, nextLikeCount) } });
      }

      const incomingActivities = normalizeActivityList(activityPayload);
      const isBulkPayload =
        Array.isArray(activityPayload?.activities) || Array.isArray(activityPayload);

      if (isBulkPayload) {
        dispatch({ type: 'SET_ACTIVITIES', payload: uniqueActivities(incomingActivities) });
        return;
      }

      if (!incomingActivities.length) {
        return;
      }

      dispatch({
        type: 'SET_ACTIVITIES',
        payload: appendUniqueActivities(currentState.activities, incomingActivities),
      });
    },
    [dispatch]
  );

  const applyLikePayload = useCallback(
    (payload: any) => {
      const payloadChannel = payload?.channelName ?? payload?.channel;
      const currentState = stateRef.current;
      if (payloadChannel && currentState.channelName && payloadChannel !== currentState.channelName) {
        return;
      }

      const nextLikeCount = Number(payload?.likeCount);
      if (Number.isFinite(nextLikeCount)) {
        dispatch({ type: 'PATCH', payload: { likeCount: nextLikeCount } });
      }

      const incomingActivities = normalizeActivityList(payload);
      if (incomingActivities.length) {
        dispatch({
          type: 'SET_ACTIVITIES',
          payload: appendUniqueActivities(currentState.activities, incomingActivities),
        });
      }
    },
    [dispatch]
  );

  const applyViewerCountPayload = useCallback(
    (payload: any) => {
      const payloadChannel = payload?.channelName ?? payload?.channel;
      const currentState = stateRef.current;
      if (payloadChannel && currentState.channelName && payloadChannel !== currentState.channelName) {
        return;
      }

      const nextViewerCount = Number(payload?.viewerCount);
      if (Number.isFinite(nextViewerCount)) {
        dispatch({ type: 'PATCH', payload: { viewerCount: Math.max(0, nextViewerCount) } });
      }
    },
    [dispatch]
  );

  return {
    applyActivityPayload,
    applyLikePayload,
    applyViewerCountPayload,
  };
};
