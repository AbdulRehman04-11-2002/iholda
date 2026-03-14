import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner-native';
import {
  endConnection,
  ErrorCode,
  finishTransaction,
  initConnection,
  purchaseErrorListener,
  purchaseUpdatedListener,
  requestPurchase,
  type Purchase,
  type PurchaseError,
} from 'react-native-iap';

import CowriesSvg from '../../../../../../assets/svg/Cowries.svg';
import { userSelector } from '../../../../../store/auth/userSelectors';
import { profileApi } from '../../../../../services/profile/profile.api';
import { setUserInfo } from '../../../../../store/auth/userSlice';

type Package = { sku: string; cowries: number; price: string };

const PACKAGES: Package[] = [
  { sku: 'com.iholda.cowries.20',  cowries: 20,  price: 'NGN 600'    },
  { sku: 'com.iholda.cowries.70',  cowries: 70,  price: 'NGN 2,100'  },
  { sku: 'com.iholda.cowries.120', cowries: 120, price: 'NGN 3,600'  },
  { sku: 'com.iholda.cowries.180', cowries: 180, price: 'NGN 5,400'  },
  { sku: 'com.iholda.cowries.250', cowries: 250, price: 'NGN 7,500'  },
  { sku: 'com.iholda.cowries.380', cowries: 380, price: 'NGN 11,400' },
  { sku: 'com.iholda.cowries.420', cowries: 420, price: 'NGN 12,600' },
  { sku: 'com.iholda.cowries.500', cowries: 500, price: 'NGN 15,000' },
  { sku: 'com.iholda.cowries.650', cowries: 650, price: 'NGN 19,500' },
];

const NUM_COLS = 3;

type PackageCardProps = {
  item: Package;
  isSelected: boolean;
  onPress: (sku: string) => void;
};

const PackageCard = memo(({ item, isSelected, onPress }: PackageCardProps) => (
  <TouchableOpacity
    onPress={() => onPress(item.sku)}
    activeOpacity={0.75}
    className={`flex-1 items-center justify-center py-3 rounded-[6px] border mx-1 my-[6px] ${
      isSelected ? 'bg-[#262626] border-white' : 'bg-[#0D0D0D] border-[#303030]'
    }`}
  >
    <View className="flex-row items-center gap-[2px] mb-1">
      <CowriesSvg width={10} height={15} />
      <Text className="text-[#FFE600] text-[12px]">{item.cowries}</Text>
    </View>
    <Text className="text-white text-[11px] font-bold text-center">{item.price}</Text>
  </TouchableOpacity>
));

export type RechargePayload = { cowries: number; price: string };

type Props = {
  visible: boolean;
  balance?: number;
  onClose: () => void;
  onRecharge?: (payload: RechargePayload) => void;
};

export const RechargeModal = ({ visible, balance = 0, onClose, onRecharge }: Props) => {
  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [purchasing, setPurchasing] = useState(false);
  const dispatch = useDispatch();
  const { user } = useSelector(userSelector);
  const userIapToken = (user as any)?.iapToken as string | undefined;

  const onRechargeRef = useRef(onRecharge);
  onRechargeRef.current = onRecharge;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const pendingPkgRef = useRef<Package | null>(null);

  const selected = PACKAGES.find(p => p.sku === selectedSku) ?? null;

  const handleRechargeSuccess = useCallback((pkg: Package) => {
    setSelectedSku(null);
    onCloseRef.current();
    toast.success('Recharge successful', {
      description: `${pkg.cowries} cowries added to your balance.`,
    });
  }, []);

  useEffect(() => {
    if (!visible) return;

    let connected = false;

    const setup = async () => {
      try {
        await initConnection();
        connected = true;

        const purchaseSub = purchaseUpdatedListener(async (purchase: Purchase) => {
          if (!purchase.purchaseToken) return;
          try {
            await finishTransaction({ purchase, isConsumable: true });
            const pkg = pendingPkgRef.current;
            if (pkg) {
              onRechargeRef.current?.({ cowries: pkg.cowries, price: pkg.price });
            }
            try {
              const latestProfile = await profileApi.getUserProfile();
              if (latestProfile?.data?.user) {
                dispatch(setUserInfo(latestProfile.data.user));
              }
            } catch (profileErr) {
              console.warn('[IAP] failed to refresh profile after purchase:', profileErr);
            }
            if (pkg) {
              handleRechargeSuccess(pkg);
              pendingPkgRef.current = null;
            }
          } catch (err) {
            console.warn('[IAP] finishTransaction error:', err);
          } finally {
            setPurchasing(false);
          }
        });

        const errorSub = purchaseErrorListener((error: PurchaseError) => {
          setPurchasing(false);
          pendingPkgRef.current = null;
          if (error.code !== ErrorCode.UserCancelled) {
            Alert.alert('Purchase Failed', error.message ?? 'Something went wrong. Please try again.');
          }
        });

        return () => {
          purchaseSub.remove();
          errorSub.remove();
        };
      } catch (err) {
        console.warn('[IAP] initConnection error:', err);
        return undefined;
      }
    };

    let cleanup: (() => void) | undefined;
    setup().then(fn => { cleanup = fn; });

    return () => {
      cleanup?.();
      if (connected) endConnection();
    };
  }, [dispatch, handleRechargeSuccess, visible]);

  const handleRecharge = useCallback(async () => {
    if (!selected || purchasing) return;

    setPurchasing(true);
    pendingPkgRef.current = selected;

    try {
      const purchasePayload: Parameters<typeof requestPurchase>[0] = {
        type: 'in-app',
        request: {
          apple: {
            sku: selected.sku,
            ...(userIapToken ? { appAccountToken: userIapToken } : {}),
          },
          google: {
            skus: [selected.sku],
            ...(userIapToken
              ? {
                obfuscatedAccountId: userIapToken,
                obfuscatedProfileId: userIapToken,
                obfuscatedAccountIdAndroid: userIapToken,
                obfuscatedExternalAccountId: userIapToken,
                }
              : {}),
          },
        },
      };

      console.log('[IAP] requestPurchase payload:', purchasePayload);

      await requestPurchase(purchasePayload);
    } catch (err: any) {
      setPurchasing(false);
      pendingPkgRef.current = null;
      if (err?.code !== ErrorCode.UserCancelled) {
        Alert.alert('Purchase Failed', err?.message ?? 'Something went wrong. Please try again.');
      }
    }
  }, [selected, purchasing]);

  const handleClose = useCallback(() => {
    if (purchasing) return;
    setSelectedSku(null);
    onClose();
  }, [purchasing, onClose]);

  const renderItem = useCallback(
    ({ item }: { item: Package }) => (
      <PackageCard item={item} isSelected={item.sku === selectedSku} onPress={setSelectedSku} />
    ),
    [selectedSku],
  );

  const isDisabled = !selected || purchasing;

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={handleClose}
      onBackButtonPress={handleClose}
      swipeDirection={purchasing ? undefined : 'down'}
      onSwipeComplete={handleClose}
      style={{ justifyContent: 'flex-end', margin: 0 }}
      backdropOpacity={0.6}
      propagateSwipe
    >
      <View className="bg-black rounded-t-[10px] pb-8 px-6">
        <View className="w-9 h-1 bg-[#444444] rounded-full self-center mt-2.5 mb-4" />

        <Text className="text-[#D9D9D9] text-[15px] font-medium text-center mb-6">Recharge</Text>

        <FlatList
          data={PACKAGES}
          keyExtractor={item => item.sku}
          renderItem={renderItem}
          numColumns={NUM_COLS}
          scrollEnabled={false}
          style={{ marginHorizontal: -4 }}
        />

        <View className="flex-row gap-1 mt-4 mb-3">
          <Text className="text-[#FFAB5E] text-[14px]">Balance:</Text>
          <Text className="text-white text-[14px]">{balance} Cowries</Text>
        </View>

        <TouchableOpacity
          onPress={handleRecharge}
          activeOpacity={0.85}
          disabled={isDisabled}
          className={`bg-[#006E04] rounded-[41px] items-center justify-center py-[13px] ${isDisabled ? 'opacity-50' : ''}`}
        >
          {purchasing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-[16px] font-bold capitalize">Recharge</Text>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
};
