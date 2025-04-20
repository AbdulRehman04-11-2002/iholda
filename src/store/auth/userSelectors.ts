import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../../store/store';
import { getMonthAndYear } from '../../utils/helpers';

export type UserRootState = Pick<RootState, 'user'>;

export const userSelector = (state: UserRootState) => state.user;

export const userEmailSelector = (state: UserRootState) => state.user.email;

export const queryIdSelector = (state: UserRootState) => state.user.query_id;

export const tokensSelector = createSelector(userSelector, user => ({
  token: user.accessToken,
  refreshToken: user.refreshToken,
}));

export const userImageSelector = (state: UserRootState) => state.user.user?.photo;

export const usernameSelector = (state: UserRootState) => state.user.user?.userName;

export const profileImageSelector = createSelector(userSelector, user => user.user);

export const userCommonInformationSelector = createSelector(
  userSelector,
  userData => {
    console.log("Raw userData in selector:", userData); // Debug log
    
    // Handle both nested and non-nested structures
    const user = userData.user || userData;
    
    return {
      id: user?._id || '',
      phone: user?.phone || '',
      avatar: user?.photo || null,
      username: user?.userName || '',
      fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.userName || '',
      invitedBy: user?.invitedBy?.user || null,
      joinedMonthAndYear: user?.dateJoined ? getMonthAndYear(user.dateJoined) : '',
      accessToken: userData?.accessToken || ''
    };
  }
);
