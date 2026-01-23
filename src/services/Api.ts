/* eslint-disable prettier/prettier */
import { QUIZ_ID } from '../modules/moments/constants';
import { UserMoment } from '../modules/profile/types';
import axios from 'axios';
import {
  LoginParameters,
  LoginResponse,
  SignInResponseType,
  SignUpResponse,
  VerifyOTPMessage,
  VerifyOTPResponse,
  VerifyEmailBeforeRegisterMessage,
  VerifyEmailBeforeRegisterResponse,
  
} from '../types/AuthTypes';
import { BookmarkApiResponse, BookmarkResponse, Join2SaveApiResponse, Join2SaveResponse, ProductDetailApiResponse, ProductDetailResponse, RemoveWishlistApiResponse, RemoveWishlistResponse, WishlistApiResponse, WishlistResponse } from '../types/ProductTypes';
import { CommunityRankItemType } from '../types/LeaderBoardTypes';
import { GetMomentsResponseType, PostMomentsResponse } from '../types/MomentsTypes';
import {
  AddPlasticResponseType,
  DropOffLocationItemType,
  PlasticItemType,
} from '../types/PlasticTypes';
// import { GetPostsResponseType } from 'types/PostsTypes';
import { Quiz } from '../types/QuizTypes';
import wretch from 'wretch';
import RNFetchBlob from 'react-native-blob-util';
import { CommentReqBody, CommentsResponseData } from '../modules/feed/types/feedTypes';
import { BASE_URL } from '@env';
import { store } from '../store/store';
import { showMaintenanceModal } from '../store/uiSlice';

class ApiClass {
  externalApi;
  token = '';
  refreshToken = '';
  // BASE_PART_URL = BASE_URL; // <--dev
  // BASE_PART_URL = 'http://192.168.100.4:3017'; // <--dev
  // BASE_PART_URL = 'http://ihold.yameenyousuf.com'; // <--prod
  // baseUrl = 'http://ihold.yameenyousuf.com/api/';
  BASE_PART_URL = 'https://ihold.yameenyousuf.com/api/';
  // baseUrl = 'http://209.38.136.187:8000/api/';
  baseUrl = `${this.BASE_PART_URL}`;

  _otp = 0;
  _headers = {
    'Content-Type': 'application/json',
  };

  constructor() {
    this.externalApi = wretch(this.baseUrl)
      .options({
        credentials: 'include',
      })
      .headers(this._headers)
      .catcher(503, error => {
        store.dispatch(showMaintenanceModal());
        throw error;
      });
  }

  _getAuthorization = () => ({
    accessToken: this.token,
  });

  setToken = (value: string) => {
    this.token = value;
    this.externalApi = this.externalApi.headers({
      ...this._headers,
      ...this._getAuthorization(),
    });
  };

  _removeToken = () => {
    this.token = '';
    this.externalApi = this.externalApi.headers(this._headers);
  };

  setTokenValue = (value: string) => {
    this.token = value;
  };

  _setHeaders = () => {
    this.externalApi;
  };

  /**
   * Normalizes file path by handling different URI formats
   * @param filePath - The file path to normalize
   * @returns Normalized file path
   */
  private async normalizeFilePath(filePath: string): Promise<string> {
    if (filePath.startsWith('file://')) {
      return filePath.replace('file://', '');
    }
    
    if (filePath.startsWith('ReactNativeBlobUtil-file://')) {
      return filePath.replace('ReactNativeBlobUtil-file://', '');
    }
    
    if (filePath.startsWith('content://')) {
      // For Android content URIs, copy to a temp file
      const tempPath = `${RNFetchBlob.fs.dirs.CacheDir}/temp_file_${Date.now()}.jpg`;
      await RNFetchBlob.fs.cp(filePath, tempPath);
      return tempPath;
    }
    
    return filePath;
  }

  /**
   * Extracts file information from FormData or file object
   * @param formData - FormData object or file path object
   * @param fieldNames - Array of possible field names to look for in FormData
   * @param defaultFileName - Default file name if not found
   * @returns Object with filePath, fileName, and fileType
   */
  private extractFileInfo(
    formData: FormData | any,
    fieldNames: string[] = ['images', 'image'],
    defaultFileName: string = 'image.jpg'
  ): { filePath: string; fileName: string; fileType: string } {
    // Handle direct file path object
    if (formData.uri || formData.path) {
      return {
        filePath: formData.uri || formData.path,
        fileName: formData.fileName || formData.name || defaultFileName,
        fileType: formData.type || 'image/jpeg',
      };
    }

    // Handle FormData object
    if (formData._parts && formData._parts.length > 0) {
      const filePart = formData._parts.find((part: any) => 
        fieldNames.includes(part[0])
      );
      
      if (filePart && filePart[1]) {
        const file = filePart[1];
        return {
          filePath: file.uri || file.path,
          fileName: file.name || defaultFileName,
          fileType: file.type || 'image/jpeg',
        };
      }
    }

    throw new Error(`No file found in FormData. Expected field names: ${fieldNames.join(', ')}`);
  }

  /**
   * Uploads a file using RNFetchBlob
   * @param url - The API endpoint URL
   * @param filePath - Normalized file path
   * @param fileName - File name
   * @param fileType - File MIME type
   * @param fieldName - Form field name (default: 'images')
   * @returns Parsed JSON response
   */
  private async uploadFileWithBlob(
    url: string,
    filePath: string,
    fileName: string,
    fileType: string,
    fieldName: string = 'images'
  ): Promise<any> {
    const response = await RNFetchBlob.fetch(
      'POST',
      url,
      {
        ...this._getAuthorization(),
        'Content-Type': 'multipart/form-data',
      },
      [
        {
          name: fieldName,
          filename: fileName,
          type: fileType,
          data: RNFetchBlob.wrap(filePath),
        },
      ]
    );

    return JSON.parse(response.data);
  }

  verifyEmailBeforeRegister = async ({
    email,
  }: {
    email: string;
  }): Promise<VerifyEmailBeforeRegisterResponse> =>
    await this.externalApi
      .url('otp/generate')
      .post({
        email,
        role: 'user',
        type: 'REGISTER'
      })
      .json((result): VerifyEmailBeforeRegisterResponse => {
        this._otp = result.data.otp;
        return {
          message: result.msg,
          data: result.data,
          navigateTo: result.status === true ? 'ConfirmOtp' : undefined,
        };
      })
      .catch(err => {
        const error = JSON.parse(err.message)
        if (error?.status === false) {
          return {
            navigateTo: 'SignIn',
            message: error.data.message,
          };
        }
        throw error;
      });
      toggleFriendOrderStatus = async ({
        orderId,
        status
      }: {
        orderId: string;
        status: 'accepted' | 'rejected';
      }): Promise<any> =>
        await this.externalApi
          .url('user/toggle-friend-order')
          .put({
            orderId,
            status
          })
          .json((result): any => {
            return {
              message: result.message,
              data: result.data,
              success: result.statusCode === 200
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            return {
              success: false,
              message: error?.message || 'An error occurred',
            };
          });

      getProductDetail = async (productId: string): Promise<ProductDetailApiResponse> => {
        return await this.externalApi
          .url(`products/${productId}`)
          .get()
          .json((result: ProductDetailResponse) => {
            return {
              product: result.data.product,
              variants: result.data.variants,
              message: result.msg,
              wishlist: result.data.wishlist,
              join2save: result.data.join2save
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                message: error.msg || 'Failed to fetch product details',
                product: null,
                variants: [],
                wishlist: [],
                join2save: undefined
              };
            }
            throw error;
          });
      };  

      getJoin2SaveForProduct = async (variantId: string): Promise<Join2SaveApiResponse> => {
        return await this.externalApi
          .url(`join-to-save?productVariant=${variantId}`)
          .get()
          .json((result: Join2SaveResponse) => {
            return {
              status: result.status,
              message: result.msg,
              data: {
                joinToSave: result.data.joinToSave || [],
                pagination: result.data.pagination
              }
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                status: false,
                message: error.msg || 'Failed to fetch Join 2 Save information',
                data: {
                  joinToSave: [],
                  pagination: {
                    totalItems: 0,
                    perPage: 10,
                    currentPage: 1,
                    totalPages: 1,
                    pagingCounter: 1,
                    hasPrevPage: false,
                    hasNextPage: false,
                    prevPage: null,
                    nextPage: null
                  }
                }
              };
            }
            throw error;
          });
      };
      
      addToWishList = async (productId: string): Promise<WishlistApiResponse> => {
        return await this.externalApi
          .url('wishlist')
          .post({
            product: productId
          })
          .json((result: WishlistResponse) => {
            return {
              message: result.msg,
              wishlistItem: result.data,
              status: result.status
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                message: error.msg || 'Failed to add product to wishlist',
                wishlistItem: null,
                status: false
              };
            }
            throw error;
          });
      };
      createJoin2Save = async (productId: string, shopId: string): Promise<any> => {
        return await this.externalApi
          .url('join-to-save/')
          .post({
            shop: shopId,
            product: productId
          })
          .json((result: any) => {
            return {
              message: result.msg,
              join2SaveGroup: result.data,
              status: result.status
            };
          })
          .catch(err => {
            try {
              const error = JSON.parse(err.message);
              if (error?.status === false) {
                return {
                  message: error.msg || 'Failed to create Join2Save group',
                  join2SaveGroup: null,
                  status: false
                };
              }
              throw error;
            } catch {
              return {
                message: 'An unexpected error occurred',
                join2SaveGroup: null,
                status: false
              };
            }
          });
      };
      joinToSaveGroup = async (joinToSaveId: string, shopId: string): Promise<any> => {
        return await this.externalApi
          .url('join-to-save/join')
          .post({
            joinToSaveId: joinToSaveId,
            shop: shopId
          })
          .json((result: any) => {
            return {
              message: result.msg,
              joinToSaveItem: result.data,
              status: result.status
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                message: error.msg || 'Failed to join the group',
                joinToSaveItem: null,
                status: false
              };
            }
            throw error;
          });
      };
      removeFromWishList = async (wishlistItemId: string): Promise<RemoveWishlistApiResponse> => {
        return await this.externalApi 
          .url(`wishlist/remove-wish/${wishlistItemId}`)
          .put()
          .json((result: RemoveWishlistResponse) => {
            return {
              message: result.msg,
              status: result.status
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                message: error.msg || 'Failed to remove product from wishlist',
                status: false
              };
            }
            throw error;
          });
      };

      
      
      placeOrder = async (orderData: any): Promise<any> => {
        return await this.externalApi
          .url('user/place-order')
          .post(orderData)
          .json((result: any) => {
            return {
              message: result.message,
              status: result.statusCode,
              orderData: result.data // Include order data for confirmation screen
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              return {
                message: error.msg || 'Failed to place order',
                status: false
              };
            }
            throw error;
          });
      };

      // In your API service file (e.g., services/Api.ts)

getOrderDetails = async (orderId: string): Promise<any> => {
  return await this.externalApi
    .url(`user/get-order/${orderId}`)
    .get()
    .json((result: any) => {
      return {
        message: result.message,
        status: result.statusCode,
        orderData: result.data.order // Extract order data from response
      };
    })
    .catch(err => {
      let error;
      try {
        error = JSON.parse(err.message);
      } catch (e) {
        error = { status: false, msg: 'Failed to parse error' };
      }
      
      if (error?.status === false) {
        return {
          message: error.msg || 'Failed to fetch order details',
          status: false
        };
      }
      throw error;
    });
};

      removeBookmark = async (bookmarkId: string): Promise<any> => {
        // Make sure we have the current token
        const authToken = this.token;
        
        return axios.delete(`${this.baseUrl}bookmark`, {
          data: {entity: bookmarkId, entityType: 'product'},
          headers: {
            'Content-Type': 'application/json',
            accessToken: authToken,
          }
        }).then(response => {
          return {
            message: response.data.msg,
            status: response.data.status
          };
        }).catch(err => {
          const error = err.response?.data || JSON.parse(err.message);
          if (error?.status === false) {
            return {
              message: error.msg || 'Failed to remove bookmark',
              status: false
            };
          }
          throw error;
        });
      };

      addToBookmark = async (entityId: string, entityType: string): Promise<BookmarkApiResponse> => {
        return await this.externalApi
          .url('bookmark')
          .post({
            entity: entityId,
            entityType: entityType
          })
          .json((result: BookmarkResponse) => {
            return {
              message: result.msg,
              bookmarkItem: result.data,
              status: result.status
            };
          })
          .catch(err => {
            const error = JSON.parse(err.message);
            if (error?.status === false) {
              // Handle case where bookmark already exists
              if (error.code === 400 && error.data === "Bookmark Already Exist") {
                return {
                  message: error.data,
                  bookmarkItem: null,
                  status: false
                };
              }
              return {
                message: error.msg || 'Failed to add bookmark',
                bookmarkItem: null,
                status: false
              };
            }
            throw error;
          });
      };  
  verifyOtp = async ({ otp, email }: { otp: string, email:string}) =>
    await this.externalApi
      .url('otp/verify')
      .put({ otp, type: 'REGISTER', email })
      .json((result: VerifyOTPResponse) => {
        if (result.msg === VerifyOTPMessage.OTP_NOT_FOUND) {
          throw result;
        }

        return {
          ...result,
          navigateTo:
            result.msg === VerifyOTPMessage.OTP_VERIFIED_USER_NOT_REGISTERED &&
            'UserAvatarAndUsernameUpdate',
        };
      })
      .catch(err => {
        throw { message: JSON.parse(err.message)?.data };
      });

  signIn = async ({
    email,
    password,
    countryCode,
    fcmToken,
  
  }: LoginParameters): Promise<SignInResponseType> =>
    await this.externalApi
      .url('auth/login')
      .post({
        email: email,
        password: password,
        fcmToken: fcmToken,
        role: 'user',
       
      })
      .json((result: SignInResponseType) => {
        this.token = result.accessToken;
        this.refreshToken = result.refreshToken;
        console.log(result, 'yuyuyi');
        return result;
      });

  signUp = async ({ phone }: { phone: string }): Promise<SignUpResponse> =>
    await this.externalApi
      .url('users/')
      .post({
        phone,
      })
      .json((result: SignUpResponse) => {
        this.queryId = result.data.query_id;
        this.token = result.data.accessToken;
        this._otp = result.otp;

        return result;
      });
      

  resetPasswordToken = async ({ phone }: { phone: string }) => {
    try {
      const url = `user/get-reset-token`;
      const response = await this.externalApi.url(url).post({ phone: phone, role: 'user' }).json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  confirmOtp = async ({ otp }: { otp: string }): Promise<{ status: number }> =>
    await this.externalApi
      .url(`users/confirm-otp/?query-id=${this.queryId}`)
      .post({ otp })
      .json((result: LoginResponse) => result);

      uploadImage = async (imageData: any) => {
        try {
          const { filePath: rawPath, fileName, fileType } = this.extractFileInfo(
            imageData,
            ['images', 'image'],
            'profile_image.jpg'
          );
          
          const normalizedPath = await this.normalizeFilePath(rawPath);
          const uploadUrl = `${this.baseUrl}media/image`;
          const result = await this.uploadFileWithBlob(
            uploadUrl,
            normalizedPath,
            fileName,
            fileType,
            'images'
          );
          
          if (!result.status || result.code !== 200) {
            throw new Error(result.msg || 'Failed to upload image');
          }
          
          return result.data[0];
        } catch (error) {
          console.error('Error in uploadImage:', error);
          throw error;
        }
      }

  updateUsername = async ({ username }: { username: string }): Promise<unknown> =>
    await this.externalApi
      .url(`user/check-username`)
      .post({ userName:username })
      .json(result => result).catch(err => {
        throw { message: JSON.parse(err.message)?.data || JSON.parse(err.message)?.message };
      });

  setPin = async ({ pin }: { pin: number }): Promise<{ status: number }> =>
    await this.externalApi
      .url(`users/${this.queryId}/pin/`)
      .post({ pin })
      .json(result => result);

  authRegister = async ({
    username,
    email,
    password,
    fcmToken,
    photo
  }: any) => {
    console.log(username,email,password,fcmToken)
    try {
      return await this.externalApi
        .url('auth/register')
        .post({
          userName:username,
          role: 'user',
          email,
          password,
          fcmToken,
          photo
        })
        .json(result => {
          return result;
        });
    } catch (error) {
      throw error;
    }
  };

  getReelChats = async (page: any) => {
    try {
      return await this.externalApi
        .url(`reel-chat?page=${page}`)
        .get()
        .json(result => {
          return result;
        });
    } catch (error) {
      throw error;
    }
  };

  getReelMessages = async ({ userId, page = 1, limit = 25 }) => {
    try {
      const url = `reel-chat/messages/${userId}?page=${page}&limit=${limit}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  deactivateAccount = async () => {
    try {
      const url = `user/deactivate`;
      const response = await this.externalApi.url(url).put().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  getTransactions = async (page: any) => {
    console.log('Somethin');
    try {
      return await this.externalApi
        .url(`plastic/transactions?page=${page}`)
        .get()
        .json(result => {
          return result;
        });
    } catch (error) {
      throw error;
    }
  };

  setReferralCode = async ({
    referralCode,
    headers = {},
  }: {
    referralCode: string;
    headers?: any;
  }) =>
    await this.externalApi
      .url('user/referral-code')
      .headers({
        ...headers,
      })
      .put({ referralCode: referralCode.toString() })
      .json(result => result);

  editPostCaption = async ({ text, postId }: { text: string; postId: string }) =>
    await this.externalApi
      .url(`post/edit-post/${postId}`)
      .put({ text })
      .json(result => {
        console.log(result);
        return result;
      });

  followUnFollowUseer = async (user: string, followed: boolean) =>
    await this.externalApi
      .url(followed ? 'social/unfollow-user' : 'social/follow-user')
      .put({ following: user })
      .json(result => result);

  blockUnblockuser = async (user: string, followed: boolean) =>
    await this.externalApi
      .url(`user/block/toggle/${user}`)
      .put({})
      .json(result => result);

  updateuser = async (user: any) =>
    await this.externalApi
      .url('user')
      .put(user)
      .json(result => result);

  getWaitingList = async () =>
    await this.externalApi
      .url(`users/?waiting-list=list&query-id=${this.queryId}`)
      .get()
      .json(result => {
        if (!result?.id) {
          return {};
        }

        return result;
      });

  sendCodeForForgotPin = async ({ email }: { email: string }) =>
    await this.externalApi
      .url('otp/generate')
      .post({ email: email, role: 'user', type: 'RESET' })
      .json(result => {
        console.log(result, 'eeeeeee');
        return result;
      });

  downloadPost = async ({ postId }: { postId: string }) =>
    await this.externalApi
      .url('post/download')
      .post({ postId: postId })
      .json(result => {
        console.log(result, 'eeeeeee');
        return result;
      });

  resetPinCodeConfirm = async ({ code, email }: {  code: string, email: string }) =>
    await this.externalApi
      .url('otp/verify')
      .put({ otp: code, email, type: 'RESET' })
      .json(result => {
        console.log(result, 'cohewoihdoiehoid');
        return result;
      }).catch(err => {
        console.log(err)
        throw { message: JSON.parse(err.message)?.data };
      });

  resetPinCodeFromCode = async ({ password }: { password: string }) =>
    await this.externalApi
      .url('auth/reset-password')
      .put({ password: password, confirmPassword: password })
      .json(result => {
        console.log(result, 'dddddddddddddd');
        return result;
      });

  getPlasticSizes = async (): Promise<PlasticItemType[]> =>
    await this.externalApi
      .url('plastic/sizes?page=1')
      .get()
      .json(result => {
        return result.data.data;
      });

  // getClosestDropOffLocations = async ({} // latitude,
  // // longitude,
  // : {
  //   // latitude: number;
  //   // longitude: number;
  // }): Promise<DropOffLocationItemType[]> =>
  //   await this.externalApi
  //     .url('plastic/agents?page=1')
  //     .get()
  //     .json(result => {
  //       console.log(result.data.data);
  //       return result.data.data;
  //     });

  getDropOffLocations = async (coords?: any): Promise<DropOffLocationItemType[]> =>
    await this.externalApi
      .url(
        `plastic/agents?page=1${
          !coords ? '' : `&latitude=${coords?.latitude}&longitude=${coords?.longitude}`
        }`
      )
      .get()
      .json(result => {
        console.log(result.data.data);
        return result.data.data;
      });

  addPlastics = async ({
    communityPointRatio,
    virtualMoneyRatio,
    plastics,
    plasticAgent,
  }: {
    plasticAgent: string;
    virtualMoneyRatio: any;
    communityPointRatio: any;
    plastics: { size: number; quantity: number }[];
  }): Promise<AddPlasticResponseType> =>
    await this.externalApi
      .url('plastic')
      .post({
        plasticAgent: plasticAgent,
        virtualMoneyRatio: virtualMoneyRatio,
        communityPointRatio: communityPointRatio,
        plastics: plastics,
        force: true,
      })
      .json(result => {
        console.log(plastics);
        console.log(result);
        return result;
      });

  updatePlasticsSizes = async ({
    sizes,
    plasticId,
  }: {
    plasticId: number;
    sizes: { size: number | string; quantity: number }[];
  }): Promise<AddPlasticResponseType> =>
    await this.externalApi
      .url(`plastics/${plasticId}/`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .patch({ sizes })
      .json(result => result);

  updatePlasticsSizesx = async ({
    sizes,
    queryId,
    plasticId,
  }: {
    queryId: string;
    plasticId: number;
    sizes: { size: number | string; quantity: number }[];
  }): Promise<AddPlasticResponseType> =>
    await this.externalApi
      .url(`plastics/${plasticId}/`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .patch({ sizes, queryId })
      .json(result => result);

  updatePlastics = async ({
    sizes,
    userType,
    plasticId,
    dropOffLocation,
  }: {
    plasticId: number;
    dropOffLocation: number | undefined;
    userType: 'AGENT' | 'USER';
    sizes: { size: number; quantity: number }[];
  }): Promise<AddPlasticResponseType> =>
    await this.externalApi
      .url(`plastics/${plasticId}/`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .patch({
        sizes: sizes,
        user_type: userType,
        dropoff_location: dropOffLocation,
      })
      .json(result => result);

  updatePlasticRatios = async ({
    cash,
    point,
    plasticId,
  }: {
    cash: number;
    point: number;
    plasticId: number;
  }): Promise<AddPlasticResponseType> =>
    await this.externalApi
      .url(`plastics/${plasticId}/`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .patch({
        virtual_money_ratio: cash,
        community_point_ratio: point,
      })
      .json(result => result);

  checkUserIsAgent = async (id: string) =>
    await this.externalApi
      .url('plastic/agent/count/' + id)
      .get()
      .json(result => {
        return result.data;
      });

  logout = async (req: any, auhttoken: any) =>
    await this.externalApi
      .url('auth/logout')
      .headers({
        accessToken: auhttoken,
      })
      .post(req)
      .json(result => {
        return result.data;
      });

  getTotalPlasticsToday = async (): Promise<boolean> =>
    await this.externalApi
      .url('plastics/?delivery-date=now')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getPlasticsFuture = async () =>
    await this.externalApi
      .url(`plastic/upcoming`)
      .get()
      .json(result => {
        return result.data;
      });

  getPlasticsAll = async (): Promise<boolean> =>
    await this.externalApi
      .url('plastics/?is-community-point=0')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getDropOffLocationByAgentId = async ({ id }: { id: number }): Promise<boolean> =>
    await this.externalApi
      .url(`plastics/drop-off-locations/?agent-id=${id}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  basicVerification = async ({
    gender,
    fullName,
    dob,
    email,
    city,
    country,
    referenceUsers,
  }: {
    gender: string;
    fullName: string;
    dob: string;
    email: string;
    city: string;
    country: string;
    referenceUsers: { user: string }[];
  }) => {
    return await this.externalApi
      .url('user/verify/basic')
      .put({
        gender,
        fullName,
        dob,
        email,
        city,
        country,
        referenceUsers,
      })
      .json(result => {
        console.log(result, 'hjhjhjhjhj');
        return result;
      });
  };

  searchUsers = async ({ searchText, page }: any) => {
    const apiUrl = `user/suggestions?search=${searchText}&page=${page}&showAll=1`;
    const result = await this.externalApi.url(apiUrl).get().json();
    return result.data;
  };

  getNotifications = async () => {
    const apiUrl = 'user/notifications';
    const result = await this.externalApi.url(apiUrl).get().json();
    console.log(result, 'notification');
    return result.data;
  };

  changePassword = async ({
    oldPassword,
    newPassword,
    confirmPassword,
  }: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<unknown> =>
    await this.externalApi
      .url('auth/change-password')
      .put({
        oldPassword: oldPassword,
        newPassword: newPassword,
        confirmPassword: confirmPassword,
      })
      .json(result => {
        console.log(result, 'asjdqjpojpwqej api');
        return result;
      });

 deleteAccount = async () => {
    try {
      const result = await this.externalApi
        .url('user/remove-account')
        .headers({
          ...this._getAuthorization(),
        })
        .delete()
        .json();
      
      console.log(result);
      return { success: true, data: result };
    } catch (err) {
      console.log(err, 'error');
      // Parse the error correctly
      let errorMessage = 'Something went wrong';
      
      if (err.response) {
        try {
          // Try to parse the error response
          const errorData = JSON.parse(err.response);
          errorMessage = errorData.msg || errorData.message || errorMessage;
        } catch (parseError) {
          // If error response is not valid JSON
          errorMessage = err.message || errorMessage;
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  // for met
  deletePost = async (id: string) => {
    await this.externalApi
      .url(`met/${id}`)
      .delete()
      .json(result => {
        console.log(result);
        return result;
      });
  };
  // for posst
  deleteUserPost = async (id: string) => {
    await this.externalApi
      .url(`post/${id}`)
      .delete()
      .json(result => {
        console.log(result);
        return result;
      });
  };
  checkRestaurantVisitStatus = async (id: string): Promise<any> =>
    await this.externalApi
      .url(`cartpo/already-visit?restaurantId=${id}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  setPaymentAccount = async ({
    number,
    default: paymentDefault,
    confirmNumber,
    previousAccounts,
  }: any) => {
    const response = await this.externalApi
      .url('user/payment-accounts')
      .post({
        linkedPaymentAccounts: [
          ...previousAccounts,
          {
            number: number,
            default: paymentDefault,
            confirmNumber: confirmNumber,
          },
        ],
      })
      .json((result: any) => {
        console.log(result, 'payment account set successfully');
        return result;
      });

    return response;
  };

  getStripePublishableKey = async (): Promise<string> => {
    try {
      const response = await this.externalApi
        .url('stripe/publishable-key')
        .get()
        .json((result: any) => {
          if (result.status && result.data) {
            return result.data;
          }
          throw new Error(result.msg || 'Failed to fetch Stripe publishable key');
        })
        .catch((err: any) => {
          const error = JSON.parse(err.message);
          throw new Error(error.msg || 'Failed to fetch Stripe publishable key');
        });

      return response;
    } catch (error: any) {
      console.error('Error fetching Stripe publishable key:', error);
      throw error;
    }
  };

  createPaymentIntent = async ({
    amount,
    currency,
  }: {
    amount: number;
    currency: string;
  }): Promise<{
    status: boolean;
    msg: string | number;
    data?: {
      clientSecret: string;
      paymentIntentId: string;
      amount: number;
      currency: string;
      status: string;
    };
  }> => {
    try {
      const response = await this.externalApi
        .url('stripe/create-payment-intent')
        .post({
          amount,
          currency: currency.toLowerCase(),
        })
        .json((result: any) => {
          if (result.status && result.data) {
            return {
              status: result.status,
              msg: result.msg,
              data: result.data,
            };
          }
          // Handle error response
          return {
            status: false,
            msg: result.msg || result.data || 'Failed to create payment intent',
          };
        })
        .catch((err: any) => {
          try {
            const error = JSON.parse(err.message);
            return {
              status: false,
              msg: error.msg || error.data || 'Failed to create payment intent',
            };
          } catch {
            return {
              status: false,
              msg: err.message || 'Failed to create payment intent',
            };
          }
        });

      return response;
    } catch (error: any) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  };

  initiatePaystackPayment = async ({
    amount,
    currency,
  }: {
    amount: number;
    currency: string;
  }): Promise<{
    statusCode: number;
    message: string;
    data?: {
      paymentId: string;
      reference: string;
      authorizationUrl: string;
    };
  }> => {
    try {
      const response = await this.externalApi
        .url('paystack/initiate')
        .post({
          amount,
          currency: currency.toUpperCase(),
        })
        .json((result: any) => {
          return result;
        })
        .catch((err: any) => {
          try {
            const error = JSON.parse(err.message);
            return {
              statusCode: error.statusCode || 500,
              message: error.message || error.data || 'Failed to initiate payment',
            };
          } catch {
            return {
              statusCode: 500,
              message: err.message || 'Failed to initiate payment',
            };
          }
        });

      return response;
    } catch (error: any) {
      console.error('Error initiating Paystack payment:', error);
      throw error;
    }
  };

  verifyPaystackPayment = async (reference: string): Promise<{
    status: boolean;
    message: string;
    data?: any;
  }> => {
    try {
      const response = await this.externalApi
        .url(`paystack/verify/${reference}`)
        .get()
        .json((result: any) => {
          return result;
        })
        .catch((err: any) => {
          try {
            const error = JSON.parse(err.message);
            return {
              status: false,
              message: error.message || error.data || 'Failed to verify payment',
            };
          } catch {
            return {
              status: false,
              message: err.message || 'Failed to verify payment',
            };
          }
        });

      return response;
    } catch (error: any) {
      console.error('Error verifying Paystack payment:', error);
      throw error;
    }
  };

  referenceResponse = async (userId: string, status: string) => {
    try {
      const requestBody = {
        status: status,
      };
      const result = await this.externalApi
        .url(`user/verify/basic/${userId}`)
        .put(requestBody)
        .json();
      console.log(result);
      return result;
    } catch (error) {
      throw error;
    }
  };

  minsUsageIncrementInfluence = async (id: string): Promise<{ data: any }> =>
    await this.externalApi
      .url(`user/add-influence/${id}`)
      .headers({
        ...this._getAuthorization(this.token),
      })
      .put()
      .json(result => result);

  approvedPlasticDelivery = async ({
    plasticId,
    plastics,
    queryId,
  }: {
    queryId: string;
    plasticId: number | string;
    plastics: any;
  }): Promise<unknown> =>
    await this.externalApi
      .url('plastic/complete')
      .post({
        plasticId: queryId,
        plasticAgent: plasticId,
        ...(plastics ? { plastics } : null),
      })
      .json(result => {
        console.log(result, 'asjdqjpojpwqej api');
        return result;
      });
  updateMetDiscount = async (id: string): Promise<unknown> =>
    await this.externalApi
      .url(`met/discount/${id}`)
      .put()
      .json(result => result);
  bookmarkRestaurant = async (id: string): Promise<unknown> =>
    await this.externalApi
      .url(`user/shop/bookmark/${id}`)
      .post()
      .json(result => {
        console.log(result, 'asjdqjpojpwqej api');
        return result;
      });
  likeRestaurant = async (id: string): Promise<unknown> =>
    await this.externalApi
      .url(`cartpo/shop/like/${id}`)
      .put()
      .json(result => {
        console.log(result, 'asjdqjpojpwqej api');
        return result;
      });

  getUserProfile = async (userId?: string): Promise<SignInResponseType> =>
    await this.externalApi
      .url('user' + (userId ? '?userId=' + userId : ''))
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getUserProfile0 = async (): Promise<SignInResponseType> =>
    await this.externalApi
      .url('user')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  calculateDiscount = async (merchantId: string, userId?: string, metId?: string): Promise<any> =>
    await this.externalApi
      .url('user/calculate-discount')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post({
        merchantId,
        userId,
        ...(metId && { metId }),
      })
      .json(result => result);

  getUserFollowing = async (): Promise<any> =>
    await this.externalApi
      .url('social/following-list')
      .headers({
        accessToken: this.token
      })
      .get()
      .json(result => result);
  getPostComments = async ({
    postId,
    parentId,
  }: {
    postId: string;
    parentId?: string;
  }): Promise<CommentsResponseData> => {
    let url = `comments/${postId}`;
    if (parentId) {
      url = `comments/${postId}?parent=${parentId}`;
    }

    return await this.externalApi
      .url(url)
      .get()
      .json(result => {
        console.log(result);
        return result;
      })
      .catch(err => {
        console.log('get comments error', err);
      });
  };

  getWaitingNumber = async (accessToken: string): Promise<any> =>
    await this.externalApi
      .url('auth/waiting-number')
      .headers({
        accessToken: accessToken,
      })
      .get()
      .json(result => result);

  getTotalPlasticCount = async (): Promise<any> =>
    await this.externalApi
      .url('plastic/total-plastics')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getMetAndFriendRank = async (userId?: string): Promise<any> =>
    await this.externalApi
      .url('met/user-rank?' + `userId=${userId}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => {
        console.log(result, 'met and friend rank');
        return result;
      });

  addMoment = async () =>
    await this.externalApi
      .url('plastics/delivery/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post({})
      .json(result => result);

  postMeetup = async ({ queryId }: { queryId: string }): Promise<PostMomentsResponse> =>
    await this.externalApi
      .url(`user/qr?q=${queryId}`)
      .headers({
        ...this._getAuthorization(),
      })
      .get()
      .json(result => result);
  // .catch(err => err);

  agentScan = async ({ queryId, agentId }: { queryId: string; agentId: string }): Promise<any> =>
    await this.externalApi
      .url(`plastic/scan/${queryId}/${agentId}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  withdrawFromWallet = async ({ amount, phone }: any): Promise<any> =>
    await this.externalApi
      .url(`plastic/withdraw`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post({ amount: amount, phone: phone })
      .json(result => result);

  postMoments = async (reqBody: any): Promise<PostMomentsResponse> =>
    await this.externalApi
      .url('met/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post(reqBody)
      .json(result => result);
  getUserMoments = async (
    userId?: string,
    userId2?: string,
    page?: number
  ): Promise<{ data: { data: UserMoment[] } }> =>
    await this.externalApi
      .url(
        'met?' +
          (userId ? `userId=${userId}` : '') +
          (userId2 ? `userId2=${userId2}` : '') +
          (page ? `page=${page}` : '')
      )
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getMoments = async (): Promise<GetMomentsResponseType[]> =>
    await this.externalApi
      .url('moments/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getWalletBalance = async (): Promise<any> =>
    await this.externalApi
      .url('plastic/balance/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getTransactions = async (): Promise<any> =>
    await this.externalApi
      .url('plastic/transactions')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getRestaurents = async (coord: any | undefined): Promise<any> =>
    await this.externalApi
      .url('cartpo/restaurant/nearby')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post({
        location: {
          type: 'Point',
          coordinates: [coord?.longitude ?? 0, coord?.latitude ?? 0],
        },
      })
      .json(result => result);
  getNotifications = async (): Promise<any> =>
    await this.externalApi
      .url('user/notifications/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result.data.data);

      uploadPhoto = async (formData: FormData | any): Promise<any> => {
        try {
          const { filePath: rawPath, fileName, fileType } = this.extractFileInfo(
            formData,
            ['images', 'image'],
            'image.jpg'
          );
          
          const normalizedPath = await this.normalizeFilePath(rawPath);
          const uploadUrl = `${this.baseUrl}media/image`;
          
          return await this.uploadFileWithBlob(
            uploadUrl,
            normalizedPath,
            fileName,
            fileType,
            'images'
          );
        } catch (error) {
          console.error('API uploadPhoto error:', error);
          throw error;
        }
      };
      getFeed = async ({
    pageParam = 1,
    token,
    feedType = ''
  }: {
    pageParam?: number;
    token: string;
    feedType?: string;
  }): Promise<any> => {
    let url = `post?page=${pageParam}`;
    if (feedType) {
      url += `&feedType=${feedType}`;
    }
    console.log(url, 'feedUrl')
    const response: any = await this.externalApi
      .url(`post/?page=${pageParam}&feedType=${feedType}`)
      .headers({
        accessToken: token,
      })
      .get()
      .json();
    
    return {
      posts: response.data.posts,
      nextPage: response.data.pagination.nextPage,
      hasNextPage: response.data.pagination.hasNextPage,
    };
  };

  getCommunityVerification = async ({ token }: { token: string }): Promise<any> => {
    const response: any = await this.externalApi.url(`user/community-verification`).get().json();
    return {
      statusCode: response.statusCode,
      message: response.message,
      data: response.data,
    };
  };

  submitVerification = async ({ token }: { token: string }): Promise<any> => {
    const response: any = await this.externalApi.url('user/submit-verification').post().json();
    return response;
  };

  submitLocalCreatorVerification = async ({ token }: { token: string }): Promise<any> => {
    const response: any = await this.externalApi.url('user/apply-for-creator').post().json();
    return response;
  };

  verifySelfie = async ({
    token,
    formData,
  }: {
    token: string;
    formData: FormData | any;
  }): Promise<any> => {
    try {
      const { filePath: rawPath, fileName, fileType } = this.extractFileInfo(
        formData,
        ['selfie', 'image', 'photo'],
        'selfie.jpg'
      );
      
      const normalizedPath = await this.normalizeFilePath(rawPath);
      const uploadUrl = `${this.baseUrl}user/verify-selfie`;
      
      return await this.uploadFileWithBlob(
        uploadUrl,
        normalizedPath,
        fileName,
        fileType,
        'selfie'
      );
    } catch (error) {
      console.error('API verifySelfie error:', error);
      throw error;
    }
  };

  getLocalCreator = async ({ token }: { token: string }): Promise<any> => {
    const response: any = await this.externalApi.url(`user/local-creator`).get().json();
    return {
      statusCode: response.statusCode,
      message: response.message,
      data: response.data,
    };
  };

  getCommunityPointsRank = async (): Promise<CommunityRankItemType[]> =>
    await this.externalApi
      .url('wallets/get-by/?community-points=highest&period=month')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);

  getMetLeaderboard = async (): Promise<
    {
      _id: string;
      user: {
        _id: string;
        userName: string;
        firstName: null | string;
        lastName: null | string;
        photo: null | { mediaType: string; mediaId: string };
      };
      metCount: 1;
    }[]
  > =>
    await this.externalApi
      .url('met/user/leaderboard?page=1')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result.data.data);
  getMetPairLeaderboard = async (): Promise<
    {
      _id: string;
      users: {
        _id: string;
        userName: string;
        firstName: null | string;
        lastName: null | string;
        photo: null | { mediaType: string; mediaId: string };
      }[];
      metCount: 1;
    }[]
  > =>
    await this.externalApi
      .url('met/pair/leaderboard?page=1')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result.data.data);

  getQuizs = async (): Promise<{ data: { quiz: Quiz } }> =>
    await this.externalApi
      .url('quiz/' + QUIZ_ID)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => {
        console.log(result);
        return result;
      });
  getFollowers = async (userId?: string): Promise<{ data: any }> =>
    await this.externalApi
      .url(`social/followers-list${userId ? `?userId=${userId}` : ''}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getMets = async (userId?: string): Promise<{ data: any }> =>
    await this.externalApi
      .url(`met/users${userId ? `?userId=${userId}` : ''}`)
      .headers({
         ...this._getAuthorization(),
       })
      .get()
      .json(result => result);

  getRecentMets = async (): Promise<{ data: any }> =>
    await this.externalApi
      .url(`met/recent-users`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getRestaurantMenu = async (id: string): Promise<{ data: any }> =>
    await this.externalApi
      .url(`products/all-products-from-seller/${id}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .get()
      .json(result => result);
  getMets0 = async (): Promise<{ data: any }> =>
    await this.externalApi
      .url('met/users')
       .headers({
         ...this._getAuthorization(),
       })
      .get()
      .json(result => result);
  getSuggestions = async (): Promise<{ data: any }> =>
    await this.externalApi
      .url('user/suggestions')
       .headers({
         ...this._getAuthorization(),
       })
      .get()
      .json(result => result);

  createPost = async (reqBody: any): Promise<PostMomentsResponse> =>
    await this.externalApi
      .url('post/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      //   // 'Content-Type': 'multipart/form-data',
      // })
      .post(reqBody)
      // .res();
      .json(result => result);
  createRating = async (reqBody: any): Promise<PostMomentsResponse> =>
    await this.externalApi
      .url('rating/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      //   // 'Content-Type': 'multipart/form-data',
      // })
      .post(reqBody)
      // .res();
      .json(result => result);

  fetchNotifications = async (pageParam = 1) => {
    const response = await this.externalApi
      .url(`notification?page=${pageParam}`)
      .get()
      .json(data => {
        console.log(data, 'notificationData')
        return {
          data: data.data.data,
          nextPage: data.data.pagination?.nextPage ?? null,
        };
      });

    return response;
  };
  attemptQuiz = async (reqBody: any): Promise<any> =>
    await this.externalApi
      .url('quiz/attempt/')
      // .headers({
      //   ...this._getAuthorization(this.token),
      //   // 'Content-Type': 'multipart/form-data',
      // })
      .post(reqBody)
      // .res();
      .json(result => result);

  sharePost = async (reqBody: { postId: string; receiver: string }): Promise<any> =>
    await this.externalApi
      .url('post/share/' + reqBody.postId + '/' + reqBody.receiver)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post(reqBody)
      .json(result => result);
  reportPost = async (reqBody: {
    post?: string;
    reason: string;
    reportedUser?: string;
  }): Promise<any> =>
    await this.externalApi
      .url('report')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post(reqBody)
      .json(result => result);
  bookMarkPost = async (reqBody: { entity: string, entityType: string }): Promise<any> => {
    try {
      const result = await this.externalApi
        .url('bookmark/')
        // .headers({
        //   ...this._getAuthorization(this.token),
        // })
        .post(reqBody)
        .json();

      return result;
    } catch (error) {
      console.error('Error in bookMarkPost:', error);
      throw error; // Rethrow the error after logging it
    }
  };
  addComment = async (reqBody: CommentReqBody): Promise<any> =>
    await this.externalApi
      .url('comments')
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .post(reqBody)
      .json(result => {
        console.log(result, 'comment');
        return result;
      });

  // likeUnlikePost = async (reqBody: { postId: string }): Promise<any> =>
  //   await this.externalApi
  //     .url('post/like/' + reqBody.postId)
  //     .headers({
  //       ...this._getAuthorization(this.token),
  //     })
  //     .put(reqBody)
  //     .json(result => result);
  likeUnlikePost = async (reqBody: { entity: string, entityType: string }): Promise<any> =>
    await this.externalApi
      .url(`post/boost-like/${reqBody.entity}`)
      // .headers({
      //   ...this._getAuthorization(this.token),
      // })
      .put()
      .json(result => result);
      // Fix for the wretch implementation
      UnlikePost = async (reqBody: { entity: string, entityType: string }) => {
        // Make sure we have the current token
        const auhttoken = this.token;
        
        
        return axios.delete(`${this.baseUrl}like`, {
          data: reqBody, // This is how you send a body with DELETE in axios
          headers: {
            'Content-Type': 'application/json',
            // Use the proper Authorization format - likely Bearer token
            
              accessToken: auhttoken,
          
          }
        }).then(response => response.data);
      }
      likeComment = async (commentId: string): Promise<any> =>
        await this.externalApi
          .url('like')
          .put({ entity: commentId, entityType: 'comment' })
          .json(result => result);
      
      unlikeComment = async (commentId: string): Promise<any> => {
        const authToken = this.token;
        
        return axios.delete(`${this.baseUrl}like`, {
          data: { entity: commentId, entityType: 'comment' },
          headers: {
            'Content-Type': 'application/json',
            accessToken: authToken,
          }
        }).then(response => response.data);
      }

      unBookmark = async (reqBody: { entity: string, entityType: string }) => {
        // Make sure we have the current token
        const auhttoken = this.token;
        
        
        return axios.delete(`${this.baseUrl}bookmark`, {
          data: reqBody, // This is how you send a body with DELETE in axios
          headers: {
            'Content-Type': 'application/json',
            // Use the proper Authorization format - likely Bearer token
            
              accessToken: auhttoken,
          
          }
        }).then(response => response.data);
      }

  getPlasticRescued = async (userId: any, page = 1, limit = 10) => {
    try {
      const url = `plastic/pending-past-plastic/${userId}?page=${page}&limit=${limit}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };
  getMetUserList = async (id: any) => {
    try {
      const url = `met/users?userId=${id}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  deletePlastic = async (id: any) => {
    console.log('🚀 ~ ApiClass ~ deletePlastic ~ id:', id);
    try {
      const url = `plastic/delete/${id}`;
      const response = await this.externalApi.url(url).delete().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  getVerificationStatus = async (id: any) => {
    try {
      const url = `user/verification-status/${id}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  getMetsForUsers = async (id1: any, id2: any) => {
    try {
      const url = `met?userId=${id1}&userId2=${id2}`;
      const response = await this.externalApi.url(url).get().json();
      console.log('🚀 ~ ApiClass ~ getMetsForUsers= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  getUserActivityStatus = async (id: any) => {
    try {
      const url = `user/activity/${id}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };
  startFriendTree = async (friend: any) => {
    try {
      const url = `tree`;
      const response = await this.externalApi.url(url).post({ friend }).json();
      console.log('🚀 ~ ApiClass ~ startFriendTree= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  borrowSeed = async (friend: any) => {
    console.log('🚀 ~ ApiClass ~ borrowSeed= ~ friend:', friend);
    try {
      const url = `tree/borrow-seed`;
      const response = await this.externalApi.url(url).post({ friend }).json();
      console.log('🚀 ~ ApiClass ~ borrowSeed= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  getMetLast7Days = async () => {
    console.log('getMetLast7Days');
    try {
      const url = `met/recent-users`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  PlantSeedForNotMet = async (friend: any, tree: any) => {
    console.log('🚀 ~ ApiClass ~ PlantSeedForNotMet= ~ friend:', friend);
    try {
      const url = `tree/plant-seed`;
      const response = await this.externalApi.url(url).post({ friend, tree }).json();
      console.log('🚀 ~ ApiClass ~ PlantSeedForNotMet= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  PlantSeedForMet = async (reqBody: any) => {
    try {
      const url = `tree/plant-seed-met`;
      const response = await this.externalApi.url(url).post(reqBody).json();
      console.log('🚀 ~ ApiClass ~ PlantSeedForMet= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  PlantSeedForNoMet = async (reqBody: any) => {
    await this.externalApi
      .url(`tree/plant-seed`)
      .post(reqBody)
      .json(result => {
        console.log('PlantSeedForNoMet api', result);
        return result;
      });
  };

  AcceptOrRejectSeed = async (notificationId: string, reqBody: any) => {
    await this.externalApi
      .url(`tree/seed-request/${notificationId}`)
      .put(reqBody)
      .json(result => {
        console.log('AcceptOrRejectSeed api', result);
        return result;
      });
  };

  HarvestApples = async (treeId: any) => {
    try {
      const response = await this.externalApi.url(`tree/harvest/${treeId}`).put();

      const result = await response.json();
      console.log('harvestApples api', result);
      return result;
    } catch (error) {
      console.error('Error harvesting apples:', error);
      throw error;
    }
  };

  UpgradeHarvestCapacity = async (treeId: any) => {
    await this.externalApi
      .url(`tree/capacity/${treeId}`)
      .put({
        tree: treeId,
      })
      .json(result => {
        console.log('UpgradeHarvestCapacity api', result);
        return result;
      });
  };

  UpgradeHarvestSpeed = async (treeId: any) => {
    await this.externalApi
      .url(`tree/speed/${treeId}`)
      .put({
        tree: treeId,
      })
      .json(result => {
        console.log('UpgradeHarvestSpeed api', result);
        return result;
      });
  };

  ExchangeApple = async (reqBody: any) => {
    try {
      const response = await this.externalApi.url(`tree/apples-exchange`).put(reqBody).json();
      console.log('ExchangeApple api', response);
      return response;
    } catch (error) {
      console.error('Error in ExchangeApple:', error);
      throw error;
    }
  };

  getAlreadyMetLast7Days = async (user1: any, user2: any) => {
    console.log('getMetLast7Days');
    try {
      const url = `met/check-met?user1=${user1}&user2=${user2}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  GetTrees = async () => {
    console.log('GetTrees');
    try {
      const url = `tree`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  GetFriendsTreeData = async (friendId: string) => {
    try {
      const url = `tree/${friendId}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  GetTreesLevel = async () => {
    console.log('GetTrees');
    try {
      const url = `tree/levels`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };
  GetTreeById = async (treeId: string) => {
    try {
      const url = `tree/find/${treeId}`;
      const response = await this.externalApi.url(url).get().json();
      return response;
    } catch (error) {
      throw error;
    }
  };

  CollectApples = async (treeId: any) => {
    try {
      const response = await this.externalApi.url(`tree/collect-apples/${treeId}`).put();
      const result = await response.json();
      console.log(result, 'collect apples api');
      return result;
    } catch (error) {
      console.error(error);
      throw error; // Rethrow the error so it can be caught in handleHarvest
    }
  };

  createGoLive = async ({
    text,
    visibility,
    media,
    streamType,
    linkedShop,
    menu,
  }: {
    text?: string;
    visibility?: string;
    media?: any;
    streamType?: any;
    linkedShop?: any;
    menu?: any;
  }) => {
    console.log('golive run', text, visibility, media, streamType, linkedShop, menu);
    try {
      const url = `goLive/create`;
      const response = await this.externalApi
        .url('goLive/create')
        .post({ text, visibility, media, streamType, linkedShop, menu })
        .json();
      console.log('🚀 ~ ApiClass ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };

  agoraToken = async ({ channelName, role, userId }: { channelName: string; role: string; userId: string }) => {
    console.log('agora token', channelName, role);
    try {
      const url = `goLive/get-agora-token`;
      //pass acess token in header 
      const headers = {
        accessToken: this.token,
      };
      const response = await this.externalApi.url(url).headers(headers).post({ channelName, role, userId }).json();
      console.log('🚀 ~ ApiClass ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };

  getLiveStream = async () => {
    try {
      const url = `goLive/get-live-streams`;
      const response = await this.externalApi.url(url).get().json();
      console.log('🚀 ~ ApiClass ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };

  requestForCohost = async ({ channelName }: { channelName: string }) => {
    console.log('requestForCohost', channelName);
    try {
      const url = `goLive/request-for-cohost`;
      const response = await this.externalApi.url(url).post({ channelName }).json();
      console.log('🚀 ~ ApiClass ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };


  leaveStram = async ({ channelName }: { channelName: string }) => {
    console.log('leaveStram', channelName);
    try {
      const url = `goLive/leave-stream`;
      const response = await this.externalApi.url(url).post({ channelName }).json();
      console.log('🚀 ~ ApiClassleave ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };

  getPendingRequest = async ({ channelName }: { channelName: string }) => {
    console.log('getMetLast7Days');
    try {
      const url = `goLive/get-pending-requests?channelName=${channelName}`;
      const response = await this.externalApi.url(url).get().json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  createHashtag = async ({ name }: { name: string }) => {
    try {
      const url = `hashtag`;
      const response = await this.externalApi.url(url).post({ name }).json();
      console.log('🚀 ~ ApiClass ~ response:', response);
      return response;
    } catch (error) {
      console.log('🚀 ~ ApiClass ~ error:', error);
      throw error;
    }
  };

  getHashTags = async ({ name }: { name: string }) => {
    console.log('🚀 ~ ApiClass ~ getHashTags= ~ name:', name);
    try {
      const url = `hashtag/${name}`;
      const response = await this.externalApi.url(url).headers(this._getAuthorization()).get().json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  getAllHashtags = async () => {
    try {
      const url = `hashtag`;
      const response = await this.externalApi.url(url).get().json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  sendGift = async ({ postId, gift }: any) => {
    try {
      const url = `post/send-gift/${postId}`;
      const response = await this.externalApi.url(url).put({ gift }).json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  shareLive = async ({ channelName, receiver }: any) => {
    try {
      const url = `goLive/share-live-stream`;
      const response = await this.externalApi.url(url).post({ channelName, receiver }).json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  invitCoHost = async ({ channelName, receiver }: any) => {
    try {
      const url = `goLive/invite-cohost`;
      const response = await this.externalApi.url(url).post({ channelName, receiver }).json();
      console.log('🚀 ~ ApiClass ~ invitCoHost= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  acceptRequest = async ({ channelName, sender }: any) => {
    try {
      const url = `goLive/accept-request`;
      const response = await this.externalApi.url(url).post({ channelName, sender }).json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };
  rejectRequest = async ({ channelName, sender }: any) => {
    try {
      const url = `goLive/reject-request`;
      const response = await this.externalApi.url(url).post({ channelName, sender }).json();
      console.log('🚀 ~ ApiClass ~ getPandingRequest= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };

  removeCoHost = async ({ channelName, cohostId }: { channelName: string; cohostId: any }) => {
    try {
      const url = `goLive/remove-cohost`;
      const response = await this.externalApi.url(url).post({ channelName, cohostId }).json();

      console.log('🚀 ~ ApiClass ~ removeCoHost ~ response:', response);
      return response;
    } catch (error) {
      console.error('Error in removeCoHost:', error); // Log the error
      throw error;
    }
  };

  linkBusiness = async ({ businessId }: any) => {
    try {
      const url = `user/link-business/${businessId}`;
      const response = await this.externalApi.url(url).put().json();
      console.log('🚀 ~ ApiClass ~ linkBusiness= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };
  unlinkBusiness = async ({ userId, businessId }: any) => {
    console.log('🚀 ~ ApiClass ~ unlinkBusiness= ~ userId, businessId:', userId, businessId);
    try {
      const url = `user/unlink-business`;
      const response = await this.externalApi.url(url).put({ userId, businessId }).json();
      console.log('🚀 ~ ApiClass ~ unlinkBusiness= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };
  getLinkedBusiness = async () => {
    try {
      const url = `user/linked-businesses`;
      const response = await this.externalApi.url(url).get().json();
      console.log('🚀 ~ ApiClass ~ getLinkedBusiness= ~ response:', response);
      return response;
    } catch (error) {
      throw error;
    }
  };
}

const Api = new ApiClass();

export default Api;
