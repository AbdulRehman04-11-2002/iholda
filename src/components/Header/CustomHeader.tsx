import React from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
      style={[
        styles.row,
        { marginTop: customTopHeight !== undefined ? customTopHeight : 8 },
      ]}>
      <View style={styles.left}>
        {leftComponent ? (
          <Pressable onPress={onPressLeft} hitSlop={getHitSlop({ value: 20 })}>
            {leftComponent}
          </Pressable>
        ) : showBackIcon ? (
          <View style={styles.backRow}>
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
              <Text style={styles.backText}>{showBackText}</Text>
            ) : null}
          </View>
        ) : null}
      </View>
      <View style={styles.center}>
        {title && !centerComponent && (
          <Text style={[styles.title, extraTitleStyles]}>{title}</Text>
        )}
        {!!centerComponent && centerComponent}
      </View>
      <View style={styles.right}>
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 0,
    minHeight: 0,
    zIndex: 10,
  },
  left: {
    width: '25%',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    fontSize: 17,
    color: '#000',
    letterSpacing: -0.43,
    marginLeft: 9.5,
  },
  center: {
    width: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  right: {
    width: '25%',
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default CustomHeader;
