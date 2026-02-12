import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import socketService from '../../../services/client/Socket';
import { SOCKET_EVENTS } from '../../../services/socket/events';
import {
  getCountdownRouteParams,
  getCreateStreamErrorMessage,
} from '../../../services/socket/live';
import {
  setChannelName,
  setStreamCreatedBy,
  setStreamId,
  setStreamType,
  setStreamToken,
} from '../../../store/golive';

type UseCreateStreamSocketOptions = {
  menuID?: string | null;
  navigation: any;
  onLoadingChange?: (loading: boolean) => void;
  onError?: (errorMessage?: string) => void;
};

export const useCreateStreamSocket = ({
  menuID,
  navigation,
  onLoadingChange,
  onError,
}: UseCreateStreamSocketOptions) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const onCreateStream = (response: any) => {
      const errorMessage = getCreateStreamErrorMessage(response);
      if (errorMessage) {
        onLoadingChange?.(false);
        onError?.(errorMessage);
        return;
      }

      const golive = response?.golive;

      onLoadingChange?.(false);
      dispatch(setChannelName(golive?.channelName));
      dispatch(setStreamToken(golive?.streamToken));
      dispatch(setStreamCreatedBy(golive?.createdBy));
      dispatch(setStreamId(golive?._id));
      dispatch(setStreamType(golive?.streamType ?? null));

      navigation.navigate('GoLiveCountDown', getCountdownRouteParams(golive?.streamType, menuID));
    };

    return socketService.on(SOCKET_EVENTS.CREATE_STREAM, onCreateStream);
  }, [dispatch, menuID, navigation, onError, onLoadingChange]);
};
