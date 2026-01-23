import {ActivityIndicator, Pressable, Text} from 'react-native';
import {button} from '../../theme/button';
import colors from '../../theme/colors';

type Props = {
  title: string;
  hitSlop?: object;
  disabled?: boolean;
  isLoading?: boolean;
  onPress?: () => void;
  customContainer?: string;
  customTextClass?: string;
  extraStyles?: any;
  extraTextStyles?: any;
  rightIcon?: React.ReactNode;
  type?: 'borderedSolid' | 'solid' | 'borderedTransparent' | 'ghost';
};

const Button = ({
  title,
  hitSlop,
  disabled,
  rightIcon,
  isLoading,
  type = 'solid',
  customTextClass,
  customContainer,
  extraStyles,
  extraTextStyles,
  onPress = () => null,
}: Props) => {
  const handlePress = (e?: any) => {
    if (disabled || isLoading) return;
    e?.stopPropagation?.();
    onPress();
  };

  const containerClassName = button({
    type, 
    class: customContainer ? `${customContainer} flex-row` : 'flex-row', 
    disabled: disabled || isLoading
  }) || '';
  
  const textClassName = button({
    title: type, 
    class: customTextClass || ''
  }) || '';

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={(e) => {
        if (!disabled && !isLoading) {
          e?.stopPropagation?.();
        }
      }}
      hitSlop={hitSlop || { top: 10, bottom: 10, left: 10, right: 10 }}
      disabled={disabled || isLoading}
      className={containerClassName}
      style={[{ opacity: disabled || isLoading ? 0.5 : 1 }, extraStyles]}
      android_ripple={type !== 'ghost' ? { color: 'rgba(255,255,255,0.2)' } : undefined}
      pressRetentionOffset={{ top: 20, bottom: 20, left: 20, right: 20 }}>
      {isLoading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text
          className={textClassName}
          style={extraTextStyles}
          pointerEvents="none">
          {title}
        </Text>
      )}
      {rightIcon && rightIcon}
    </Pressable>
  );
};

export default Button;
