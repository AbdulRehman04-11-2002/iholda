import React from 'react';
import Header from '../../../components/Header/Header';
import { CustomReferenceButton } from '../../../modules/requestReference/components/CustomReferenceButton';
import { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { RadioButton } from 'react-native-radio-buttons-group';
import { height } from '../../../utils/helpers';
import Icons from '../../../components/Icons';
import Button from '../../../components/Button';
import { toast } from 'sonner-native';
import { useReportPostMutation } from '../../../services/feed/feed.mutation';
import { KeyboardAwareScrollView } from '../../../components/keyboard';
import Screen from '../../../components/Screen';

export default function ReportPost({ navigation, route }: any) {
  const isSmallScreen = height < 700;
  const { mutate, isPending: isLoading } = useReportPostMutation();

  const postId = route?.params?.postId;
  const otherUser = route?.params?.otherUser;

  const radioButtons = useMemo(
    () => [
      {
        id: '1',
        label: 'Deceptive information and scams',
        value: 'Deceptive information and scams',
      },
      {
        id: '2',
        label: 'Voilence, abuse or exploitation',
        value: 'Voilence, abuse or exploitation',
      },
      {
        id: '3',
        label: 'Hate and harassment',
        value: 'Hate and harassment',
      },
      {
        id: '4',
        label: 'Copyright violation',
        value: 'Copyright violation',
      },
      {
        id: '5',
        label: 'Spread of misinformation',
        value: 'Spread of misinformation',
      },
      {
        id: '6',
        label: 'Graphic content',
        value: 'Graphic content',
      },
      {
        id: '7',
        label: 'Other',
        value: 'Other',
      },
    ],
    []
  );

  const [selectedId, setSelectedId] = useState('');

  const reportPost = () => {
    if (isLoading) return;

    const reason = radioButtons.find(e => e.id === selectedId)?.value ?? '';
    const reqObj: any = { reason };
    if (otherUser) reqObj['reportedUser'] = otherUser._id;
    else reqObj['post'] = postId;
    console.log('🚀 ~ reportPost ~ reqObj:', reqObj);
    mutate(reqObj, {
      onSuccess(data) {
        toast('Thank you!', {
          description: `${otherUser ? 'User' : 'Content'} reported successfully`,
        });

        navigation.goBack();
      },
    });
  };

  return (
    <Screen statusBarStyle="dark-content"><KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1, backgroundColor: 'white' }}
      showsVerticalScrollIndicator={false}
    >
      <View className="flex-1 px-6">
        <Header
          onPressLeft={navigation.goBack}
          showBackIcon
          leftComponent={<Icons.CrossIcon />}
          centerComponent={
            <Text style={{ fontSize: 16, fontWeight: '700', marginTop: 2 }}>
              Report {otherUser ? 'user' : 'content'}
            </Text>
          }
        />
        <View className={`flex-1 justify-between mt-14 ${isSmallScreen ? 'mb-24' : 'mb-36'}`}>
          <View className="gap-4">
            {radioButtons.map(button => (
              <TouchableOpacity
                onPress={() => setSelectedId(button.id)}
                key={button.id}
                className="flex-row items-center rounded-2xl "
              >
                <RadioButton
                  id={button.id}
                  selected={selectedId === button.id}
                  onPress={() => setSelectedId(button.id)}
                />
                <Text className="text-base text-gray-500">{button.label}</Text>
              </TouchableOpacity>
            ))}

            {selectedId === '7' ? (
              <View className="px-8 pt-2">
                <TextInput
                  style={{ textAlignVertical: 'top' }}
                  multiline={true}
                  numberOfLines={10}
                  placeholder="Type details here"
                  placeholderTextColor={'#B3B3B3'}
                  className="border  p-3 text-black"
                />
              </View>
            ) : null}
          </View>
          <View className="items-center">
            {/* <CustomReferenceButton
              title="Save"
              customContainerClass={'px-14 py-3'}
              onPress={() => navigation.goBack()}
            /> */}
            <Button
              title="Report"
              type="borderedSolid"
              extraStyles={{ borderWidth: 5, borderColor: 'white', width: '70%' }}
              isLoading={isLoading}
              // onPress={navigation.goBack}
              onPress={reportPost}
              disabled={selectedId === ''}
              customContainer={`self-center mt-20 ${selectedId === '' && ' opacity-40'} `}
            />
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView></Screen>
  );
}
