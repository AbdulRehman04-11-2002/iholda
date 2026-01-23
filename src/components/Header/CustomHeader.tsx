import React from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icons from '../../components/Icons';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { getHitSlop } from '../../utils/helpers';
import AntDesign from 'react-native-vector-icons/AntDesign';

type Props = {
  title?: string;
  backIconColor?: string;
  showBackIcon?: boolean;
  customTopHeight?: number;
  onPressLeft?: () => void;
  onPressRight?: () => void;
  leftComponent?: React.ReactNode;
  rightComponent?: React.ReactNode;
  centerComponent?: React.ReactNode;
  contextMenu?: React.ReactNode | null;
  extraTitleStyles?: any;
  ShowBackText?: string;
  importIcon?: boolean;
  crossIcon?: boolean;
  customIcon?: React.ReactNode;
};

const CustomHeader = ({
  title,
  onPressRight,
  showBackIcon,
  backIconColor,
  rightComponent,
  centerComponent,
  customTopHeight,
  extraTitleStyles,
  ShowBackText,
  importIcon,
  crossIcon,
  customIcon,
  leftComponent,
  onPressLeft,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const { goBack } = useAppNavigation<{ goBack: () => void }>();

  return (
    <View
      className="flex-row items-center content-center justify-between self-center"
      style={{ marginTop: customTopHeight || top + 8, zIndex: 10 }}>
      <View className="w-1/4">
        {leftComponent ? (
          <Pressable onPress={onPressLeft} hitSlop={getHitSlop({ value: 20 })}>
            {leftComponent}
          </Pressable>
        ) : showBackIcon ? (
          <View className="flex-row items-center gap-[9.5px]">
            <TouchableOpacity onPress={goBack} hitSlop={getHitSlop({ value: 20 })}>
              {customIcon ? (
                customIcon
              ) : !importIcon ? (
                <>
                  {crossIcon ? (
                    <Icons.CrossIcon color={backIconColor} />
                  ) : (
                    <Icons.ArrowLeftIcon color={backIconColor} />
                  )}
                </>
              ) : (
                <AntDesign name="left" color="#000" size={24} />
              )}
            </TouchableOpacity>
            {ShowBackText && (
              <Text className="text-[17px] text-black tracking-[-0.43px]">{ShowBackText}</Text>
            )}
          </View>
        ) : null}
      </View>
      <View className="w-1/2 items-center">
        {title && !centerComponent && (
          <Text style={[{ fontSize: 14, textAlign: 'center' }, extraTitleStyles]}>{title}</Text>
        )}
        {!!centerComponent && centerComponent}
      </View>
      <View className="w-1/4 items-end">
        {!!rightComponent && (
          <Pressable onPress={onPressRight} hitSlop={getHitSlop({ value: 20 })}>
            {rightComponent}
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default CustomHeader;
