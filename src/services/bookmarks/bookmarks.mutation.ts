import { useMutation } from '@tanstack/react-query';
import { bookmarksApi } from './bookmarks.api';

export const useAddBookmarkMutation = () =>
  useMutation({
    mutationFn: bookmarksApi.addBookmark,
  });

export const useRemoveBookmarkMutation = () =>
  useMutation({
    mutationFn: bookmarksApi.removeBookmark,
  });
