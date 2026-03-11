import { useMutation } from '@tanstack/react-query';
import { bookmarksApi } from './bookmarks.api';

export const useToggleBookmarkMutation = () =>
  useMutation({
    mutationFn: bookmarksApi.toggleBookmark,
  });
