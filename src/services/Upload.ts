import axios from 'axios';
import BackgroundService from 'react-native-background-actions';
import RNFS from 'react-native-fs';
import Api from './Api';
import RNFetchBlob from 'react-native-blob-util';

type Data = { name: string; filename: string; type: string; data: string }[];
type OnSuccess = (data: any, id: any) => void;

const uploadFileInChunks = async (filePath: string, currentFileSize: number) => {
  const uploadUrl = Api.baseUrl + 'post/upload';
  const chunkSize = 1023; //READ THE POINTS BELOW THE CODE

  try {
    const fileSize = currentFileSize;
    let offset = 0;
    while (offset < fileSize) {
      //here we are reading only a small chunk of the file.
      const chunk = await RNFS.read(filePath, chunkSize, offset, 'base64');
      const requestBody = {
        media: { fileContent: chunk, offset: offset.toString(), totalSize: fileSize.toString() },
      };

      const res = await axios({
        method: 'POST',
        url: uploadUrl,
        headers: {
          ...Api._getAuthorization(Api.token),
          'Content-Type': 'application/json', // since we are sending base64 in JSON format
        },
        data: JSON.stringify(requestBody),
      });
      let percentage = Math.round((offset / fileSize) * 100);
      console.log('filesize, offset ', fileSize, offset);
      await BackgroundService.updateNotification({
        progressBar: {
          max: 100,
          value: percentage,
        },
        taskDesc: `Uploading file: ${percentage}% completed`,
      });
      offset += chunkSize;
    }
    console.log('Upload complete');
    await BackgroundService.updateNotification({
      taskDesc: 'File Uploaded',
    });
  } catch (error) {
    console.error('Error during chunk upload:', error);
    await BackgroundService.updateNotification({
      taskDesc: 'File upload Failed',
    });
  }
};

const updateNotifProgress = async (progress: number) => {
  await BackgroundService.updateNotification({
    progressBar: {
      max: 100,
      value: progress,
    },
    taskDesc: `Uploading file: ${progress}% completed`,
  });
};

const completeNotifProgress = async () => {
  await BackgroundService.updateNotification({
    taskDesc: 'File upload Failed',
  });
};

export const uploadFile = async (
  data: Data,
  onSuccess: OnSuccess,
  id: any,
  onProgress: (id: any, progress: number) => void,
  isNotif?: boolean
) => {
  const uploadUrl = `${Api.baseUrl}post/upload`;

  RNFetchBlob.fetch(
    'POST',
    uploadUrl,
    {
      //... some headers,
      ...Api._getAuthorization(Api.token),
      'Content-Type': 'multipart/form-data',
      Connection: 'close',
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
      //       completeNotifProgress
    });
};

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
  await BackgroundService.start(async () => {
    setTimeout(() => {
      completeNotifProgress();
    }, 2000);
  }, options);
};
