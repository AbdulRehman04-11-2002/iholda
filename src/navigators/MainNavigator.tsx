import * as React from 'react';
import { ActivityIndicator, View, Text, Linking } from 'react-native';
import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import { userAppInit } from '../hooks/useAppInit';
import AgentPlasticStackNavigator from '../modules/agentPlastic/AgentPlasticNavigator';
import AuthStackNavigator from '../modules/auth/AuthStackNavigator';
import JobApplyingStackNavigator from '../modules/jobApplying/JobApplyingStackNavigator';
import AssignedJobStackNavigator from '../modules/jobDashboard/AssignedJobStackNavigator';
import JobPostingStackNavigator from '../modules/jobposting/JobPostingStackNavigator';
import MomentsStackNavigator from '../modules/moments/MomentsStackNavigator';
import { useDispatch, useSelector } from 'react-redux';
import { tokensSelector, userSelector } from '../store/auth/userSelectors';
import socketService from '../services/client/Socket';
import colors from '../theme/colors';
import { useMinsUsageIncrementInfluenceQuery } from '../services/usage/usage.query';

import BottomTabsNavigator from './BottomTabsNavigator';
import RequestReferenceStackNavigator from '../modules/requestReference/RequestReferenceNavigator';
import AcceptReferenceStackNavigator from '../modules/acceptReference/AcceptReferenceStackNavigator';
import SettingsStackNavigator from '../modules/settings/SettingsStackNavigator';
import WalletStackNavigator from '../modules/profile/WalletStackNavigator';
import PlasticCollectionScreen from '../modules/activity/screens/PlasticCollectionScan';
import ModifyConfirmPlastic from '../modules/activity/screens/ModifyOrConfirmPlastics';
import AgentPlasticApprovedScreen from '../modules/agentPlastic/screens/AgentPlasticApprovedScreen';
import FollowersScreen from '../modules/profile/screens/FollowersScreen';
import RestaurentDetail from '../modules/restaurants/screens/RestaurantDetail';
import AddReview from '../modules/restaurants/screens/AddReview';
import PostReview from '../modules/restaurants/screens/PostReview';
import { ReviewSuccess } from '../modules/restaurants/screens/ReviewSuccess';
import FeedDetailView from '../modules/feed/screens/FeedDetailView';
import OtherUserProfileScreen from '../modules/profile/screens/OtherUserProfileScreen';
import PlasticActivityScreen from '../modules/activity/screens/PlasticAgentActivity';
import DiscountUserSelect from '../modules/restaurants/screens/DiscountUserSelect';
import DiscountQrScreen from '../modules/restaurants/screens/DiscountQrScreen';
import ReportPost from '../modules/feed/screens/ReportPost';
import DeletePostModal from '../modules/feed/components/DeletePostModal';
import LeaderBoardStackNavigator from '../modules/leaderBoard/LeaderBoardStackNavigator';
import { SlideViewScreen } from '../modules/profile/screens/SlideVideoViewScreen';
import { setFcmToken } from '../store/auth/userSlice';
import MomentsQRCodeScreen from '../modules/moments/screens/MomentQRCodeScreen';
import BorrowSeed from '../modules/profile/screens/BorrowSeed';
import FreindTree from '../modules/profile/screens/FreindTree';
import PlantFriendTree from '../modules/profile/screens/PlantFriendTree';
import HealthFriendTree from '../modules/profile/screens/HealthFriendTree';
import TreeProductionLevelHealth from '../modules/profile/screens/TreeProductionLevelHealth';
import IncreaseTreeHealth from '../modules/profile/screens/IncreaseTreeHealth';
import Harvesting from '../modules/profile/screens/Harvesting';
import FreindTreeCalculateScreen from '../modules/profile/screens/FreindTreeCalculateScreen';
import EditPostCaptionScreen from '../modules/feed/screens/EditCaptionScreen';
import { MMKV } from 'react-native-mmkv';
import RestaurantSingleUserList from '../modules/restaurants/screens/RestaurantSingleUserListScreen';
import MaintenanceModal from '../components/MaintenanceModal';
import ProductDetail from '../modules/restaurants/screens/ProductDetail';
import MyCart from '../modules/restaurants/screens/MyCart';
import Discount from '../modules/restaurants/screens/Discount';
import FeedMomentsSearchScreen from '../modules/feed/screens/FeedMomentsSearchScreen';
import ShoppingSearchScreen from '../modules/feed/screens/ShoppingSearchScreen';
import { setChannelName, setIsDeepLink, setStreamRole, setStreamToken } from '../store/golive';
import ProductDetailScreen from '../modules/feed/screens/ProductDetailScreen';
import { ShopActivity } from '../modules/CartActivity/ShopActivityStack';
import CheckoutScreen from '../modules/CartActivity/screens/CheckoutScreen';
import PaymentMethodScreen from '../modules/CartActivity/screens/PaymentSelectScreen';
import FriendSelectScreen from '../modules/CartActivity/screens/FriendSelectScreen';
import DeliverySelectScreen from '../modules/CartActivity/screens/DeliverySelectScreen';
import DeliveryAddressScreen from '../modules/CartActivity/screens/DeliveryAddress';
import { SlideRecordScreen } from '../modules/profile/screens/SlideRecordScreen';
import Join2SaveCartScreen from '../modules/CartActivity/screens/Join2SaveCartScreen';
import Join2SaveGroupScreen from '../modules/CartActivity/screens/Join2savegroup';
import CoBuyersScreen from '../modules/CartActivity/screens/CoBuyersScreen';
import BrowseCatalogScreen from '../modules/CartActivity/screens/BrowseCatalogScreen';
import { useEffect } from 'react';
import SellLiveScreen from '../modules/moments/screens/SellLiveScreen';
import CommunityVerification from '../modules/requestReference/screens/CommunityVerification';
import LiveScreen from '../modules/moments/screens/LiveScreen';
import DeliveryTo from '../modules/moments/screens/DeliveryTo';
import { ProductDetailsModal } from '../modules/moments/components/ProductDetailsModal/ProductDetailsModal';
import DeliveryAddress from '../modules/moments/screens/DeliveryAddress';
import PaymentMethod from '../modules/moments/screens/PaymentMethod';
import { storage } from '../storage/storage';
import { setOtherUserProfileId } from '../store/uiSlice';

const MainStack = createNativeStackNavigator();

const commonOptions: NativeStackNavigationOptions = {
  headerShown: false,
};

const commonScreenOptions: NativeStackNavigationOptions = {
  animation: 'slide_from_right',
};

export default function MainNavigator({ fcmToken }: any) {
  const [forceRender, setForceRender] = React.useState(0);
  const navigationRef = useNavigationContainerRef();
  const pendingOtherUserProfileIdRef = React.useRef<string | null>(null);
  const pendingPostIdRef = React.useRef<string | null>(null);
  const tokens = useSelector(tokensSelector);
  const userData = useSelector(userSelector);
  const dispatch = useDispatch();
  const { status } = userAppInit();
  const [activeTime, setActiveTime] = React.useState(storage.getNumber('activeTime') || 0);
  const [lastActiveDate, setLastActiveDate] = React.useState(
    storage.getString('lastActiveDate') || new Date().toISOString().split('T')[0]
  );

  const timerRef = React.useRef(null);

  const { refetch: refetchInfluenceApi } = useMinsUsageIncrementInfluenceQuery({
    userId: userData?.user?._id,
    enabled: false,
  });

  useEffect(() => {
    const tokenString = storage.getString('tokensAndQueryId');
    console.log(tokenString, 'StorageTokenString');

    if (!tokenString) {
      setForceRender(prev => prev + 1);
      console.log('noToken');
    } else {
      try {
        // Parse the JSON string to get the actual token object
        const tokenObj = JSON.parse(tokenString);
        console.log('gotToken', tokenObj?.accessToken);

        socketService.initializeSocket(tokenObj?.accessToken);
      } catch (error) {
        console.error('Error parsing token JSON:', error);
        setForceRender(prev => prev + 1);
      }
    }
  }, [tokens.token]);

  React.useEffect(() => {
    const checkInitialURL = async () => {
      const initialURL = await Linking.getInitialURL();
      if (initialURL) {
        handleDeepLink(initialURL);
      }
    };
    checkInitialURL();
    // Handle the case when the app is already running and receives a deep link
    const linkingListener = Linking.addEventListener('url', event => {
      handleDeepLink(event.url);
    });
    return () => {
      // Clean up the event listener when the component is unmounted
      linkingListener.remove();
    };
  }, []);

  const tryConsumePendingDeepLinks = React.useCallback(() => {
    if (!tokens.token) return;
    if (!navigationRef.isReady()) return;

    const postId = pendingPostIdRef.current;
    if (postId) {
      pendingPostIdRef.current = null;
      (navigationRef as any).navigate('FeedDetailView', { postId });
      return;
    }

    const otherUserProfileId = pendingOtherUserProfileIdRef.current;
    if (otherUserProfileId) {
      pendingOtherUserProfileIdRef.current = null;
      dispatch(setOtherUserProfileId(otherUserProfileId));
      (navigationRef as any).navigate('OtherUserProfileMain');
    }
  }, [dispatch, navigationRef, tokens.token]);

  React.useEffect(() => {
    tryConsumePendingDeepLinks();
  }, [tryConsumePendingDeepLinks]);

  const handleDeepLink = (url: string) => {
    const params = getParamsFromUrl(url);

    const extractedChannelName = params['channelName'];
    if (extractedChannelName) {
      dispatch(setChannelName(extractedChannelName));
      dispatch(setIsDeepLink(true));
    }

    const otherUserProfileId = params['userId'] || params['profileId'];
    if (otherUserProfileId) {
      pendingOtherUserProfileIdRef.current = otherUserProfileId;
      tryConsumePendingDeepLinks();
    }

    const postId = params['postId'];
    if (postId) {
      pendingPostIdRef.current = postId;
      tryConsumePendingDeepLinks();
    }
  };

  const getParamsFromUrl = (url: any) => {
    try {
      const queryString = String(url).split('?')[1];
      if (!queryString) return {};
      const stripped = queryString.split('#')[0];
      if (!stripped) return {};

      const params = stripped.split('&');
      const paramsObj: Record<string, string> = {};

      params.forEach((param: any) => {
        const [rawKey, rawValue] = String(param).split('=');
        if (!rawKey) return;
        paramsObj[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue ?? '');
      });

      return paramsObj;
    } catch (error) {
      console.error('Error parsing URL:', error);
      return {}; // Return empty object if there's an error
    }
  };
  React.useEffect(() => {
    if (fcmToken !== '') {
      dispatch(setFcmToken(fcmToken));
    }
  }, [fcmToken]);

  React.useEffect(() => {
    if (userData?.user?._id) {
      timerRef.current = setInterval(() => {
        const currentDate = new Date().toISOString().split('T')[0];
        if (currentDate !== lastActiveDate) {
          setActiveTime(0);
          setLastActiveDate(currentDate);
          storage.set('activeTime', 0);
          storage.set('lastActiveDate', currentDate);
        } else {
          setActiveTime(prevTime => {
            const newTime = prevTime + 1;
            storage.set('activeTime', newTime);
            if (newTime === 1800) {
              void refetchInfluenceApi()
                .then(result => {
                  console.log('Influence API hit successfully', result.data);
                })
                .catch(error => {
                  console.error('Failed to hit influence API:', error);
                });
            }
            return newTime;
          });
        }
      }, 1000);
    }

    return () => {
      clearInterval(timerRef.current);
    };
  }, [userData, lastActiveDate, refetchInfluenceApi]);

  if (status === 'IDLE' || status === 'LOADING') {
    return (
      <View className="flex-1 justify-center items-center bg-blue">
        <ActivityIndicator size={'large'} color={colors.white} />
      </View>
    );
  }

  // initialRouteName={status === 'SUCCESS' ? 'BottomTabs' : 'Auth'}>
  return (
    <>
      <NavigationContainer
        key={forceRender}
        ref={navigationRef}
        onReady={() => {
          tryConsumePendingDeepLinks();
        }}
      >
        <MainStack.Navigator
          screenOptions={commonScreenOptions}
          initialRouteName={status === 'SUCCESS' && userData.accessToken ? 'BottomTabs' : 'Auth'}
        >
          <MainStack.Screen options={commonOptions} name="Auth" component={AuthStackNavigator} />
          <MainStack.Screen
            name="BottomTabs"
            options={commonOptions}
            component={BottomTabsNavigator}
          />
          <MainStack.Screen
            options={commonOptions}
            name="SlideRecord"
            component={SlideRecordScreen}
          />
          <MainStack.Screen
            name="ProductDetailScreen"
            options={commonOptions}
            component={ProductDetailScreen}
          />
          <MainStack.Screen name="ShopActivity" options={commonOptions} component={ShopActivity} />
          <MainStack.Screen
            name="PaymentSelectScreen"
            options={commonOptions}
            component={PaymentMethodScreen}
          />
          <MainStack.Screen
            name="CheckoutScreen"
            options={commonOptions}
            component={CheckoutScreen}
          />
          <MainStack.Screen
            name="friend_pay"
            options={commonOptions}
            component={FriendSelectScreen}
          />
          <MainStack.Screen
            name="DeliverySelectScreen"
            options={commonOptions}
            component={DeliverySelectScreen}
          />
          <MainStack.Screen
            name="DeliveryAddressScreen"
            options={commonOptions}
            component={DeliveryAddressScreen}
          />
          <MainStack.Screen
            name="Join2SaveCartScreen"
            options={commonOptions}
            component={Join2SaveCartScreen}
          />
          <MainStack.Screen
            name="Join2SaveGroupScreen"
            options={commonOptions}
            component={Join2SaveGroupScreen}
          />
          <MainStack.Screen
            name="CoBuyersScreen"
            options={commonOptions}
            component={CoBuyersScreen}
          />
          <MainStack.Screen
            name="BrowseCatalogScreen"
            options={commonOptions}
            component={BrowseCatalogScreen}
          />
          <MainStack.Screen
            name="SellLiveScreen"
            options={commonOptions}
            component={SellLiveScreen}
          />
          <MainStack.Screen name="LiveScreen" options={commonOptions} component={LiveScreen} />
          <MainStack.Screen name="DeliveryTo" options={commonOptions} component={DeliveryTo} />
          <MainStack.Screen
            name="ProductDetailsModal"
            options={commonOptions}
            component={ProductDetailsModal}
          />
          <MainStack.Screen
            name="DeliveryAddress"
            options={commonOptions}
            component={DeliveryAddress}
          />
          <MainStack.Screen
            name="PaymentMethod"
            options={commonOptions}
            component={PaymentMethod}
          />
          <MainStack.Screen
            name="MomentsStackNav"
            options={{ gestureEnabled: false, headerShown: false }}
            component={MomentsStackNavigator}
          />
          <MainStack.Screen options={commonOptions} name="Followers" component={FollowersScreen} />
          <MainStack.Screen
            name="EditPostCaption"
            options={commonOptions}
            component={EditPostCaptionScreen}
          />
          <MainStack.Screen
            name="PlasticColllectionScan"
            options={commonOptions}
            component={PlasticCollectionScreen}
          />
          <MainStack.Screen
            name="ModifyConfirmPlastic"
            options={commonOptions}
            component={ModifyConfirmPlastic}
          />
          <MainStack.Screen
            name="PlasticApproveScreen"
            options={commonOptions}
            component={AgentPlasticApprovedScreen}
          />
          <MainStack.Screen
            name="RestaurantSingleUserList"
            options={commonOptions}
            component={RestaurantSingleUserList}
          />

          <MainStack.Screen
            name="AgentPlasticStack"
            options={commonOptions}
            component={AgentPlasticStackNavigator}
          />
          <MainStack.Screen
            name="LeaderBoardStack"
            options={commonOptions}
            component={LeaderBoardStackNavigator}
          />
          <MainStack.Screen
            name="JobPostingStack"
            options={commonOptions}
            component={JobPostingStackNavigator}
          />
          <MainStack.Screen
            name="JopApplyingStack"
            options={commonOptions}
            component={JobApplyingStackNavigator}
          />
          <MainStack.Screen
            name="AssignedJobStack"
            options={commonOptions}
            component={AssignedJobStackNavigator}
          />
          <MainStack.Screen
            name="RequestReferenceStack"
            options={commonOptions}
            component={RequestReferenceStackNavigator}
          />
          <MainStack.Screen
            name="AcceptReferenceStack"
            options={commonOptions}
            component={AcceptReferenceStackNavigator}
          />
          <MainStack.Screen
            name="SettingsStack"
            options={commonOptions}
            component={SettingsStackNavigator}
          />
          <MainStack.Screen
            name="WalletStack"
            options={commonOptions}
            component={WalletStackNavigator}
          />
          <MainStack.Screen
            name="RestaurentDetail"
            options={commonOptions}
            component={RestaurentDetail}
          />
          <MainStack.Screen name="AddReview" options={commonOptions} component={AddReview} />
          <MainStack.Screen name="PostReview" options={commonOptions} component={PostReview} />
          <MainStack.Screen
            name="MomentsQrCode"
            options={commonOptions}
            component={MomentsQRCodeScreen}
          />
          <MainStack.Screen
            name="ReviewSuccess"
            options={commonOptions}
            component={ReviewSuccess}
          />
          <MainStack.Screen
            name="DiscountUserSelect"
            options={commonOptions}
            component={DiscountUserSelect}
          />
          <MainStack.Screen
            name="DiscountQrScreen"
            options={commonOptions}
            component={DiscountQrScreen}
          />
          <MainStack.Screen
            name="FeedDetailView"
            options={commonOptions}
            component={FeedDetailView}
          />

          <MainStack.Screen
            options={commonOptions}
            name="OtherUserProfileMain"
            component={OtherUserProfileScreen}
          />
          <MainStack.Screen
            options={commonOptions}
            name="CommunityVerification"
            component={CommunityVerification}
          />
          <MainStack.Screen
            options={commonOptions}
            name="SlideVideoView"
            component={SlideViewScreen}
          />
          <MainStack.Screen
            options={commonOptions}
            name="PlasticActivityScreen"
            component={PlasticActivityScreen}
          />
          <MainStack.Screen options={commonOptions} name="ReportScreen" component={ReportPost} />
          <MainStack.Screen options={commonOptions} name="BorrowSeed" component={BorrowSeed} />
          <MainStack.Screen options={commonOptions} name="FreindTree" component={FreindTree} />
          <MainStack.Screen
            options={commonOptions}
            name="PlantFriendTree"
            component={PlantFriendTree}
          />
          <MainStack.Screen
            options={commonOptions}
            name="HealthFriendTree"
            component={HealthFriendTree}
          />
          <MainStack.Screen
            options={commonOptions}
            name="UnifiedSearch"
            component={FeedMomentsSearchScreen}
          />
          <MainStack.Screen
            options={commonOptions}
            name="ShoppingSearch"
            component={ShoppingSearchScreen}
          />
          <MainStack.Screen
            options={commonOptions}
            name="TreeProductionLevelHealth"
            component={TreeProductionLevelHealth}
          />
          <MainStack.Screen
            options={commonOptions}
            name="IncreaseTreeHealth"
            component={IncreaseTreeHealth}
          />
          <MainStack.Screen options={commonOptions} name="Harvesting" component={Harvesting} />
          <MainStack.Screen
            options={commonOptions}
            name="FreindTreeCalculateScreen"
            component={FreindTreeCalculateScreen}
          />
          <MainStack.Screen
            options={commonOptions}
            name="ProductDetail"
            component={ProductDetail}
          />
          <MainStack.Screen options={commonOptions} name="MyCart" component={MyCart} />
          <MainStack.Screen options={commonOptions} name="Discount" component={Discount} />
        </MainStack.Navigator>
        <MaintenanceModal />
      </NavigationContainer>
      <DeletePostModal />
    </>
  );
}
