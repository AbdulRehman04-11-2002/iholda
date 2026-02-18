import React, { createContext, useContext, useState, useCallback } from 'react';

type BookmarkState = {
  [postId: string]: {
    isBookmarked: boolean;
    bookmarkCount: number;
  };
};

type BookmarkContextValue = {
  getBookmarkState: (postId: string) => { isBookmarked: boolean; bookmarkCount: number } | null;
  setBookmarkState: (postId: string, isBookmarked: boolean, bookmarkCount: number) => void;
  updateBookmark: (postId: string, isBookmarked: boolean) => void;
};

const BookmarkStateContext = createContext<BookmarkContextValue | null>(null);

export const BookmarkStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookmarkStates, setBookmarkStates] = useState<BookmarkState>({});

  const getBookmarkState = useCallback(
    (postId: string) => {
      return bookmarkStates[postId] || null;
    },
    [bookmarkStates]
  );

  const setBookmarkState = useCallback(
    (postId: string, isBookmarked: boolean, bookmarkCount: number) => {
      setBookmarkStates(prev => ({
        ...prev,
        [postId]: { isBookmarked, bookmarkCount },
      }));
    },
    []
  );

  const updateBookmark = useCallback((postId: string, isBookmarked: boolean) => {
    setBookmarkStates(prev => {
      const current = prev[postId];
      if (!current) return prev;

      return {
        ...prev,
        [postId]: {
          isBookmarked,
          bookmarkCount: isBookmarked
            ? current.bookmarkCount + 1
            : Math.max(0, current.bookmarkCount - 1),
        },
      };
    });
  }, []);

  return (
    <BookmarkStateContext.Provider value={{ getBookmarkState, setBookmarkState, updateBookmark }}>
      {children}
    </BookmarkStateContext.Provider>
  );
};

export const useBookmarkState = (postId: string) => {
  const context = useContext(BookmarkStateContext);
  if (!context) {
    throw new Error('useBookmarkState must be used within BookmarkStateProvider');
  }
  return {
    bookmarkState: context.getBookmarkState(postId),
    setBookmarkState: (isBookmarked: boolean, bookmarkCount: number) =>
      context.setBookmarkState(postId, isBookmarked, bookmarkCount),
    updateBookmark: (isBookmarked: boolean) => context.updateBookmark(postId, isBookmarked),
  };
};

export const useBookmarkContext = () => {
  const context = useContext(BookmarkStateContext);
  if (!context) {
    throw new Error('useBookmarkContext must be used within BookmarkStateProvider');
  }
  return context;
};
