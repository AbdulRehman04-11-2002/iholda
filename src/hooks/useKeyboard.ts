import { useKeyboardState } from 'react-native-keyboard-controller';

export const useKeyboard = () => {
  return useKeyboardState(state => ({
    keyboardHeight: state.isVisible ? state.height : 0,
    isKeyboardVisible: state.isVisible,
  }));
};
