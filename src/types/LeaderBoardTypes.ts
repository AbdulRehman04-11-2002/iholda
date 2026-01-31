export type RankItemType = {
  point: string;
  avatar: string;
  avatar2: string;
  position: number;
  username: string;
  username2: string;
  userId: string;
  userId2: string;
  pointStatus: 'UP' | 'DOWN' | 'STABLE';
  index?: number;
  isUser1Deleted: boolean;
  isUser2Deleted: boolean;
};