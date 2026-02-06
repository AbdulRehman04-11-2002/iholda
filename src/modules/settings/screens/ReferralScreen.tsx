import React, { useCallback, useMemo, useState } from 'react';
import { Linking, Platform, ScrollView } from 'react-native';
import Header from '../../../components/Header/Header';
import { View, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Userpic } from '@kolking/react-native-avatar';
import { FacebookIcon } from '../../../../assets/facebook';
import { LinkIcon } from '../../../../assets/link';
import { ReferralGiftIcon } from '../../../../assets/referralGift';
import { selectUser } from '../../../store/userDataSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import CustomHeader from '../../../components/Header/CustomHeader';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import Share from 'react-native-share';
import { userSelector } from '../../../store/auth/userSelectors';
import { PendingBalanceModal } from '../../../components/PendingInviteesModal';
import { setOtherUserProfileId } from '../../../store/uiSlice';
import { useUserProfileActions } from '../hooks/useUserProfileActions';
import { useInviteesQuery } from '../../../services/settings/settings.query';

export const ReferralScreen = ({ navigation }) => {
  const { handleReferralCopy } = useUserProfileActions();
  const inviteesQuery = useInviteesQuery();
  const { invitedInvitees, pendingInvitees } = useMemo(() => {
    const payload: any = inviteesQuery.data;
    const invited = payload?.data?.invitedInvitees ?? payload?.invitedInvitees ?? [];
    const pending = payload?.data?.pendingInvitees ?? payload?.pendingInvitees ?? [];

    if (Array.isArray(invited) || Array.isArray(pending)) {
      return {
        invitedInvitees: (Array.isArray(invited) ? invited : []).slice(0, 5),
        pendingInvitees: (Array.isArray(pending) ? pending : []).slice(0, 5),
      };
    }

    const invitees =
      (Array.isArray(payload?.data) ? payload.data : undefined) ??
      (Array.isArray(payload?.data?.data) ? payload.data.data : undefined) ??
      (Array.isArray(payload) ? payload : undefined) ??
      [];

    return {
      invitedInvitees: invitees.filter((u: any) => !!u?.isInviterRewarded).slice(0, 5),
      pendingInvitees: invitees.filter((u: any) => !u?.isInviterRewarded).slice(0, 5),
    };
  }, [inviteesQuery.data]);

  const invitedInviteesWithEmptyObjects = [...invitedInvitees];
  const pendingInviteesWithEmptyObjects = [...pendingInvitees];
  const [pendingModal, setPendingModal] = useState(false);
  const dispatch = useDispatch();

  const InvitedUser = ({ avatar, name, userId }: any) => {
    return (
      <TouchableOpacity
        style={{ paddingHorizontal: 3 }}
        onPress={() => {
          dispatch(setOtherUserProfileId(userId));
          navigation.navigate('OtherUserProfileMain');
        }}
      >
        {avatar ? (
          <Userpic size={56} source={{ uri: avatar }} />
        ) : name ? (
          <Userpic size={56} name={name} />
        ) : (
          <TouchableOpacity className="w-14 h-14 rounded-full bg-blue-500 items-center justify-center mb-2 border-[3px] border-zinc-300">
            <MaterialCommunityIcons name="plus" size={24} color="gray" />
          </TouchableOpacity>
        )}
        {name && <Text className="text-center my-1 text-[10px]">@{name}</Text>}
      </TouchableOpacity>
    );
  };

  while (invitedInviteesWithEmptyObjects.length < 5) {
    invitedInviteesWithEmptyObjects.push({});
  }

  while (pendingInviteesWithEmptyObjects.length < 5) {
    pendingInviteesWithEmptyObjects.push({});
  }

  const shareToMessenger = () => {
    const referralCode = userData.referralCode;
    const message = `Hey, check out this iHolda! Use my referral code: ${referralCode}`;

    const shareOptions = {
      title: 'Share via',
      message: message,
      social: Share.Social.MESSENGER,
      contentType: 'link',
    };

    Share.open(shareOptions)
      .then(res => {
        console.log(res);
      })
      .catch(err => {
        console.log(err);
      });
  };

  useFocusEffect(
    useCallback(() => {
      inviteesQuery.refetch();
      return undefined;
    }, [inviteesQuery.refetch])
  );

  const userData = useSelector(userSelector)?.user;
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
      <View className="px-5">
        <CustomHeader
          showBackIcon
          centerComponent={
            <Text style={{ fontSize: 16, fontWeight: '500', color: 'gray' }}>Referrals</Text>
          }
        />
      </View>
      <View>
        <View className="px-5">
          <View className="bg-gray-200 py-5 rounded-2xl my-6 w-full overflow-hidden">
            <Text className="text-center text-base mx-12 text-zinc-600 font-normal">
              Invite a friend and get 25CP with them
            </Text>
            <View className="flex-row items-center mt-4 mx-3 gap-3" style={{ minWidth: 0 }}>
              <View
                className="flex-1 border-black rounded-xl py-3 min-w-0"
                style={{ borderWidth: 1 }}
              >
                <Text className="text-center text-base font-bold">{userData?.rewardPaid} CP</Text>
                <Text className="text-xs font-normal text-center">Total reward paid</Text>
              </View>
              <View
                className="flex-1 border-black rounded-xl py-3 min-w-0"
                style={{ borderWidth: 1 }}
              >
                <Text className="text-center text-base font-bold">
                  {userData?.pendingReward} CP
                </Text>
                <Text className="text-xs font-normal text-center">Total reward pending</Text>
              </View>
            </View>
          </View>
        </View>
        <View style={{ alignItems: 'center', paddingBottom: 5 }}>
          <ReferralGiftIcon widthAndHeight={'90'} />
        </View>
        <View className="items-center justify-center">
          <TouchableOpacity
            className="flex-row items-center bg-neutral-200 justify-between rounded-md py-4 pr-6 pl-4"
            style={{ width: '75%' }}
            onPress={handleReferralCopy}
          >
            <Text style={{ textAlign: 'center' }}>Your Referral code</Text>
            <View className="flex-row items-center gap-2">
              <Text>{userData?.referralCode}</Text>
              <Ionicons name="copy" size={15} color="black" />
            </View>
          </TouchableOpacity>
        </View>
        <View className={'flex-row justify-between my-6 px-5 items-center w-full'}>
          <TouchableOpacity
            className="flex-row items-center justify-center rounded-lg py-4 h-full bg-[#ECEFE3] w-1/2"
            style={{ marginRight: '1%' }}
            onPress={handleReferralCopy}
          >
            <Text className="text-center mr-2">Share Referral link</Text>
            <LinkIcon />
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center justify-center rounded-lg py-4 h-full bg-[#ECEFE3] w-1/2"
            style={{ marginLeft: '1%' }}
            onPress={shareToMessenger}
          >
            <FacebookIcon />
            <Text className="text-center ml-2">Share to</Text>
          </TouchableOpacity>
        </View>
        <View className="ml-5">
          <Text className="mb-2">{`Invited (${invitedInvitees?.length}/5)`}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ marginVertical: 10 }}
          >
            {invitedInviteesWithEmptyObjects.map((invitee, index) => (
              <InvitedUser
                key={index}
                avatar={invitee?.photo && invitee?.photo}
                userId={invitee?._id}
                name={invitee?.userName}
              />
            ))}
          </ScrollView>
        </View>
        <View className="ml-5 pb-6">
          <View className="flex-row items-center mb-2">
            <Text>Pending invites</Text>
            <TouchableOpacity className="mx-0.5" onPress={() => setPendingModal(true)}>
              <MaterialIcons name="error" color="red" size={16} />
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ marginVertical: 3 }}
          >
            {pendingInviteesWithEmptyObjects.map((invitee, index) => (
              <InvitedUser
                key={index}
                avatar={invitee?.photo && invitee?.photo}
                userId={invitee?._id}
                name={invitee?.userName}
              />
            ))}
          </ScrollView>
        </View>
      </View>
      <PendingBalanceModal
        isVisible={pendingModal}
        onClose={() => setPendingModal(false)}
        invitees={pendingInvitees}
      />
    </ScrollView>
  );
};
