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

export type SignInResponseType = {
  accessToken: string;
  code: number;
  data: SignInResponseDataType;
  msg: string;
  refreshToken: string;
  status: boolean;
};

type SignInResponseDataType = {
  isReferred: boolean;
  user: User;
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