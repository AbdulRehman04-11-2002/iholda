import { useMutation } from '@tanstack/react-query';
import { referencesApi } from './references.api';

export const useSubmitVerificationMutation = () =>
  useMutation({
    mutationFn: referencesApi.submitVerification,
  });

export const useReferenceResponseMutation = () =>
  useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      referencesApi.referenceResponse(userId, status),
  });

export const useVerifySelfieMutation = () =>
  useMutation({
    mutationFn: referencesApi.verifySelfie,
  });
