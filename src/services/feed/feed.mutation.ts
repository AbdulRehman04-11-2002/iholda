import { useMutation, useQueryClient } from '@tanstack/react-query';
import { feedApi } from './feed.api';
import { feedKeys } from './feed.keys';
import type {
  AddCommentResponse,
  BookmarkResponse,
  LikeUnlikePostResponse,
} from '../../types/PostActionTypes';

type InfiniteFeedData = {
  pages: Array<{ posts?: any[] } & Record<string, any>>;
  pageParams: any[];
};

const isFeedListQueryKey = (queryKey: readonly unknown[]) =>
  queryKey?.[0] === 'feeds' && queryKey?.[1] === 'list';

const isInfiniteFeedData = (value: any): value is InfiniteFeedData =>
  Boolean(value) && typeof value === 'object' && Array.isArray(value.pages);

const updatePostInInfiniteFeed = (
  oldData: unknown,
  postId: string,
  updater: (post: any) => void
) => {
  if (!isInfiniteFeedData(oldData)) return oldData;

  let changed = false;
  const pages = oldData.pages.map(page => {
    const pagePosts = Array.isArray(page.posts) ? page.posts : [];
    const posts = pagePosts.map(post => {
      const id = post?.met?.post?._id ? post.met.post._id : post?._id;
      if (id !== postId) return post;
      
      const nextPost = { ...post };
      
      // Update the main post object
      updater(nextPost);
      
      // Also update nested structures if they exist
      if (nextPost.met?.post) {
        nextPost.met = {
          ...nextPost.met,
          post: { ...nextPost.met.post }
        };
        updater(nextPost.met.post);
      }
      
      if (nextPost.post && typeof nextPost.post === 'object') {
        nextPost.post = { ...nextPost.post };
        updater(nextPost.post);
      }
      
      changed = true;
      return nextPost;
    });
    return posts === pagePosts ? page : { ...page, posts };
  });

  return changed ? { ...oldData, pages } : oldData;
};

export const useFeedBookmarkMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string): Promise<BookmarkResponse> =>
      feedApi.bookmark({ entity: postId, entityType: 'post' }),
    onMutate: async postId => {
      await queryClient.cancelQueries({ predicate: q => isFeedListQueryKey(q.queryKey) });
      const previous = queryClient.getQueriesData({
        predicate: q => isFeedListQueryKey(q.queryKey),
      });

      queryClient.setQueriesData(
        { predicate: q => isFeedListQueryKey(q.queryKey) },
        (old: unknown) =>
          updatePostInInfiniteFeed(old, postId, post => {
            const current = post?.isBookmarked ?? false;
            const currentCount = post?.bookmarkCount ?? 0;
            post.isBookmarked = !current;
            post.bookmarkCount = current ? Math.max(0, currentCount - 1) : currentCount + 1;
          })
      );

      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (!context?.previous) return;
      for (const [key, data] of context.previous) {
        queryClient.setQueryData(key, data);
      }
    },
  });
};

export const useFeedUnbookmarkMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string): Promise<BookmarkResponse> =>
      feedApi.unBookmark({ entity: postId, entityType: 'post' }),
    onMutate: async postId => {
      await queryClient.cancelQueries({ predicate: q => isFeedListQueryKey(q.queryKey) });
      const previous = queryClient.getQueriesData({
        predicate: q => isFeedListQueryKey(q.queryKey),
      });

      queryClient.setQueriesData(
        { predicate: q => isFeedListQueryKey(q.queryKey) },
        (old: unknown) =>
          updatePostInInfiniteFeed(old, postId, post => {
            const current = post?.isBookmarked ?? false;
            const currentCount = post?.bookmarkCount ?? 0;
            post.isBookmarked = !current;
            post.bookmarkCount = current ? Math.max(0, currentCount - 1) : currentCount + 1;
          })
      );

      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (!context?.previous) return;
      for (const [key, data] of context.previous) {
        queryClient.setQueryData(key, data);
      }
    },
  });
};

export const useFeedShareMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reqBody: { postId: string; receiver: string }) => feedApi.sharePost(reqBody),
    onMutate: async ({ postId }) => {
      await queryClient.cancelQueries({ predicate: q => isFeedListQueryKey(q.queryKey) });
      const previous = queryClient.getQueriesData({
        predicate: q => isFeedListQueryKey(q.queryKey),
      });

      queryClient.setQueriesData(
        { predicate: q => isFeedListQueryKey(q.queryKey) },
        (old: unknown) =>
          updatePostInInfiniteFeed(old, postId, post => {
            post.shareCount = (post?.shareCount ?? 0) + 1;
          })
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (!context?.previous) return;
      for (const [key, data] of context.previous) {
        queryClient.setQueryData(key, data);
      }
    },
  });
};

export const useDeleteUserPostMutation = () =>
  useMutation({
    mutationFn: (postId: string) => feedApi.deleteUserPost(postId),
  });

export const useDownloadPostMutation = () =>
  useMutation({
    mutationFn: feedApi.downloadPost,
  });

export const useEditPostCaptionMutation = () =>
  useMutation({
    mutationFn: feedApi.editPostCaption,
  });

export const useSendGiftMutation = () =>
  useMutation({
    mutationFn: feedApi.sendGift,
  });

export const useLikeUnlikePostMutation = () =>
  useMutation({
    mutationFn: feedApi.likeUnlikePost as (
      req: { postId?: string; entity?: string } | string
    ) => Promise<LikeUnlikePostResponse>,
  });

export const useReportPostMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: feedApi.reportPost,
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: q => isFeedListQueryKey(q.queryKey),
      });
    },
  });
};

export const useAddCommentMutation = () =>
  useMutation({
    mutationFn: feedApi.addComment as (reqBody: {
      post: string;
      parent?: string;
      text: string;
    }) => Promise<AddCommentResponse>,
  });

export const useLikeCommentMutation = () =>
  useMutation({
    mutationFn: feedApi.likeComment,
  });

export const useUnlikeCommentMutation = () =>
  useMutation({
    mutationFn: feedApi.unlikeComment,
  });

export const useFetchPostCommentsMutation = () =>
  useMutation({
    mutationFn: feedApi.getPostComments,
  });
