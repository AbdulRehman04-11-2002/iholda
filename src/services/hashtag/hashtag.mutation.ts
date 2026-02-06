import { useMutation } from '@tanstack/react-query';
import { hashtagApi } from './hashtag.api';

export const useGetHashtagsMutation = () =>
  useMutation({
    mutationFn: hashtagApi.getHashtags,
  });

export const useCreateHashtagMutation = () =>
  useMutation({
    mutationFn: hashtagApi.createHashtag,
  });

export const useGetAllHashtagsMutation = () =>
  useMutation({
    mutationFn: hashtagApi.getAllHashtags,
  });
