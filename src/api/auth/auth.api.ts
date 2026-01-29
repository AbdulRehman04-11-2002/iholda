import Api from '../../services/Api';

export const authApi = {
  signIn: Api.signIn,
  getCurrentUserProfile: Api.getUserProfile0,
  updateCurrentUser: Api.updateuser,
  setToken: Api.setToken,
};

