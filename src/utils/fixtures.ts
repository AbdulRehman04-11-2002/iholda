import {
  CommentUserAvatar,
  CommentUserAvatar1,
  CommentUserAvatar2,
  CommentUserAvatar3,
} from '../components/Images';
import colors from '../theme/colors';

export const WelcomeComments = [
  {
    username: 'Gabriel',
    image: { uri: CommentUserAvatar1 },
    bgColor: colors.teaGreen,
    comment: 'Be part of your local community growth',
  },
  {
    username: 'Wilma',
    image: { uri: CommentUserAvatar2 },
    bgColor: colors.lightGold,
    comment: 'Meet friends in your local community and share amazing moments',
  },
  {
    username: 'Kelvin',
    image: { uri: CommentUserAvatar3 },
    bgColor: colors.sunriseOrange,
    comment: 'Earn as a local creator through views and rating restaurants.',
  },
];

export const INITIAL_SELECTED_COUNTRY = __DEV__
  ? {
      phone: '+92',
      name: 'Pakistan',
      emoji: '\ud83c\udde8\ud83c\uddf2',
      countryCode: 'PK',
    }
  : {
      emoji: '\ud83c\uddf3\ud83c\uddec',
      name: 'Nigeria',
      phone: '+234',
      countryCode: 'NG',
    };
