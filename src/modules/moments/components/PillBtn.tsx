import { TouchableOpacity, Text } from 'react-native';
import { sW } from '../../../utils/helpers';
import { SPACING } from '../../../utils/constants';

const PillBtn = ({ lbl, bg, tClr, onPress, style = {}, isSelected }: any) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: bg || '#fff',
        width: sW / 2 - SPACING * 2,
        alignContent: 'center',
        alignItems: 'center',
        borderRadius: 50,
        paddingVertical: SPACING / 2,
        borderWidth: isSelected ? 0 : 1,
        ...style,
      }}>
      <Text
        style={{
          color: tClr,
          fontWeight: '800',
        }}>
        {lbl}
      </Text>
    </TouchableOpacity>
  );
};

export default PillBtn;
