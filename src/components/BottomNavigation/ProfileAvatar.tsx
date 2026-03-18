import CustomProfileAvatar from '../CustomProfileAvatar';

const ProfileAvatar = ({ user }: { user?: any }) => {
  return user ? (
    <CustomProfileAvatar
      photo={user?.photo}
      userName={user?.userName}
      size={28}
      extraStyles={{ borderRadius: 9999 }}
      profileId={user?._id}
      isCurrentUser
    />
  ) : null;
};

export default ProfileAvatar;
