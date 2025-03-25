import { AuthStackParamList } from '../modules/auth/AuthStackNavigator';

export type _User = {
  created_at: string;
  friends: [];
  id: number;
  image: Image;
  invited_by: InvitedBy;
  invitees: [];
  is_blood_donor: boolean;
  is_visible: boolean;
  iv: string;
  location?: object;
  location_name: string;
  momo_number: string;
  qr_code: string;
  referral_data?: string;
  updated_at: string;
  user: UserDetails;
  user_media: [];
  user_profile_image: UserProfileImage;
};

export type Image = {
  id: number;
  image: string;
  uploaded_at: string;
};

export type InvitedBy = {
  friends: [];
  id: number;
  invited_by: string;
  location_name: string;
  user: [];
  user_profile_image: [];
};

export type UserDetails = {
  date_joined: string;
  date_of_birth: string;
  date_updated: string;
  email: string;
  first_name: string;
  gender: string;
  id: number;
  is_active: boolean;
  is_online: boolean;
  is_referred: boolean;
  is_verified: boolean;
  last_login: string;
  last_logout: string;
  last_name: string;
  max_referrals: number;
  otp: number;
  phone: string;
  query_id: string;
  username: string;
};

export type UserProfileImage = {
  id: number;
  image: string;
  uploaded_at: string;
};

export type LoginResponse = {
  accessToken: string;
  phone: string;
  query_id: string;
  refreshToken: string;
  status: number;
  user: User;
};

export type LoginParameters = {
  password: string;
  email: string;
  countryCode: string;
  fcmToken: string
};

export type CountryCodeType = {
  name: string;
  phone: string;
  emoji: string;
};

export type SignUpResponse = {
  accessToken: string;
  date_joined: string;
  date_of_birth?: string;
  date_updated: string;
  email?: string;
  first_name?: string;
  gender: string;
  id: number;
  is_active: boolean;
  is_online: boolean;
  is_referred: boolean;
  is_verified: boolean;
  last_login?: string;
  last_logout?: string;
  last_name?: string;
  max_referrals: number;
  otp: number;
  phone: string;
  query_id: string;
  refreshToken: string;
  username: string;
};

// NEW API
export type AuthStackParamKeys = keyof AuthStackParamList;

export type VerifyEmailBeforeRegisterResponse = {
  message?: string;
  data?: {
    email: string;
    role: string;
    otp: number;
    type: string;
    _id: string;
    createdAt: string;
    updatedAt: string;
  };
  navigateTo?: AuthStackParamKeys;
};


export enum VerifyEmailBeforeRegisterMessage {
  OTP_GENERATED_SUCCESSFULLY = 'OTP generated successfully',
  EMAIL_IS_EXIST = 'Email is already registered',
}

export enum VerifyOTPMessage {
  OTP_VERIFIED = 'OTP verified successfully. Proceed with registration.',
  OTP_VERIFIED_USER_NOT_REGISTERED = 'otp verified but user is not registered',
  OTP_NOT_FOUND = 'OTP not found',
}

export type VerifyOTPResponse = {
  msg: string;
  navigateTo?: AuthStackParamList;
};

export type SignInResponseType = {
  accessToken: string;
  code: number;
  data: SignInResponseDataType;
  msg: string;
  refreshToken: string;
  status: boolean;
};

export type SignInResponseDataType = {
  isReferred: boolean;
  user: User;
};

export type PlasticAgent = {
  dropoffLocation: {
    type: string;
    coordinates: [number, number];
    address: string;
  };
  _id: string;
  agentId: string;
  name: string;
  openingHour: string;
  closingHour: string;
  days: any[]; // You might want to specify a more specific type for days
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
};

export type User = {
  _id: string;
  address: string | null;
  basicVerification: { isVerified: boolean } | null;
  bio: string | null;
  blockedUsers: string[];
  bookmarkedCartpoShops: string[];
  bookmarks: string[];
  countryCode: string;
  cowries: number;
  cp: number;
  createdAt: string;
  dateJoined: string;
  deactivated: boolean;
  email: string;
  firstName: string | null;
  followers: string[];
  followersCount: number;
  following: string[];
  followingCount: number;
  influences: number;
  invitedBy: string | null;
  isActive: boolean;
  isCommunityVerified: string | null;
  isDeleted: boolean;
  isInviterRewarded: boolean;
  isLocalCreator: string | null;
  isReferred: boolean;
  lastCp: number;
  lastLogin: string;
  lastLogout: string | null;
  lastName: string | null;
  linkedPaymentAccounts: Array<{
    number?: string;
    default?: string;
    confirmNumber?: string;
  }>;
  location: {
    type: string;
    coordinates: number[];
  };
  metCount: number;
  metPeopleCount: number;
  online: boolean;
  password: string;
  pendingReward: number;
  photo: string | undefined;
  profileViews: string[];
  referralCode: string;
  rewardPaid: number;
  role: string;
  selfieUrl: string | null;
  socialLinks: Array<{
    platform: string;
    link: string | null;
  }>;
  subscription: string;
  updatedAt: string;
  usd: number;
  userName: string;
  userQrCode: string;
};

export type LocationType = {
  type: string;
  coordinates: number[];
};
