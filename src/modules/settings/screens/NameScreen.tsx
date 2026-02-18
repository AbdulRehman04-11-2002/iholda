import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { Formik } from 'formik';
import * as yup from 'yup';
import { CustomReferenceButton } from '../../../modules/requestReference/components/CustomReferenceButton';
import CustomHeader from '../../../components/Header/CustomHeader';
import { useUserUpdateActions } from '../hooks/useUserUpdateActions';
import Screen from '../../../components/Screen';

const NameScreen = () => {
  const { handleNamePress } = useUserUpdateActions();
  const validationSchema = yup.object().shape({
    firstName: yup
      .string()
      .matches(/^[A-Za-z\s]+$/, 'Name is not valid (only letters are allowed)')
      .min(3, 'Name must be at least 3 characters')
      .max(20, 'Name must be at most 20 characters')
      .required('Name can not be empty'),
  });

  return (
    <Screen statusBarStyle="dark-content"><View style={{ flex: 1, paddingHorizontal: 20 }}>
      <CustomHeader showBackIcon centerComponent={<Text style={{ fontSize: 14 }}>Name</Text>} />
      <Formik
        initialValues={{ firstName: '' }}
        validationSchema={validationSchema}
        onSubmit={handleNamePress}
        validateOnChange={false}>
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
          <View
            style={{
              flex: 1,
              justifyContent: 'space-between',
              marginVertical: 30,
            }}>
            <View>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: errors.firstName && touched.firstName ? 'red' : 'gray',
                  paddingTop: 5,
                  paddingBottom: 15,
                  borderRadius: 10,
                  paddingHorizontal: 16,
                  color: 'black',
                }}
                placeholder="add your name"
                placeholderTextColor={'black'}
                onChangeText={handleChange('firstName')}
                onBlur={handleBlur('firstName')}
                value={values.firstName}
              />
              {errors.firstName && touched.firstName && <Text style={{ color: 'red' }}>{errors.firstName}</Text>}
            </View>
            <CustomReferenceButton
              customContainerClass="bg-black w-48 self-center"
              extraStyles={{ borderWidth: 0, marginBottom: 16 }}
              title="Done"
              customTextClass="text-white"
              onPress={handleSubmit}
            />
          </View>
        )}
      </Formik>
    </View></Screen>
  );
};

export default NameScreen;
