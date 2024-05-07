export type Comment = {
  _id: string;
  post: string;
  text: string;
  createdAt: string;
  updatedAt: string;
  likes: any[]; // Define the type for likes if known
  user: {
    _id: string | null;
    userName: string;
    photo: { mediaType: string; mediaId: string }; // Assuming photo could be a string or null
  };
  parent?: any;
  repliesCount: number;
  nestedComments: Comment[];
};

export type Pagination = {
  totalItems: number;
  perPage: number;
  currentPage: number;
  totalPages: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
};

export type CommentsData = {
  result: Comment[];
  pagination: Pagination;
};

export type CommentsResponseData = {
  message: string;
  data: {
    commentsData: CommentsData;
    message: string;
    statusCode: number;
  };
};

export type CommentReqBody = { post: string; parent?: string; text: string };
