import { Pressable, Text, View } from 'react-native';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { height, units } from '../../../utils/helpers';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import TreeSeedModal from '../components/friendTree/TreeSeedModal';
import { useState } from 'react';

type Props = {
  count: number;
  title: string;
  subTitle: string;
  onPress?: () => void;
};

export const formatNumberInUnits = (number: number) => {
  const removeTrailingZero = (formattedStr: string) =>
    formattedStr.endsWith('.0') ? formattedStr.slice(0, -2) : formattedStr;
  let formattedNumber = '';
  if (number < 1000) {
    formattedNumber = number.toFixed(1);
  } else if (number < 1000000) {
    formattedNumber = (number / 1000).toFixed(1) + 'k';
  } else {
    formattedNumber = (number / 1000000).toFixed(1) + 'M';
  }

  if (formattedNumber.includes('k') || formattedNumber.includes('M')) {
    const [value, unit] = formattedNumber.split(/(k|M)/);
    return removeTrailingZero(value) + unit;
  } else {
    return removeTrailingZero(formattedNumber);
  }
};

const CommunityItem = ({ count, title, subTitle, onPress }: Props) => (
  <Pressable
    onPress={onPress}
    className="bg-slate-600 flex-row items-center px-6 py-5 rounded-xl justify-between mb-4">
    <View className="flex-row items-center">
      <View className="min-w-[24px] min-h-[24px] justify-center items-center bg-saffron rounded-full mr-3">
        <Text className={text({ class: 'text-black' })}>{count}</Text>
      </View>
      <View>
        <Text className={text({ class: 'text-white' })}>{title}</Text>
        <Text className={text({ class: 'text-white-o-60' })}>{subTitle}</Text>
      </View>
    </View>
    <View>
      <Icons.CaretRightIcon />
    </View>
  </Pressable>
);

const Community = ({ cp = 0, lastcp = 0, otherUser = false }: any) => {
  const [modalVisible, setModalVissible] = useState(false);

  const navigation = useNavigation();
  const { user } = useSelector(userSelector);

  const handleModal = () => {
    setModalVissible(!modalVisible);
  };
  return (
    <View className="flex-1 bg-white pt-6 px-6" style={{ minHeight: height + 200 }}>
      <View className="flex-row justify-between">
        <Text className={text({ type: 'b20', class: 'text-slate-400 mb-4' })}>
          Total{'\n'}
          Community points
        </Text>
        {user?.isPlasticAgent && !otherUser && (
          <Pressable
            className="bg-[#01d24e] p-4 rounded-full items-center justify-center"
            onPress={() => navigation.navigate('PlasticActivityScreen')}>
            <Text className="text-white text-sm">Agent</Text>
          </Pressable>
        )}
      </View>
      <View className="justify-center items-center">
        <View
          style={{ height: units.vw * 60, width: units.vw * 60 }}
          className="bg-slate-800 rounded-full justify-center items-center">
          <View
            style={{
              height: units.vw * 45,
              width: units.vw * 45,
              borderWidth: 4,
              borderColor: '#01ff30',
            }}
            className="rounded-full justify-center items-center">
            <View className="flex-row items-center">
              <Text className={text({ type: 'b30', class: 'text-white' })}>
                {formatNumberInUnits(cp)}
              </Text>
              <View className="ml-2">
                <Icons.GreenTriangleIcon />
                <Text className={text({ type: 'm12', class: 'text-white' })}>
                  +{formatNumberInUnits(lastcp)}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
      <Pressable className="mt-5 items-center" onPress={handleModal}>
        <View className="bg-[#707070] py-4 px-8 rounded-full">
          <Text className={`${text({ type: 'l16' })} text-white tracking-wider`}>
            Start a tree with <Text className="font-black">username</Text>
          </Text>
        </View>
      </Pressable>
      <View className="mt-5 mb-8">
        {/* <Text className={text({ type: 'r12', class: 'text-black-o-30 text-center' })}>
          Level <Text className={text({ type: 'b26', class: 'text-black' })}>Bronze 👍</Text>
        </Text> */}
        <Text
          className={text({
            type: 'r13',
            class: 'text-black px-7 text-center mt-3',
          })}
          style={{ color: '#938f9f' }}>
          Total community points are based on the below activities.
        </Text>
      </View>
      <View>
        <CommunityItem title="Plastics" subTitle="Total plastic rescued" count={10} />
        <CommunityItem title="Community work" subTitle="Total plastic rescued" count={10} />
        <CommunityItem title="Meetups" subTitle="Review your accounts" count={10} />
        <CommunityItem title="Verification" subTitle="Verify your account" count={10} />
        <CommunityItem title="Campaigns" subTitle="Total plastic rescued" count={10} />
      </View>
      <TreeSeedModal
        visible={modalVisible}
        onClose={() => setModalVissible(false)}
        modalHeading="No seed!"
        modalText="You only get a seed when you meet this user physically. You can borrow a seed together till you meet each other."
        buttonText="Meet user"
        buttonText1="Borrow seed"
        onPressButton={() => {}}
        onPressButton1={() => {
          navigation.navigate('BorrowSeed');
          setModalVissible(false);
        }}
      />
    </View>
  );
};

export default Community;
