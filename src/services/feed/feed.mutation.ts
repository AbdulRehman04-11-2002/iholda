import { useMutation, useQueryClient } from '@tanstack/react-query';
import { feedApi } from './feed.api';
import { feedKeys } from './feed.keys';

type InfiniteFeedData = {
  pages: Array<{ posts: any[] }>;
  pageParams: any[];
};

const updatePostInInfiniteFeed = (
  oldData: InfiniteFeedData | undefined,
  postId: string,
  updater: (post: any) => void
) => {
  if (!oldData) return oldData;
  let changed = false;

  const pages = oldData.pages.map(page => {
    const posts = page.posts.map(post => {
      const id = post?.met?.post?._id ? post.met.post._id : post?._id;
      if (id !== postId) return post;
      const nextPost = { ...post };
      updater(nextPost);
      changed = true;
      return nextPost;
    });
    return posts === page.posts ? page : { ...page, posts };
  });

  return changed ? { ...oldData, pages } : oldData;
};

export const useFeedBookmarkMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => feedApi.bookmark({ entity: postId, entityType: 'post' }),
    onMutate: async postId => {
      await queryClient.cancelQueries({ queryKey: feedKeys.all() });
      const previous = queryClient.getQueriesData({ queryKey: feedKeys.all() });

      queryClient.setQueriesData(
        { queryKey: feedKeys.all() },
        (old: InfiniteFeedData | undefined) =>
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
    mutationFn: (postId: string) => feedApi.unBookmark({ entity: postId, entityType: 'post' }),
    onMutate: async postId => {
      await queryClient.cancelQueries({ queryKey: feedKeys.all() });
      const previous = queryClient.getQueriesData({ queryKey: feedKeys.all() });

      queryClient.setQueriesData(
        { queryKey: feedKeys.all() },
        (old: InfiniteFeedData | undefined) =>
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
      await queryClient.cancelQueries({ queryKey: feedKeys.all() });
      const previous = queryClient.getQueriesData({ queryKey: feedKeys.all() });

      queryClient.setQueriesData(
        { queryKey: feedKeys.all() },
        (old: InfiniteFeedData | undefined) =>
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

export const useLikeUnlikePostMutation = () =>
  useMutation({
    mutationFn: feedApi.likeUnlikePost,
  });

export const useReportPostMutation = () =>
  useMutation({
    mutationFn: feedApi.reportPost,
  });

export const useAddCommentMutation = () =>
  useMutation({
    mutationFn: feedApi.addComment,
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
