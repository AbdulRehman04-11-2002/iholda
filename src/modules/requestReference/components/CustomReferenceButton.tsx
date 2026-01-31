import { TouchableOpacity, Text } from 'react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  customContainerClass?: any;
  customTextClass?: any;
  extraStyles?: any;
}

export const CustomReferenceButton = ({
  title,
  onPress,
  customContainerClass,
  customTextClass,
  extraStyles,
}: CustomButtonProps) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`px-12 py-2 items-center justify-center mt-4 rounded-full ${customContainerClass ?? 'bg-transparent'}`}
      style={[{ borderWidth: 5, borderColor: 'rgb(2 132 199)' }, extraStyles]}
    >
      <Text className={`text-black text-center text-lg font-medium ${customTextClass}`}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};
