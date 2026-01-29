import { Dimensions } from 'react-native';

export const vh = (number: number) => Dimensions.get('window').height * (number / 100);
