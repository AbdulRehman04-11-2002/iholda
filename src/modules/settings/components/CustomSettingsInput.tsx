import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';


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
  secureTextEntry?: boolean; // Added prop for password fields
}

export const CustomSettingsInput = ({ 
  keyboardType = 'default', 
  secureTextEntry = false, // Default is false
  ...props 
}: CustomInputProps) => {
  const [hidePassword, setHidePassword] = useState(secureTextEntry);
  
  const handleChangeText = (text: string) => {
    props.handleChange(text);
  };

  const hasError = props.error !== undefined;

  const togglePasswordVisibility = () => {
    setHidePassword(!hidePassword);
  };

  const isPasswordField = props.field.toLowerCase().includes('password');

  return (
    <View className={`gap-1.5 py-0.5 ${props.containerClass}`}>
      {props.label && (
        <Text className={`text-base font-semibold ${props.customLabelClass}`}>{props.label}</Text>
      )}
      <View className="relative flex-row items-center">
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
          secureTextEntry={secureTextEntry}
        />

      </View>
      <View className="h-5">
        {props.error && (
          <Text
            style={{ color: 'red' }}
            numberOfLines={1}
            ellipsizeMode="tail">
            {props.error}
          </Text>
        )}
      </View>
    </View>
  );
};