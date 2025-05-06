import { View, Text, ScrollView } from 'react-native';
import { CustomSettingsInput } from '../components/CustomSettingsInput';
import { Formik } from 'formik';
import { CustomReferenceButton } from '../../../modules/requestReference/components/CustomReferenceButton';
import * as Yup from 'yup';
import { height } from '../../../utils/helpers';
import CustomHeader from '../../../components/Header/CustomHeader';
import { useUserProfileActions } from '../hooks/useUserProfileActions';

const validationSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required('Current password is required')
    .min(5, 'Password must be at least 8 characters'),
  newPassword: Yup.string()
    .required('New password is required')
    .min(5, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
      'Password must contain at least one letter, one number and one special character'
    )
    .test('not-same', 'New password cannot be same as the current password', function (value) {
      return value !== this.parent.oldPassword;
    }),
  confirmPassword: Yup.string()
    .required('Confirm password is required')
    .oneOf([Yup.ref('newPassword')], "Confirm password doesn't match"),
});

export const ChangePinScreen = () => {
  const { handleSubmit } = useUserProfileActions();
  const isSmallScreen = height < 700;
  const initialValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  };
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-6">
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text
              style={{
                fontSize: 16,
                fontWeight: '500',
                marginTop: 2,
                color: 'gray',
              }}>
              Change password
            </Text>
          }
        />
        <Formik
          initialValues={initialValues}
          onSubmit={handleSubmit}
          validationSchema={validationSchema}
          validateOnChange={false}>
          {({ handleChange, handleSubmit, values, errors }) => (
            <View className="my-12 mx-4">
              <CustomSettingsInput
                label="Enter current password"
                placeholder="Enter Password Here"
                field="oldPassword"
                handleChange={handleChange('oldPassword')}             
                value={values.oldPassword}
                error={errors.oldPassword}
                secureTextEntry={true}
              />
              <CustomSettingsInput
                label="New password"
                placeholder="Enter Password Here"
                field="newPassword"
                handleChange={handleChange('newPassword')}      
                value={values.newPassword}
                error={errors.newPassword}
                secureTextEntry={true}
              />
              <CustomSettingsInput
                label="Confirm password"
                placeholder="Enter Password Here"
                field="confirmPassword"
                handleChange={handleChange('confirmPassword')}
                value={values.confirmPassword}
                error={errors.confirmPassword}
                secureTextEntry={true}
              />
              <View
                style={{
                  alignSelf: 'center',
                  marginTop: isSmallScreen ? '40%' : '60%',
                }}>
                <CustomReferenceButton
                  title="Save"
                  customContainerClass={'w-44'}
                  onPress={handleSubmit}
                />
              </View>
            </View>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
};