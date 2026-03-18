import { TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import { Avatar } from '@kolking/react-native-avatar';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { getImageLink } from '../modules/moments/helpers/imageHelpers';
import { setOtherUserProfileId } from '../store/uiSlice';

type PhotoInput =
  | string
  | {
      mediaId?: string;
      uri?: string;
      url?: string;
    }
  | null
  | undefined;

type CustomProfileAvatarProps = {
  photo?: PhotoInput;
  userName?: string;
  size?: number;
  extraStyles?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  profileId?: string | null;
  isCurrentUser?: boolean;
  onPress?: (() => void) | undefined;
  redirectToProfile?: boolean;
  useInitialsFallback?: boolean;
};

const getPhotoUri = (photo?: PhotoInput) => {
  if (!photo) return '';

  if (typeof photo === 'string') {
    const trimmedPhoto = photo.trim();
    if (!trimmedPhoto) return '';
    return /^https?:\/\//i.test(trimmedPhoto) ? trimmedPhoto : getImageLink(trimmedPhoto);
  }

  if (photo.mediaId) return getImageLink(photo.mediaId);
  if (photo.uri) return photo.uri;
  if (photo.url) return photo.url;

  return '';
};

const CustomProfileAvatar = ({
  photo,
  userName,
  size = 40,
  extraStyles,
  containerStyle,
  profileId,
  isCurrentUser = false,
  onPress,
  redirectToProfile = true,
  useInitialsFallback = false,
}: CustomProfileAvatarProps) => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const photoUri = getPhotoUri(photo);
  const fallbackUri = getImageLink();

  const shouldRedirect = redirectToProfile && !!profileId;
  const isPressable = !!onPress || shouldRedirect;

  const handlePress = () => {
    onPress?.();

    if (!shouldRedirect) return;

    if (isCurrentUser) {
      navigation.navigate('ProfileStack');
      return;
    }

    dispatch(setOtherUserProfileId(profileId));
    navigation.navigate('OtherUserProfileMain');
  };

  const resolvedAvatar =
    !photoUri && useInitialsFallback ? (
      <Avatar name={userName} size={size} style={extraStyles} />
    ) : (
      <Avatar source={{ uri: photoUri || fallbackUri }} size={size} style={extraStyles} />
    );

  return (
    <View style={containerStyle}>
      {isPressable ? (
        <TouchableOpacity onPress={handlePress}>{resolvedAvatar}</TouchableOpacity>
      ) : (
        resolvedAvatar
      )}
    </View>
  );
};

export default CustomProfileAvatar;
