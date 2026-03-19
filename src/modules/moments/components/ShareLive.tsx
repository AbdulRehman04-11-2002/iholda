import React, { useCallback, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  View,
  Image,
  FlatList,
  Linking,
  Platform,
  Share,
} from 'react-native';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Input from '../../../components/Input';
import colors from '../../../theme/colors';
import Modal from 'react-native-modal';
import { useSelector } from 'react-redux';
import { userSelector } from '../../../store/auth/userSelectors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import { useUserFollowersQuery } from '../../../services/profile/profile.query';
import { useShareLiveMutation } from '../../../services/golive/golive.mutation';
import RNShare from 'react-native-share';
import { createLiveAppLink, createLiveShareMessage } from '../../../utils/deepLinks';

interface Props {
  isVisible: boolean;
  setIsVisible: React.Dispatch<React.SetStateAction<boolean>>;
  channelName: string;
}

type SocialTarget = 'facebook' | 'twitter' | 'whatsapp' | 'instagram' | 'snapchat' | 'tiktok';

type SocialTargetConfig = {
  shareSocial?: (typeof RNShare.Social)[keyof typeof RNShare.Social];
  appUrls: string[];
  storeUrls: string[];
};

const isShareDismissed = (error: unknown) => {
  const message = String((error as any)?.message ?? '');
  return (
    message.includes('User did not share') ||
    message.includes('CANCELLED') ||
    message.includes('cancelled')
  );
};

const tryOpenUrls = async (urls: string[]) => {
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      continue;
    }
  }

  return false;
};

export const ShareLive = ({ isVisible, setIsVisible, channelName }: Props) => {
  const { user } = useSelector(userSelector);
  const [searchText, setSearchText] = useState('');
  const { streamType } = useSelector((state: any) => state.goLive);

  const followersQuery = useUserFollowersQuery(user?._id, isVisible);
  const userList = followersQuery.data?.data?.users ?? [];
  const filteredUserList = userList.filter((u: { userName: string }) =>
    u.userName.toLowerCase().includes(searchText.toLowerCase())
  );

  const renderItem = useCallback(
    ({ item: e }: any) => <ShareBtn e={e} channelName={channelName} />,
    [channelName]
  );

  const shareLink = async (target?: SocialTarget) => {
    const normalizedChannelName = String(channelName ?? '').trim();
    if (!normalizedChannelName) return;

    const normalizedStreamType = streamType === 'sell' ? 'sell' : 'casual';
    const shareUrl = createLiveAppLink(normalizedChannelName, normalizedStreamType);
    const shareMessage = createLiveShareMessage({
      channelName: normalizedChannelName,
      streamType: normalizedStreamType,
    });
    const encodedMessage = encodeURIComponent(shareMessage);

    const socialTargets: Record<SocialTarget, SocialTargetConfig> = {
      facebook: {
        shareSocial: RNShare.Social.FACEBOOK,
        appUrls: Platform.select({
          ios: ['fb://'],
          android: ['fb://'],
          default: ['fb://'],
        }) as string[],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/facebook/id284882215'],
          android: [
            'market://details?id=com.facebook.katana',
            'https://play.google.com/store/apps/details?id=com.facebook.katana',
          ],
          default: [],
        }) as string[],
      },
      twitter: {
        shareSocial: RNShare.Social.TWITTER,
        appUrls: Platform.select({
          ios: ['twitter://'],
          android: ['twitter://'],
          default: ['twitter://'],
        }) as string[],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/x/id333903271'],
          android: [
            'market://details?id=com.twitter.android',
            'https://play.google.com/store/apps/details?id=com.twitter.android',
          ],
          default: [],
        }) as string[],
      },
      whatsapp: {
        shareSocial: RNShare.Social.WHATSAPP,
        appUrls: [`whatsapp://send?text=${encodedMessage}`],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/whatsapp-messenger/id310633997'],
          android: [
            'market://details?id=com.whatsapp',
            'https://play.google.com/store/apps/details?id=com.whatsapp',
          ],
          default: [],
        }) as string[],
      },
      instagram: {
        shareSocial: RNShare.Social.INSTAGRAM,
        appUrls: ['instagram://app'],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/instagram/id389801252'],
          android: [
            'market://details?id=com.instagram.android',
            'https://play.google.com/store/apps/details?id=com.instagram.android',
          ],
          default: [],
        }) as string[],
      },
      snapchat: {
        shareSocial: RNShare.Social.SNAPCHAT,
        appUrls: ['snapchat://'],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/snapchat/id447188370'],
          android: [
            'market://details?id=com.snapchat.android',
            'https://play.google.com/store/apps/details?id=com.snapchat.android',
          ],
          default: [],
        }) as string[],
      },
      tiktok: {
        appUrls: Platform.select({
          ios: ['snssdk1233://feed', 'snssdk1233://', 'tiktok://'],
          android: ['snssdk1233://feed', 'snssdk1233://', 'tiktok://'],
          default: ['snssdk1233://feed', 'snssdk1233://', 'tiktok://'],
        }) as string[],
        storeUrls: Platform.select({
          ios: ['https://apps.apple.com/app/tiktok/id835599320'],
          android: [
            'market://details?id=com.zhiliaoapp.musically',
            'https://play.google.com/store/apps/details?id=com.zhiliaoapp.musically',
          ],
          default: [],
        }) as string[],
      },
    };

    try {
      if (target) {
        const config = socialTargets[target];

        if (config.shareSocial) {
          try {
            await RNShare.shareSingle({
              social: config.shareSocial as any,
              title: 'Share Live',
              subject: 'Share Live',
              message: shareMessage,
              url: shareUrl,
            });
            return;
          } catch (error) {
            if (isShareDismissed(error)) return;
          }
        }

        if (await tryOpenUrls(config.appUrls)) {
          return;
        }

        if (await tryOpenUrls(config.storeUrls)) {
          return;
        }
      } else {
        await Share.share({ message: shareMessage });
        return;
      }
    } catch (error: any) {
      if (isShareDismissed(error)) return;
    }

    if (!target) {
      console.error('Share error: generic share failed.');
      return;
    }

    console.error(`Unable to open ${target} share target for live stream.`);
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={() => setIsVisible(false)}
      onBackButtonPress={() => setIsVisible(false)}
      style={{ margin: 0, justifyContent: 'flex-end' }}
    >
      <View className="flex-1 justify-end items-center m-0">
        <View className="bg-white w-full p-[20px] rounded-tl-[20px] rounded-tr-[20px] h-[90%]">
          <View className="flex-row justify-between items-center">
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <AntDesign name="close" size={20} color="black" />
            </TouchableOpacity>
            <Text className="w-1/2 text-center text-[#000] text-[15px] tracking-[0.2px] font-bold">
              Share Live
            </Text>
            <View />
          </View>

          <View className="my-8">
            <Input
              style={{
                backgroundColor: '#f4f4f4',
                paddingRight: 50,
                color: 'black',
              }}
              cursorColor="black"
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={colors['black-o-30']}
              placeholder="Search user"
              customInputClass="text-black py-2"
            />
          </View>

          {filteredUserList?.length === 0 ? (
            <Text className="text-center text-[#000] font-medium mt-4">No users found</Text>
          ) : (
            <FlatList
              data={filteredUserList}
              showsVerticalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              renderItem={renderItem}
              onEndReachedThreshold={0.7}
              contentContainerStyle={{ paddingBottom: 130 }}
            />
          )}
        </View>

        <View className="absolute bg-white w-full p-2 rounded-tr-xl rounded-tl-xl">
          <Text className="text-center font-bold pb-4 pt-2">Share to</Text>
          <View className="flex-row items-center justify-between p-4">
            <TouchableOpacity
              onPress={() => shareLink()}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <SimpleLineIcons name="share" size={30} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('whatsapp')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <FontAwesome name="whatsapp" size={35} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('tiktok')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <Ionicons name="logo-tiktok" size={35} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('instagram')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <AntDesign name="instagram" size={35} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('snapchat')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <MaterialCommunityIcons name="snapchat" size={35} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('facebook')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <MaterialCommunityIcons name="facebook" size={35} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => shareLink('twitter')}
              className="w-[44px] h-[44px] items-center justify-center"
            >
              <AntDesign name="twitter" size={35} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ShareBtn = ({ e, channelName }: { e: any; channelName?: string }) => {
  const { channelName: activeChannelName } = useSelector((state: any) => state.goLive);
  const [shared, setShared] = useState(false);
  const shareLiveMutation = useShareLiveMutation();
  const shareUserLive = async (id: string) => {
    const resolvedChannelName = String(channelName ?? activeChannelName ?? '').trim();
    if (!resolvedChannelName || !id) return;

    try {
      const response: any = await shareLiveMutation.mutateAsync({
        channelName: resolvedChannelName,
        receiver: id,
      });
      setShared(true);
      console.log('Live shared successfully:', response);
    } catch (error) {
      console.log('Error sharing live:', error);
    }
  };
  return (
    <TouchableOpacity className="bg-[#F9F9F9] flex-row py-3 rounded-lg px-4 mt-4 items-center justify-between pr-2">
      <View className="flex-row items-center">
        <Image
          source={{
            uri:
              e?.photo ||
              'https://www.bsn.eu/wp-content/uploads/2016/12/user-icon-image-placeholder.jpg',
          }}
          className="h-[46px] w-[46px] rounded-full ml-1"
          resizeMode="cover"
        />
        <Text className="text-[#000] font-medium text-[18px] tracking-[0.2px] ml-4">
          {e?.userName}
        </Text>
      </View>
      <TouchableOpacity
        disabled={shared}
        className="bg-[#00A423] rounded-md w-[96px] h-[38px] justify-center items-center"
        onPress={() => shareUserLive(e?._id)}
      >
        <Text className="text-white text-[13px] font-semibold">{shared ? 'Shared' : 'Share'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};
