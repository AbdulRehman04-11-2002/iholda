import { useKeyboardState } from 'react-native-keyboard-controller';

export const useKeyboardVisible = () => {
  return useKeyboardState(state => state.isVisible);
};
