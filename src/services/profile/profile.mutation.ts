import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '../auth/auth.keys';
import { profileApi, profileContentApi, treeApi, walletApi } from './profile.api';
import { profileKeys } from './profile.keys';

export const useToggleFollowUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, followed }: { userId: string; followed: boolean }) =>
      profileApi.toggleFollowUser(userId, followed),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
      queryClient.invalidateQueries({ queryKey: profileKeys.user(variables.userId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.followers(variables.userId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.suggestions() });
    },
  });
};

export const useToggleBlockUserMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => profileApi.toggleBlockUser(userId),
    onSuccess: (_data, userId) => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
      queryClient.invalidateQueries({ queryKey: profileKeys.user(userId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.suggestions() });
      queryClient.invalidateQueries({ queryKey: profileKeys.followers(userId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.mets(userId) });
    },
  });
};

export const useStartFriendTreeMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendId: string) => treeApi.startFriendTree(friendId),
    onSuccess: (_data, friendId) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.friendsTree(friendId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.trees() });
    },
  });
};

export const useBorrowSeedMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friendId: string) => treeApi.borrowSeed(friendId),
    onSuccess: (_data, friendId) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.friendsTree(friendId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.trees() });
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const usePlantSeedMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      alreadyMet,
      reqBody,
      otherUserId,
    }: {
      alreadyMet: boolean;
      reqBody: any;
      otherUserId: string;
    }) => (alreadyMet ? treeApi.plantSeedForMet(reqBody) : treeApi.plantSeedForNoMet(reqBody)),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.friendsTree(variables.otherUserId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.trees() });
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const useWithdrawFromWalletMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: walletApi.withdrawFromWallet,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.walletBalance() });
      queryClient.invalidateQueries({ queryKey: profileKeys.walletTransactions() });
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const useExchangeApplesMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: treeApi.exchangeApples,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUserProfile() });
    },
  });
};

export const useCreatePostMutation = () =>
  useMutation({
    mutationFn: profileContentApi.createPost,
  });

export const useHarvestApplesMutation = (treeId: string) =>
  useMutation({
    mutationFn: () => treeApi.harvestApples(treeId),
  });

export const useUpgradeHarvestCapacityMutation = (treeId: string) =>
  useMutation({
    mutationFn: () => treeApi.upgradeHarvestCapacity(treeId),
  });

export const useUpgradeHarvestSpeedMutation = (treeId: string) =>
  useMutation({
    mutationFn: () => treeApi.upgradeHarvestSpeed(treeId),
  });

export const useCollectApplesMutation = (treeId: string) =>
  useMutation({
    mutationFn: () => treeApi.collectApples(treeId),
  });
