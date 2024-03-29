import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import Icons from '../../../components/Icons';
import Input from '../../../components/Input';
import { SendIcon } from '../../../../assets/referralGift';
import Video, { ResizeMode } from 'react-native-video';
import mime from 'mime';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { useSelector } from 'react-redux';

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

export const SlideRecordScreen = ({ navigation, route }: any) => {
  const selectedUserId = useSelector((state: any) => state.ui.selectedUserData)._id;
  const cameraPermission = useCameraPermission();
  const microphonePermission = useMicrophonePermission();
  const MAX_RECORDING_TIME = 60;
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const cameraRef = useRef<Camera>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [remainingTime, setRemainingTime] = useState(MAX_RECORDING_TIME);
  const [recordedVideo, setRecordedVideo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const renderPermissionMessage = () => {
    if (!cameraPermission.hasPermission && microphonePermission.hasPermission) {
      return 'Camera permission is not granted. Please enable it in your device settings to use this feature.';
    } else if (!cameraPermission.hasPermission && !microphonePermission.hasPermission) {
      return 'Camera and microphone permissions denied. Please enable them in your device settings to use this feature.';
    } else if (cameraPermission.hasPermission && !microphonePermission.hasPermission) {
      return 'Microphone permission is not granted. Please enable it in your device settings to use this feature.';
    }
    return 'Loading...';
  };

  const getPermissions = async () => {
    if (!cameraPermission.hasPermission) {
      await cameraPermission.requestPermission();
    }
    if (!microphonePermission.hasPermission) {
      await microphonePermission.requestPermission();
    }
  };

  useEffect(() => {
    getPermissions();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRemainingTime(prevTime => {
          if (prevTime <= 1) {
            clearInterval(interval);
            stopRecording();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      setRemainingTime(MAX_RECORDING_TIME);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    if (cameraRef.current && !isRecording) {
      const options = {
        onRecordingFinished: video => {
          console.log(`Video saved at: ${video.path}`);
          setRecordedVideo(video.path);
        },
        onRecordingError: error => console.error(`Recording Error: ${error.message}`),
      };
      await cameraRef.current.startRecording(options);
      setIsRecording(true);
    }
  };

  const stopRecording = async () => {
    if (cameraRef.current && isRecording) {
      await cameraRef.current.stopRecording();
      setIsRecording(false);
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const uploadVideo = async () => {
    if (!recordedVideo) {
      Alert.alert('Error', 'No video to upload.');
      return;
    }

    setIsLoading(true);
    let formData = new FormData();
    const newVideoUri = 'file://' + recordedVideo;

    const videoObject = {
      name: newVideoUri.split('/').pop(),
      type: mime.getType(newVideoUri),
      uri: newVideoUri,
    };
    formData.append('media', videoObject);
    formData.append('visibility', 'Private');
    formData.append('receiver', selectedUserId);

    try {
      const response = await fetch(`${Api.baseUrl}post/upload`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const jsonResponse = await response.json();
      if (response.ok) {
        Toast.show({
          type: 'success',
          text1: 'Your post will be shared.',
          visibilityTime: 5000,
        });
      } else {
        Alert.alert('Upload Error', jsonResponse.message || 'An error occurred during upload.');
      }
      if (response?.status === 400) {
        Alert.alert('Error', 'Unable to upload, your post contains inappropriate content.');
        return;
      }
      if (response?.status !== 200) {
        Alert.alert('Error', 'Something went wrong.');
        return;
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An error occurred during upload.');
    } finally {
      setIsLoading(false);
      navigation.goBack();
    }
  };

  return (
    <View className="flex-1 bg-black">
      <View
        style={{ marginTop: 20, flex: 1 }}
        className="overflow-hidden rounded-[30px]  mt-4 border-white border">
        {isFocused &&
        device &&
        !recordedVideo &&
        cameraPermission.hasPermission &&
        microphonePermission.hasPermission ? (
          <Camera
            style={StyleSheet.absoluteFill}
            ref={cameraRef}
            device={device}
            video={true}
            audio={true}
            isActive={true}
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: 'white', textAlign: 'center' }}>{renderPermissionMessage()}</Text>
          </View>
        )}
        {recordedVideo && (
          <Video
            source={{ uri: recordedVideo }}
            style={StyleSheet.absoluteFill}
            resizeMode={ResizeMode.COVER}
            repeat={true}
            paused={false}
          />
        )}
        {(cameraPermission.hasPermission || microphonePermission.hasPermission) && (
          <TouchableOpacity
            className={`mx-4 my-5 ${recordedVideo && 'absolute'}`}
            onPress={() => navigation.goBack()}>
            <Icons.CrossIcon color="white" />
          </TouchableOpacity>
        )}
        {!recordedVideo && (
          <View className="self-center absolute bottom-10">
            <Text className="text-white text-xl">{formatTime(remainingTime)}</Text>
          </View>
        )}
      </View>
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginVertical: 16,
          marginHorizontal: 16,
        }}>
        {!recordedVideo && (
          <TouchableOpacity
            disabled={!cameraPermission.hasPermission || !microphonePermission.hasPermission}
            className="w-20 h-20 bg-transparent border border-white rounded-full flex items-center justify-center"
            onPress={handleRecordPress}>
            <View className={`w-8 h-8 bg-red-500 ${!isRecording ? 'rounded-full' : 'w-6 h-6'}`} />
          </TouchableOpacity>
        )}
        {recordedVideo && !isLoading && (
          <TouchableOpacity
            className="bg-[#01e1f7] w-[70%] flex-row justify-center items-center py-2.5 rounded-3xl mb-2.5 mt-5"
            onPress={uploadVideo}>
            <Text className="text-xl font-bold mx-2">Send</Text>
            <SendIcon />
          </TouchableOpacity>
        )}
        {isLoading && (
          <View className="items-center justify-center h-20">
            <ActivityIndicator animating={true} size={32} color={'white'} />
          </View>
        )}
      </View>
    </View>
  );
};
