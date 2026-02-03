import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../../store/store';
import { getMonthAndYear } from '../../utils/helpers';
import type { User } from '../../types/AuthTypes';

type UserRootState = Pick<RootState, 'user'>;

export const userSelector = (state: UserRootState) => state.user;

export const userEmailSelector = (state: UserRootState) => state.user.email;

export const queryIdSelector = (state: UserRootState) =>
  (state.user as any)?.query_id ?? (state.user.user as any)?.query_id;

export const tokensSelector = createSelector(userSelector, user => ({
  token: user.accessToken,
  refreshToken: user.refreshToken,
}));

export const profileImageSelector = createSelector(userSelector, user => user.user);

export const userCommonInformationSelector = createSelector(
  userSelector,
  userData => {
    console.log("Raw userData in selector:", userData); // Debug log
    
    // Handle both nested and non-nested structures
    const user = (userData.user || userData) as Partial<User> & Record<string, any>;
    const invitedBy =
      !user?.invitedBy || typeof user.invitedBy === 'string'
        ? null
        : 'user' in user.invitedBy
        ? user.invitedBy.user
        : user.invitedBy;
    
    return {
      id: user?._id || '',
      phone: user?.phone || '',
      avatar: user?.photo || null,
      username: user?.userName || '',
      fullName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || user?.userName || '',
      invitedBy,
      joinedMonthAndYear: user?.dateJoined ? getMonthAndYear(user.dateJoined) : '',
      accessToken: userData?.accessToken || ''
    };
  }
);
