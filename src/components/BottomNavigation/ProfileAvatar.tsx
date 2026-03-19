import CustomProfileAvatar from '../CustomProfileAvatar';

const ProfileAvatar = ({ user, onPress}: { user?: any }) => {
  return user ? (
    <CustomProfileAvatar
      photo={user?.photo}
      userName={user?.userName}
      size={28}
      extraStyles={{ borderRadius: 9999 }}
      profileId={user?._id}
      onPress={onPress}
      isCurrentUser
    />
  ) : null;
};

export default ProfileAvatar;
