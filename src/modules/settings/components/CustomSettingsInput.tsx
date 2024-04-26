import React from 'react';
import { View, Text, TextInput } from 'react-native';

interface CustomInputProps {
  keyboardType?: any;
  placeholder: string;
  label?: string;
  customTextInputClass?: any;
  customLabelClass?: any;
  handleChange: (text: string) => void;
  value: string;
  error: string | undefined;
  field: string;
  containerClass?: any;
  maxLength?: number;
}

export const CustomSettingsInput = ({ keyboardType = 'default', ...props }: CustomInputProps) => {
  const handleChangeText = (text: string) => {
    props.handleChange(text);
  };

  const hasError = props.error !== undefined;

  return (
    <View className={`gap-1.5 py-0.5 ${props.containerClass}`}>
      {props.label && (
        <Text className={`text-base font-semibold ${props.customLabelClass}`}>{props.label}</Text>
      )}
      <TextInput
        placeholder={props.placeholder}
        keyboardType={keyboardType}
        onChangeText={handleChangeText}
        value={props.value}
        style={{ color: 'black' }}
        className={`bg-trasparent border border-black rounded-xl h-12 px-4 w-full ${
          props.customTextInputClass
        } ${hasError ? 'border-red-600 border-2' : ''}`}
        placeholderTextColor={props.error ? 'red' : 'gray'}
        maxLength={props.maxLength}
      />
      <View className="h-5">
        {props.error && <Text style={{ color: 'red' }}>{props.error}</Text>}
      </View>
    </View>
  );
};
