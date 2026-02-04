import React from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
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
  showBackText?: string;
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
  showBackText,
  importIcon,
  crossIcon,
  customIcon,
  leftComponent,
  onPressLeft,
}: Props) => {
  const { goBack } = useAppNavigation<{ goBack: () => void }>();

  return (
    <View
      className="flex-row items-center justify-between py-0 min-h-0 z-10"
      style={{ marginTop: customTopHeight !== undefined ? customTopHeight : 8 }}>
      <View className="w-1/4">
        {leftComponent ? (
          <Pressable onPress={onPressLeft} hitSlop={getHitSlop({ value: 20 })}>
            {leftComponent}
          </Pressable>
        ) : showBackIcon ? (
          <View className="flex-row items-center">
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
            {showBackText ? (
              <Text className="text-[17px] text-black ml-2.5" style={{ letterSpacing: -0.43 }}>
                {showBackText}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      <View className="w-1/2 items-center justify-center">
        {title && !centerComponent && (
          <Text className="text-sm text-center" style={extraTitleStyles}>
            {title}
          </Text>
        )}
        {!!centerComponent && centerComponent}
      </View>
      <View className="w-1/4 items-end">
        {!!rightComponent &&
          (onPressRight ? (
            <Pressable onPress={onPressRight} hitSlop={getHitSlop({ value: 20 })}>
              {rightComponent}
            </Pressable>
          ) : (
            rightComponent
          ))}
      </View>
    </View>
  );
};

export default CustomHeader;
