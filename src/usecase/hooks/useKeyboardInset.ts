import React from 'react';
import { Keyboard, Platform, Dimensions } from 'react-native';

const SHOW_EVENT = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const HIDE_EVENT = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

export const useKeyboardInset = () => {
  const [inset, setInset] = React.useState(0);

  React.useEffect(() => {
    const show = Keyboard.addListener(SHOW_EVENT, (e) =>
      setInset(Math.max(0, Dimensions.get('screen').height - e.endCoordinates.screenY))
    );
    const hide = Keyboard.addListener(HIDE_EVENT, () => setInset(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return inset;
};
