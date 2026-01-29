export const momentsKeys = {
  all: () => ['moments'] as const,
  quiz: (quizId: string) => [...momentsKeys.all(), 'quiz', quizId] as const,
  following: (search: string) => [...momentsKeys.all(), 'following', search] as const,
  linkedBusinesses: () => [...momentsKeys.all(), 'linkedBusinesses'] as const,
};

