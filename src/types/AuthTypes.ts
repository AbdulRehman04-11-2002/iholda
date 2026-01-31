export type LoginParameters = {
  password: string;
  email: string;
  countryCode: string;
  fcmToken: string;
};

export type CountryCodeType = {
  name: string;
  phone: string;
  emoji: string;
};

export enum VerifyOTPMessage {
  OTP_VERIFIED = 'OTP verified successfully. Proceed with registration.',
  OTP_VERIFIED_USER_NOT_REGISTERED = 'otp verified but user is not registered',
  OTP_NOT_FOUND = 'OTP not found',
}

export type GeoPoint = {
  type: 'Point';
  coordinates: [number, number];
};

export type BasicVerificationType = {
  isVerified?: boolean;
  verifiedAt?: string;
  [key: string]: unknown;
} | null;

export type LinkedPaymentAccount = {
  id?: string;
  number?: string;
  default?: string | boolean;
  confirmNumber?: string;
  provider?: string;
};

export type UserSocialLink = {
  platform: string;
  link: string | null;
};

export type User = {
  _id: string;
  userName: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  bio: string | null;
  photo?: string | null;
  selfieUrl: string | null;
  userQrCode: string;
  role: string;
  address: string | null;
  countryCode: string;
  location: GeoPoint;
  online: boolean;
  isActive: boolean;
  deactivated: boolean;
  isDeleted: boolean;
  isInviterRewarded: boolean;
  isReferred: boolean;
  invitedBy: string | null;
  referralCode: string;
  basicVerification: BasicVerificationType;
  socialLinks: UserSocialLink[];
  linkedPaymentAccounts: LinkedPaymentAccount[];
  blockedUsers: string[];
  bookmarks: string[];
  bookmarkedCartpoShops: string[];
  profileViews: string[];
  followers?: string[];
  following?: string[];
  followersCount: number;
  followingCount: number;
  influences: number;
  metCount: number;
  metPeopleCount: number;
  cp: number;
  lastCp: number;
  cowries: number;
  pendingReward: number;
  rewardPaid: number;
  usd: number;
  createdAt: string;
  updatedAt: string;
  dateJoined: string;
  lastLogin: string;
  lastLogout: string | null;
  subscription: string;
  stripeCustomerId: string;
  wallet: string;
  isCommunityVerified: boolean | null;
  isLocalCreator: boolean | null;
};

type SignInResponseDataType = {
  user: User;
  isReferred: boolean;
  isFollowing?: boolean | null;
};

export type SignInResponseType = {
  accessToken: string;
  refreshToken: string;
  code: number;
  status: boolean;
  msg: string;
  data: SignInResponseDataType;
};

export type UserProfileResponseType = {
  code: number;
  msg: string;
  status: boolean;
  data: {
    user: User;
    isFollowing: boolean | null;
  };
};
