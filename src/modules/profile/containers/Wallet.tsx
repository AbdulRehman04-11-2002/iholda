import { Image, Text, View } from 'react-native';
import Button from '../../../components/Button';
import Icons from '../../../components/Icons';
import { text } from '../../../theme/text';
import { height } from '../../../utils/helpers';
import TransactionInOut from '../components/TransactionInOut';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';
import { useEffect } from 'react';

const Wallet = () => {
  const navigation: any = useNavigation();
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['walletBalance'],
    queryFn: Api.getWalletBalance,
    refetchOnWindowFocus: true,
  });
  const { data: transactions, refetch: refetchTransactions } = useQuery({
    queryKey: ['walletTransactions'],
    queryFn: Api.getTransactions,
    refetchOnWindowFocus: true,
  });

  const isFocused = useIsFocused();

  const formatDate = (inputDateString: string) => {
    const inputDate = new Date(inputDateString);
    const options: Intl.DateTimeFormatOptions | undefined = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    };
    return new Intl.DateTimeFormat('en-US', options).format(inputDate);
  };

  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchTransactions();
    }
  }, [isFocused]);

  return (
    <View className="flex-1 bg-white pt-6 px-6" style={{ minHeight: height + 200 }}>
      <View className="border-b1 rounded-xl p-6">
        <Text className={text({ class: 'text-center font-bold', type: 'b12' })}>Total balance</Text>
        <Text className={text({ class: 'text-center mt-7', type: 'b44' })}>
          {(
            (data?.data?.wallet?.availableBalance ?? 0) + (data?.data?.wallet?.pendingBalance ?? 0)
          ).toFixed(2)}
        </Text>
        <Button
          title="Cash Out"
          type="solid"
          customContainer="bg-green-600 mt-6"
          onPress={() =>
            !isLoading && navigation.navigate('WalletStack', { wallet: data?.data?.wallet })
          }
        />
      </View>
      <View className="mt-11">
        <Text className={text({ type: 'm10', class: 'text-black-o-50 mb-6' })}>
          Past transactions
        </Text>
        {transactions?.data?.transactionData
          .slice()
          .reverse()
          .map((item: any) => (
            <TransactionInOut
              key={item.createdAt}
              type="OUT"
              title="Cash out"
              value={`- ${item.amount} CFA`}
              subTitle="Mobile money"
              date={formatDate(item.createdAt)}
              symbol={<Icons.CashOutIcon />}
            />
          ))}
      </View>
    </View>
  );
};

export default Wallet;
