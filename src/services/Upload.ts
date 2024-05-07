import axios from 'axios';
// import BackgroundService from 'react-native-background-actions';
import * as RNFS from '@dr.pogodin/react-native-fs';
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

export const uploadFile = async (
  data: Data,
  onSuccess: OnSuccess,
  id: any,
  onProgress: (id: any, progress: number) => void,
  token: any,
  isNotif?: boolean
) => {
  const uploadUrl = `${Api.baseUrl}post/upload`;

  const result = storage.getString('tokensAndQueryId');
  const { accessToken } = JSON.parse(result ? result : JSON.stringify({ accessToken: '' }));

  RNFetchBlob
    .fetch(
      'POST',
      uploadUrl,
      {
        //... some headers,
        ...Api._getAuthorization(accessToken),
        'Content-Type': 'multipart/form-data',
        // Connection: 'close',
      },
      data
    )
    .uploadProgress(async (written, total) => {
      const progress = ((written / total) * 100).toString();
      let progressPercentage = parseInt(progress);

      if (progressPercentage >= 99) progressPercentage = 99;
      onProgress(id, progressPercentage);
      if (isNotif) await updateNotifProgress(progressPercentage);
    })
    // listen to download progress event
    .progress(async (r, t) => {
      const received = Number(r);
      const total = Number(t);
      const progress = ((received / total) * 100).toString();
      let progressPercentage = parseInt(progress);
      onProgress(id, progressPercentage);
      if (isNotif) await updateNotifProgress(progressPercentage);
    })
    .then(async resp => {
      // ...
      const responseData = JSON.parse(resp.data);
      onSuccess(responseData, id);

      if (isNotif) await completeNotifProgress();
    })
    .catch(async err => {
      // ...
      onSuccess(err, id);
      failNotifProgress();
      //       completeNotifProgress
    });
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
