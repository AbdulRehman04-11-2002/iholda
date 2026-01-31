import { User as LoginUser } from './AuthTypes';
import { SelectedQA } from './QuizTypes';

export type MomentType = {
  id: number;
  base64: string;
  localUri: string;
  type: 'VIDEO' | 'PHOTO';
  size?:number
};
export type PostMomentsResponse = {
  data: {post: any };
  message: string;
};


type UserProfileImage = {
  id: number;
  image: string;
  uploaded_at: string;
};

export type MatchedUserType = {
  id: number;
  user: LoginUser;
  location_name: string;
  user_profile_image: UserProfileImage;
  metBefore: boolean;
};

type MomentsUser = {
  date_of_birth: string;
  email: string;
  first_name: string;
  gender: string;
  is_active: boolean;
  last_name: string;
  phone: string;
  query_id: string;
  username: string;
};

export type MomentsMoodParams = { matchedUser: MatchedUserType; selectedQA?: SelectedQA[] };

export type PostTypes = 'Video' | 'Audio' | 'Photo' | 'Text';

export type PostScreenParams = { postType: PostTypes; text: string };
