import { useQuery } from '@tanstack/react-query';
import { discountApi } from './discount.api';
import { discountKeys } from './discount.keys';

export const useCalculateDiscountQuery = ({
  merchantId,
  userId,
  metId,
  enabled = true,
}: {
  merchantId: string | undefined;
  userId: string | undefined;
  metId?: string | undefined;
  enabled?: boolean;
}) =>
  useQuery({
    queryKey: discountKeys.calculate(merchantId, userId, metId),
    queryFn: () =>
      discountApi.calculateDiscount({
        merchantId: merchantId as string,
        userId,
        ...(metId ? { metId } : null),
      }),
    enabled: enabled && !!merchantId && !!userId,
  });

