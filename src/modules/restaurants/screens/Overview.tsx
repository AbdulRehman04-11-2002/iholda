import { Image, Modal, ScrollView, TouchableOpacity, View } from 'react-native';
import Antdesign from 'react-native-vector-icons/AntDesign';

import { Text } from 'react-native';
import { text } from '../../../theme/text';
import { Restaurant } from '../types';
import { getImageLink } from '../../../modules/moments/helpers/imageHelpers';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { userSelector } from '../../../store/auth/userSelectors';
import { useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import BusinessCardModal from '../../settings/components/BusinessCardModal';
import {
  useLinkBusinessMutation,
  useUnlinkBusinessMutation,
} from '../../../services/business/business.mutation';
import Screen from '../../../components/Screen';
import { getApiErrorMessage } from '../../../services/client/error';
import { restaurantsKeys } from '../../../services/restaurants/restaurants.keys';

interface Props {
  data: Restaurant;
  singleUser: boolean;
  businessLink: boolean;
  businessUnLink: boolean;
}

const Overview = ({ data, singleUser = false, businessLink, businessUnLink }: Props) => {
  const [discountNoticeVisible, setDiscountNoticeVisible] = useState(false);
  const [isLinked, setIsLinked] = useState(false);
  const [isUnlinked, setIsUnlinked] = useState(false);

  const { user } = useSelector(userSelector);
  const { navigate, goBack }: any = useNavigation();
  const queryClient = useQueryClient();
  const linkBusinessMutation = useLinkBusinessMutation();
  const unlinkBusinessMutation = useUnlinkBusinessMutation();
  const showBusinessAction = businessLink || businessUnLink;

  const getLinkedUserId = (linkedUser: any) => {
    if (typeof linkedUser === 'string') return linkedUser;
    return linkedUser?._id ?? '';
  };

  const pendingLinkedUsers = Array.isArray(data?.pendingLinkedUsers) ? data.pendingLinkedUsers : [];
  const linkedUsers = Array.isArray(data?.linkedUsers) ? data.linkedUsers : [];

  const isPendingLinked =
    !!user?._id && pendingLinkedUsers.some(linkedUser => getLinkedUserId(linkedUser) === user._id);
  const isAlreadyLinked =
    !!user?._id && linkedUsers.some(linkedUser => getLinkedUserId(linkedUser) === user._id);

  const item = data;
  const linkedTheBusiness = async () => {
    try {
      if (!data?._id) return;
      const response: any = await linkBusinessMutation.mutateAsync({ businessId: data._id });
      queryClient.invalidateQueries({ queryKey: restaurantsKeys.detail(data._id) });
      setIsLinked(false);
      navigate('RequestBusinessSent', {
        response,
        item,
      });
    } catch (error) {
      toast.error('Unable to send business link request', {
        description: getApiErrorMessage(error, 'There was an error sending this request.'),
      });
    }
  };

  const unlinkedTheBusiness = async () => {
    try {
      if (!user?._id || !data?._id) return;

      const response: any = await unlinkBusinessMutation.mutateAsync({
        userId: user._id,
        businessId: data._id,
      });
      if (response?.statusCode === 200) {
        goBack();
      }
    } catch (error) {}
  };

  const discountNotice = () => (
    <Modal visible={discountNoticeVisible} transparent>
      <View className="flex-1 justify-center items-center bg-black-o-50">
        <Animated.View
          style={{ maxWidth: 320 }}
          className="bg-white py-2 px-3 pt-10 rounded-2xl"
          entering={SlideInDown}
        >
          <View>
            <Text className={text({ type: 'm20', class: 'text-center' })} style={{ color: '#000' }}>
              Discount Notice
            </Text>
            <Text
              className={text({
                type: 'r18',
                class: 'text-center text-black mt-2',
              })}
            >
              This restaurant requires a minimum of 2 people to apply discount.
            </Text>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                marginBottom: 20,
                marginTop: 40,
                justifyContent: 'space-around',
              }}
            >
              <TouchableOpacity
                onPress={() => setDiscountNoticeVisible(false)}
                className="bg-white border-2 rounded-md py-2 px-3"
              >
                <Text
                  className={text({
                    type: 'r16',
                    class: 'text-black uppercase font-[700]',
                  })}
                >
                  close
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => (
                  setDiscountNoticeVisible(false),
                  navigate('DiscountUserSelect', {
                    restaurantData: data,
                    merchantId: data.merchant._id,
                  })
                )}
                className="bg-black rounded-md py-2 px-3"
              >
                <Text
                  className={text({
                    type: 'r16',
                    class: 'text-white uppercase',
                  })}
                >
                  continue
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );

  return (
    <ScrollView
      style={{
        backgroundColor: '#f9f9f9',
        paddingTop: 20,
        paddingHorizontal: 10,
      }}
    >
      {discountNotice()}
      <Text className={text({ type: 'b26', class: 'pb-2' })}>{data.name}</Text>
      <Text className={text({ type: 'r14', class: 'py-2' })} style={{ color: 'grey' }}>
        Customer reviews {'  '}
        {[1, 2, 3, 4, 5].map(item => (
          <Antdesign
            key={item}
            name={data.averageRating < item ? 'staro' : 'star'}
            color={'#ffc859'}
          />
        ))}{' '}
        {Math.floor(data.averageRating)}({data.ratingCount} reviews)
      </Text>
      <Text className={text({ type: 'r14', class: 'py-2' })} style={{ color: 'grey' }}>
        Location: <Text style={{ color: '#0684fa' }}>{data.address}</Text>
      </Text>
      <Text className={text({ type: 'r14', class: 'py-2' })} style={{ color: 'grey' }}>
        Cost: <Text style={{ color: '#000' }}>Average</Text>
      </Text>
      {data?.phone ? (
        <Text className={text({ type: 'r14', class: 'py-2' })} style={{ color: 'grey' }}>
          Contact Number: <Text style={{ color: '#000' }}>{data?.phone}</Text>
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row' }} className="py-2">
        <Text className={text({ type: 'r14' })} style={{ color: 'grey' }}>
          Opening times:
        </Text>
        <View>
          <Text>
            {'  '}
            <Text style={{ color: '#02891d', fontWeight: 'bold' }}>Open Now .</Text>
            <Text style={{ color: '#000', fontWeight: 'bold' }}>Closes at {data?.opening?.to}</Text>
          </Text>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              gap: 50,
            }}
          >
            <View>
              {data?.opening?.days?.map((day, index) => (
                <Text
                  key={index}
                  className={text({ type: 'r14' })}
                  style={{ color: 'black', marginTop: 5 }}
                >
                  {day}
                </Text>
              ))}
            </View>
            <View>
              {data?.opening?.days?.map((day, index) => (
                <Text
                  key={index}
                  className={text({ type: 'r14' })}
                  style={{ color: 'black', marginTop: 5 }}
                >
                  {data?.opening?.from} to {data?.opening?.to}
                </Text>
              ))}
            </View>
          </View>
        </View>
      </View>

      <Text
        className={text({ type: 'r14', class: 'py-2' })}
        style={{ color: '#000', fontWeight: 'bold' }}
      >
        Restaurant Overview
      </Text>

      <Text className={text({ type: 'r14' })} style={{ color: '#000' }}>
        {data.description}
      </Text>

      {data?.photos?.length > 1 && (
        <Text
          className={text({ type: 'r14', class: 'py-2' })}
          style={{ color: 'grey', fontWeight: 'bold', fontSize: 12 }}
        >
          Featured images
        </Text>
      )}

      {data?.photos?.length > 1 && (
        <View style={{ height: 300, paddingTop: 10, flexDirection: 'row' }}>
          <Image
            style={{ width: data?.photos[1] ? '60%' : '99%', borderRadius: 30 }}
            className="h-full"
            source={{
              uri: data?.photos[0],
            }}
          />

          {data?.photos[1] ? (
            <View
              style={{
                flex: 1,
                width: '40%',
                paddingLeft: 10,
                justifyContent: 'space-between',
              }}
            >
              <Image
                style={{
                  width: '100%',
                  borderRadius: 20,
                  height: data?.photos[2] ? '49%' : '100%',
                }}
                source={{
                  uri: data?.photos[1],
                }}
              />
              {data?.photos[2] ? (
                <Image
                  style={{ width: '100%', borderRadius: 20, height: '49%' }}
                  source={{
                    uri: data?.photos[2],
                  }}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      )}

      <View
        style={{
          flexDirection: 'row',
          gap: 20,
          marginTop: 50,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!showBusinessAction ? (
          <TouchableOpacity
            onPress={() => {
              if (singleUser) {
                navigate('MomentsQrCode', {
                  restaurantData: data,
                  merchantId: data.merchant,
                });
              } else {
                setDiscountNoticeVisible(true);
              }
            }}
            style={{
              backgroundColor: '#000',
              height: 45,
              borderRadius: 50,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 50,
              flexDirection: 'row',
              gap: 5,
              elevation: 2,
            }}
          >
            <Text style={{ color: 'white' }}>Get discount code</Text>
          </TouchableOpacity>
        ) : isPendingLinked ? (
          <TouchableOpacity
            activeOpacity={1}
            disabled
            style={{
              backgroundColor: '#6B7280',
              height: 45,
              borderRadius: 50,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 40,
              flexDirection: 'row',
              gap: 5,
              elevation: 2,
            }}
          >
            <Text style={{ color: 'white' }}>Your business is being linked</Text>
          </TouchableOpacity>
        ) : isAlreadyLinked ? (
          <TouchableOpacity
            onPress={() => setIsUnlinked(true)}
            style={{
              backgroundColor: '#AD1717',
              height: 45,
              borderRadius: 50,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 50,
              flexDirection: 'row',
              gap: 5,
              elevation: 2,
            }}
          >
            <Text style={{ color: 'white' }}>Unlink Business</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => setIsLinked(true)}
            style={{
              backgroundColor: '#000',
              height: 45,
              borderRadius: 50,
              justifyContent: 'center',
              alignItems: 'center',
              paddingHorizontal: 50,
              flexDirection: 'row',
              gap: 5,
              elevation: 2,
            }}
          >
            <Text style={{ color: 'white' }}>Link Business</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ height: 200 }} />

      <BusinessCardModal
        onpress2={() => setIsLinked(false)}
        onpress={linkedTheBusiness}
        visible={isLinked}
        onClose={() => setIsLinked(false)}
        title="Link Business"
        desc="By linking this business to your profile, you get notifications concerning this business."
        btnText1="CANCEL"
        btnText2="LINK BUSINESS"
      />

      <BusinessCardModal
        onpress2={() => setIsUnlinked(false)}
        onpress={unlinkedTheBusiness}
        visible={isUnlinked}
        onClose={() => setIsUnlinked(false)}
        title={'Unlink Business'}
        desc={
          'By Unlinking this business from your profile, you will not get notifications concerning this business.'
        }
        btnText1="CANCEL"
        btnText2={'Unlink'}
        btnColor="#AD1717"
      />
    </ScrollView>
  );
};

export default Overview;
