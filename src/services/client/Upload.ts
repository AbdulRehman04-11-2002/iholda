// import BackgroundService from 'react-native-background-actions';
import RNFetchBlob from 'react-native-blob-util';
import { API_BASE_URL } from './baseUrl';
import { mediaUploadPaths } from '../media/uploadPaths';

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
    const authHeaders: { [key: string]: string } = token ? { Authorization: `Bearer ${token}` } : {};

    // First determine what we're uploading
    const videoItem = data.find(item => item.name === 'media');
    const thumbnailItem = data.find(item => item.name === 'thumbnail');
    const photoItem = data.find(item => item.name === 'photo');

    // Check if this is a video upload or photo upload
    const isVideoUpload = !!videoItem;
    const isPhotoUpload = !!photoItem;

    // Upload video if it exists
    let videoResponse = null;
    if (isVideoUpload) {
      const rawPath = videoItem.data;
      
      // Validate the data is already wrapped or is a valid path
      let videoData;
      if (typeof rawPath === 'string' && rawPath.startsWith('ReactNativeBlobUtil-file://')) {
        // Already wrapped by RNFetchBlob.wrap() - use as is
        videoData = rawPath;
      } else {
        // Clean and wrap the path
        const cleanPath = String(rawPath).replace('file://', '');
        if (!cleanPath || cleanPath.trim() === '') {
          throw new Error('Invalid video file path');
        }
        videoData = RNFetchBlob.wrap(cleanPath);
      }
      
      const videoUploadUrl = `${API_BASE_URL}${mediaUploadPaths.video.replace(/^\//, '')}`;

      const videoUploadResponse = await RNFetchBlob.fetch(
        'POST',
        videoUploadUrl,
        {
          ...authHeaders,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'videos', // Match the key from Postman (videos for video upload)
            filename: videoItem.filename,
            type: videoItem.type,
            data: videoData,
          },
        ]
      ).uploadProgress((written, total) => {
        // Calculate progress percentage (max 50% for video upload if thumbnail exists)
        const maxProgress = thumbnailItem ? 50 : 100;
        const progress = Math.min((written / total) * maxProgress, maxProgress - 1);
        const progressPercentage = Math.floor(progress);

        onProgress(id, progressPercentage);
      });

      if (videoUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Video upload failed (HTTP ${
            videoUploadResponse.respInfo?.status ?? 'error'
          }). Try again.`
        );
      }
      videoResponse = parseUploadResponse(videoUploadResponse.data, 'Video upload');

      if (videoResponse.status !== true) {
        throw new Error(videoResponse.message || 'Video upload failed');
      }
    }

    // Upload thumbnail if it exists (only for videos)
    let thumbnailResponse = null;
    if (thumbnailItem) {
      const rawThumbnailPath = thumbnailItem.data;
      
      // Validate the data is already wrapped or is a valid path
      let thumbnailData;
      if (typeof rawThumbnailPath === 'string' && rawThumbnailPath.startsWith('ReactNativeBlobUtil-file://')) {
        // Already wrapped by RNFetchBlob.wrap() - use as is
        thumbnailData = rawThumbnailPath;
      } else {
        // Clean and wrap the path
        const cleanPath = String(rawThumbnailPath).replace('file://', '');
        if (!cleanPath || cleanPath.trim() === '') {
          throw new Error('Invalid thumbnail file path');
        }
        thumbnailData = RNFetchBlob.wrap(cleanPath);
      }
      
      const thumbnailUploadUrl = `${API_BASE_URL}${mediaUploadPaths.image.replace(/^\//, '')}`;

      const thumbnailUploadResponse = await RNFetchBlob.fetch(
        'POST',
        thumbnailUploadUrl,
        {
          ...authHeaders,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'images', // Match the key from Postman
            filename: thumbnailItem.filename,
            type: thumbnailItem.type,
            data: thumbnailData,
          },
        ]
      ).uploadProgress((written, total) => {
        // Calculate progress percentage (50-99% for thumbnail upload)
        const progress = 50 + Math.min((written / total) * 49, 49);
        const progressPercentage = Math.floor(progress);

        onProgress(id, progressPercentage);
      });

      if (thumbnailUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Thumbnail upload failed (HTTP ${thumbnailUploadResponse.respInfo.status}). Try again.`
        );
      }
      thumbnailResponse = parseUploadResponse(thumbnailUploadResponse.data, 'Thumbnail upload');

      if (thumbnailResponse.status !== true) {
        throw new Error(thumbnailResponse.message || 'Thumbnail upload failed');
      }
    }

    // Upload photo if it exists (for photo posts)
    let photoResponse = null;
    if (isPhotoUpload) {
      const rawPhotoPath = photoItem.data;
      
      // Validate the data is already wrapped or is a valid path
      let photoData;
      if (typeof rawPhotoPath === 'string' && rawPhotoPath.startsWith('ReactNativeBlobUtil-file://')) {
        // Already wrapped by RNFetchBlob.wrap() - use as is
        photoData = rawPhotoPath;
      } else {
        // Clean and wrap the path
        const cleanPath = String(rawPhotoPath).replace('file://', '');
        
        if (!cleanPath || cleanPath.trim() === '') {
          throw new Error('Invalid photo file path');
        }
        photoData = RNFetchBlob.wrap(cleanPath);
      }
      
      const photoUploadUrl = `${API_BASE_URL}${mediaUploadPaths.image.replace(/^\//, '')}`;

      const photoUploadResponse = await RNFetchBlob.fetch(
        'POST',
        photoUploadUrl,
        {
          ...authHeaders,
          'Content-Type': 'multipart/form-data',
        },
        [
          {
            name: 'images', // Match the key from Postman (images for photo upload)
            filename: photoItem.filename,
            type: photoItem.type,
            data: photoData,
          },
        ]
      ).uploadProgress((written, total) => {
        const progress = Math.min((written / total) * 100, 99);
        const progressPercentage = Math.floor(progress);

        onProgress(id, progressPercentage);
      });

      if (photoUploadResponse.respInfo?.status >= 400) {
        throw new Error(
          `Photo upload failed (HTTP ${photoUploadResponse.respInfo.status}). Try again.`
        );
      }
      photoResponse = parseUploadResponse(photoUploadResponse.data, 'Photo upload');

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
          photo: photoResponse?.data || null,
        },
      },
    };

    // Update progress to 100%
    onProgress(id, 100);

    // Call success callback
    onSuccess(combinedResponse, id);

    return combinedResponse;
  } catch (error) {
    console.error('Upload error:', error);
    console.error('Upload error details:', {
      message: (error as Error).message,
      stack: (error as Error).stack,
      name: (error as Error).name,
    });

    // Format error response
    const errorResult = {
      statusCode: 500,
      message: (error as Error).message || 'Upload failed',
      id: id,
    };

    console.error('Error result:', errorResult);

    // Call success callback with error info
    onSuccess(errorResult, id);

    return errorResult;
  }
};
