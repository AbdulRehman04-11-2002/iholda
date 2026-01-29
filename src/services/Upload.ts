import axios from 'axios';
// import BackgroundService from 'react-native-background-actions';
import Api from './Api';
import RNFetchBlob from 'react-native-blob-util';
import { storage } from '../../App';

type Data = { name: string; filename: string; type: string; data: string }[];
type OnSuccess = (data: any, id: any) => void;

// const uploadFileInChunks = async (filePath: string) => {
//   const uploadUrl = Api.baseUrl + 'post/upload';
//   const chunkSize = 10023; //READ THE POINTS BELOW THE CODE

//   try {
//     const stats = await RNFetchBlob.fs.stat(filePath);
//     const fileSize = stats.size;
//     let offset = 0;
//     while (offset < fileSize) {
//       //here we are reading only a small chunk of the file.
//       const chunk = await RNFS.read(filePath, chunkSize, offset, 'base64');

//       const formData = new FormData();
//       formData.append('media', chunk);

//       const res = await axios({
//         method: 'POST',
//         url: uploadUrl,
//         headers: {
//           ...Api._getAuthorization(Api.token),
//           'Content-Type': 'multipart/form-data', // since we are sending base64 in JSON format
//         },
//         data: formData,
//       });
//       console.log("🚀 ~ uploadFileInChunks ~ res:", res.data)
//       let percentage = Math.round((offset / fileSize) * 100);
//       console.log('filesize, offset ', fileSize, offset);
//       await BackgroundService.updateNotification({
//         progressBar: {
//           max: 100,
//           value: percentage,
//         },
//         taskDesc: `Uploading file: ${percentage}% completed`,
//       });
//       offset += chunkSize;
//     }
//     console.log('Upload complete');
//     await BackgroundService.updateNotification({
//       taskDesc: 'File Uploaded',
//     });
//   } catch (error) {
//     console.error('Error during chunk upload:', error);
//     await BackgroundService.updateNotification({
//       taskDesc: 'File upload Failed',
//     });
//   }
// };

const updateNotifProgress = async (progress: number) => {
  // await BackgroundService.updateNotification({
  //   progressBar: {
  //     max: 100,
  //     value: progress,
  //   },
  //   taskDesc: `Uploading file: ${progress}% completed`,
  // });
};

const completeNotifProgress = async () => {
  // await BackgroundService.updateNotification({
  //   taskDesc: 'File upload Failed',
  // });
};

const failNotifProgress = async () => {
  // await BackgroundService.updateNotification({
  //   taskDesc: 'File upload Failed',
  // });
};

/** Parse response body as JSON; throw with clear message if server returned HTML or non-JSON */
const parseUploadResponse = (data: string, context: string): any => {
  const trimmed = (data || '').toString().trim();
  if (!trimmed) {
    throw new Error(`${context}: Empty response from server`);
  }
  if (trimmed.startsWith('<')) {
    throw new Error(
      `${context}: Server returned HTML instead of JSON (e.g. error page). Check network or try again.`
    );
  }
  try {
    return JSON.parse(trimmed);
  } catch (e) {
    throw new Error(`${context}: Invalid JSON response - ${(e as Error).message}`);
  }
};

export const uploadFile = async (
  data: any[],
  onSuccess: (response: any, id: string) => void,
  id: string,
  onProgress: (id: string, progress: number) => void,
  token: string
) => {
  try {
    // First determine what we're uploading
    const videoItem = data.find(item => item.name === 'media');
    const thumbnailItem = data.find(item => item.name === 'thumbnail');
    const photoItem = data.find(item => item.name === 'photo');
    
    // Check if this is a video upload or photo upload
    const isVideoUpload = !!videoItem;
    const isPhotoUpload = !!photoItem;
    
    console.log(data, 'uploadData');
    
    // Upload video if it exists
    let videoResponse = null;
    if (isVideoUpload) {
      const filePath = videoItem.data.replace('ReactNativeBlobUtil-file://', '');
      const videoUploadUrl = `${Api.baseUrl}media/video`;
      console.log(`Uploading video to ${videoUploadUrl}`);
      
      const videoUploadResponse = await RNFetchBlob.fetch(
        'POST',
        videoUploadUrl,
        {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'videos', // Match the key from Postman (videos for video upload)
            filename: videoItem.filename,
            type: videoItem.type,
            data: RNFetchBlob.wrap(filePath), // Properly format the file data
          },
        ]
      )
      .uploadProgress((written, total) => {
        // Calculate progress percentage (max 50% for video upload if thumbnail exists)
        const maxProgress = thumbnailItem ? 50 : 100;
        const progress = Math.min(((written / total) * maxProgress), maxProgress - 1);
        const progressPercentage = Math.floor(progress);
        
        console.log(`Video upload progress: ${progressPercentage}%`);
        onProgress(id, progressPercentage);
      });
      
      if (videoUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Video upload failed (HTTP ${videoUploadResponse.respInfo?.status ?? 'error'}). Try again.`
        );
      }
      videoResponse = parseUploadResponse(videoUploadResponse.data, 'Video upload');
      console.log('Video upload response:', videoResponse);
      
      if (videoResponse.status !== true) {
        throw new Error(videoResponse.message || 'Video upload failed');
      }
    }
    
    // Upload thumbnail if it exists (only for videos)
    let thumbnailResponse = null;
    if (thumbnailItem) {
      const thumbnailPath = thumbnailItem.data.replace('ReactNativeBlobUtil-file://', '');
      const thumbnailUploadUrl = `${Api.baseUrl}media/image`;
      console.log(`Uploading thumbnail to ${thumbnailUploadUrl}`);
      
      const thumbnailUploadResponse = await RNFetchBlob.fetch(
        'POST',
        thumbnailUploadUrl,
        {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'images', // Match the key from Postman
            filename: thumbnailItem.filename,
            type: thumbnailItem.type,
            data: RNFetchBlob.wrap(thumbnailPath),
          },
        ]
      )
      .uploadProgress((written, total) => {
        // Calculate progress percentage (50-99% for thumbnail upload)
        const progress = 50 + Math.min(((written / total) * 49), 49);
        const progressPercentage = Math.floor(progress);
        
        console.log(`Thumbnail upload progress: ${progressPercentage}%`);
        onProgress(id, progressPercentage);
      });
      
      if (thumbnailUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Thumbnail upload failed (HTTP ${thumbnailUploadResponse.respInfo.status}). Try again.`
        );
      }
      thumbnailResponse = parseUploadResponse(thumbnailUploadResponse.data, 'Thumbnail upload');
      console.log('Thumbnail upload response:', thumbnailResponse);
      
      if (thumbnailResponse.status !== true) {
        throw new Error(thumbnailResponse.message || 'Thumbnail upload failed');
      }
    }
    
    // Upload photo if it exists (for photo posts)
    let photoResponse = null;
    if (isPhotoUpload) {
      const photoPath = photoItem.data.replace('ReactNativeBlobUtil-file://', '');
      const photoUploadUrl = `${Api.baseUrl}media/image`;
      console.log(`Uploading photo to ${photoUploadUrl}`);
      
      const photoUploadResponse = await RNFetchBlob.fetch(
        'POST',
        photoUploadUrl,
        {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'images', // Match the key from Postman (images for photo upload)
            filename: photoItem.filename,
            type: photoItem.type,
            data: RNFetchBlob.wrap(photoPath),
          },
        ]
      )
      .uploadProgress((written, total) => {
        const progress = Math.min(((written / total) * 100), 99);
        const progressPercentage = Math.floor(progress);
        
        console.log(`Photo upload progress: ${progressPercentage}%`);
        onProgress(id, progressPercentage);
      });
      
      if (photoUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Photo upload failed (HTTP ${photoUploadResponse.respInfo.status}). Try again.`
        );
      }
      photoResponse = parseUploadResponse(photoUploadResponse.data, 'Photo upload');
      console.log('Photo upload response:', photoResponse);
      
      if (photoResponse.status !== true) {
        throw new Error(photoResponse.message || 'Photo upload failed');
      }
    }
    
    // Combine responses based on what was uploaded
    const combinedResponse = {
      statusCode: 200,
      data: {
        data: {
          video: videoResponse?.data || null,
          thumbnail: thumbnailResponse?.data || null,
          photo: photoResponse?.data || null
        }
      }
    };
    
    // Update progress to 100%
    onProgress(id, 100);
    
    // Call success callback
    console.log(combinedResponse, 'combinedResponse');
    onSuccess(combinedResponse, id);
    
    return combinedResponse;
  } catch (error) {
    console.error('Upload error:', error);
    
    // Format error response
    const errorResult = {
      statusCode: 500,
      message: (error as Error).message || 'Upload failed',
      id: id
    };
    
    // Call success callback with error info
    onSuccess(errorResult, id);
    
    return errorResult;
  }
};

// export const uploadFile = async (
//   data: Data,
//   onSuccess: OnSuccess,
//   id: any,
//   onProgress: (id: any, progress: number) => void,
//   token: any,
//   isNotif?: boolean
// ) => {
//   const uploadUrl = `${Api.baseUrl}post/upload`;

//   const result = storage.getString('tokensAndQueryId');
//   const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));

//   RNFS.uploadFiles({
//     toUrl: uploadUrl,
//     files: data,
//     method: 'POST',
//     headers: {
//       ...Api._getAuthorization(accessToken),
//       // 'Content-Type': 'multipart/form-data',
//     },
//     begin: () => {
//       console.log('File Uploading Started...');
//     },
//     progress: ({ totalBytesSent, totalBytesExpectedToSend }) => {
//       let percentage = Math.floor((totalBytesSent / totalBytesExpectedToSend) * 100);
//       console.log('UPLOAD IS ' + percentage + '% DONE!');
//       onProgress(id, percentage);
//       // if (isNotif) await updateNotifProgress(percentage);
//     },
//   })
//     .promise.then(async resp => {
//       // ...
//       console.log("🚀 ~ resp:", resp)
//       const responseData = JSON.parse(resp.body);
//       onSuccess(responseData, id);

//       if (isNotif) await completeNotifProgress();
//     })
//     .catch(async err => {
//       // ...
//       onSuccess(err, id);
//       failNotifProgress();
//       //       completeNotifProgress
//     });
// };

export const uploadWithNotif = async (
  data: Data,
  onSuccess: OnSuccess,
  id: any,
  onProgress: (id: any, progress: number) => void
) => {
  const options = {
    taskName: 'FileUpload',
    taskTitle: 'Uploading File',
    taskDesc: 'Progress',
    taskIcon: {
      name: 'ic_launcher',
      type: 'mipmap',
    },
    color: '#ff00ff',
    //change this for opening the app from notification
    linkingURI: 'uploadFile',
  };
  // await BackgroundService.start(() => uploadFile(data, onSuccess, id, onProgress), options);
  // await BackgroundService.start(() => uploadFileInChunks(data[0].data ), options);
};
