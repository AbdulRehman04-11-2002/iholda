import { View, Text, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import Animated, { SlideInDown } from 'react-native-reanimated';
import Modal from 'react-native-modal';
import Tooltip from 'react-native-walkthrough-tooltip';


interface Props {
  visible: boolean;
  onClose: any;
  text: string;
}

const TextInfoModal = ({ visible, onClose, text }: Props) => {
  return ( 
<Tooltip
  isVisible={visible}
  content={<Text className="text-[#545454] font-Regular text-[12px]">{text}</Text>}
  placement="top"
  onClose={() => onClose()}
>
</Tooltip>
  );
};

export default TextInfoModal;
