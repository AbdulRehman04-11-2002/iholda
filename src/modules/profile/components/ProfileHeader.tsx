import {
  Image,
  Text,
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from 'react-native';
import Animated, { interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import { units } from '../../../utils/helpers';

import ProfileTabs from './ProfileTabs';
import ScrolledHeader from './ScrolledHeader';
import ScrolledHeaderRight from './ScrolledHeaderRight';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import type { User, UserPublicProfile } from '../../../types/AuthTypes';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { setOtherUserProfileId } from '../../../store/uiSlice';

type Props = {
  top: number;
  avatar: string;
  username: string;
  invitedBy: User['invitedBy'] | undefined;
  activeIndex: number;
  monthAndYear: string;
  hederThumbnail: string;
  isCurrentUser: boolean;
  activeY: SharedValue<number>;
  onPressTabItem: (value: number) => () => void;
  user?: User;
  isAgent?: boolean;
  navigate: any;
  navigation: any;
  flatListRef: any;
  otherUserProfile?: any;
  isFollowed: boolean;
};

const ProfileHeader = ({
  top,
  avatar,
  activeY,
  username,
  invitedBy,
  activeIndex,
  monthAndYear,
  isCurrentUser,
  hederThumbnail,
  onPressTabItem,
  user,
  isAgent = false,
  navigation,
  flatListRef,
  otherUserProfile,
  isFollowed,
}: Props) => {
  const headerImageHeight = units.vh * 40;
  const tabHeight = units.vh * 8;
  const dispatch = useDispatch();
  const isMe = (id: string) => id === user?._id;
  const invitedByUser: UserPublicProfile | undefined =
    !invitedBy || typeof invitedBy === 'string'
      ? undefined
      : 'user' in invitedBy
      ? invitedBy.user
      : invitedBy;

  const animatedTabsStyle = useAnimatedStyle(() => ({
    marginTop: interpolate(
      activeY.value >= headerImageHeight ? headerImageHeight : activeY.value,
      [0, headerImageHeight],
      [0, tabHeight]
    ),
  }));

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    height: interpolate(
      activeY.value >= headerImageHeight ? headerImageHeight : activeY.value,
      [0, headerImageHeight],
      [headerImageHeight, 0]
    ),
  }));

  const renderReferenceUsers = () => {
    return user?.basicVerification?.referenceUsers.map((referenceUser: any, index: number) => (
      <TouchableOpacity
        key={index}
        className={'rounded-full border-[3px] border-white bg-gray-400 justify-center'}
        style={{ marginLeft: index > 0 ? -16 : 0 }}>
        <Image
          source={{
            uri: referenceUser?.user?.photo?.mediaId,
          }}
          className="w-8 h-8 rounded-full"
        />
      </TouchableOpacity>
    ));
  };
  console.log(avatar, 'hederThumbnail');
  return (
    <>
      <Animated.View
        style={[{ height: headerImageHeight }, animatedHeaderStyle]}
        className={'z-30 flex-row overflow-hidden w-full'}>
        <View className="absolute w-full h-full">
          <Image
            className="w-full h-full bg-black"
            source={{ uri: hederThumbnail }}
          />

          <View
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          />
        </View>
        <View className=" h-full justify-end px-6" style={{ paddingBottom: units.vh * 2 }}>
          {!isCurrentUser ? (
            <TouchableOpacity
              onPress={navigation.goBack}
              style={{ position: 'absolute', top: 35, left: 15 }}>
              <MaterialIcon name="keyboard-backspace" size={24} color={'white'} />
            </TouchableOpacity>
          ) : null}
          <View className="flex-row">
            <Text className={text({ type: 'b20', class: 'text-white mr-1 mb-3 font-bold' })}>
              @{username}
            </Text>
            {otherUserProfile ? (
              <View className="flex-row bottom-1.5">{renderReferenceUsers()}</View>
            ) : user?.basicVerification?.isVerified ? (
              <Icons.BorderedVerifiedIcon />
            ) : (
              <View
                style={{
                  backgroundColor: 'white',
                  height: 20,
                  borderRadius: 10,
                  top: 3,
                }}>
                <MaterialIcon
                  name={'error'}
                  color="red"
                  size={20}
                  style={{ transform: [{ rotate: '180deg' }] }}
                />
              </View>
            )}
          </View>
          <Text className={text({ type: 'r13', class: 'text-white' })}>
            Joined {monthAndYear} {invitedByUser?.userName ? 'invited by' : null}{' '}
            <TouchableWithoutFeedback
              onPress={() => {
                const isCurrentUser = isMe(invitedByUser?._id ?? '');
                if (!isCurrentUser) {
                  dispatch(setOtherUserProfileId(invitedByUser?._id));
                }
                navigation?.navigate(isCurrentUser ? 'ProfileStack' : 'OtherUserProfileMain');
              }}>
              <Text className={text({ type: 'b13' })}>
                {invitedByUser?.userName && '@' + invitedByUser?.userName}
              </Text>
            </TouchableWithoutFeedback>
          </Text>
        </View>
        {!user?.deactivated && (
          <ScrolledHeaderRight
            isFollowed={isFollowed}
            user={user}
            activeY={activeY}
            top={top}
            isCurrentUser={isCurrentUser}
          />
        )}
      </Animated.View>
      <View className="bg-white">
        <ScrolledHeader
          top={top}
          avatar={avatar}
          activeY={activeY}
          scrollToTop={() => {
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
          }}
          username={username}
          otherUser={user}
          isCurrentUser={isCurrentUser}
          isFollowed={isFollowed}
        />
        <Animated.View style={animatedTabsStyle}>
          <ProfileTabs
            isAgent={isAgent}
            activeIndex={activeIndex}
            isCurrentUser={isCurrentUser}
            onPressTabItem={onPressTabItem}
          />
        </Animated.View>
      </View>
    </>
  );
};

export default ProfileHeader;
