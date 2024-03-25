import {useEffect, useState} from 'react';
import {
  useCameraPermission,
  useMicrophonePermission,
} from 'react-native-vision-camera';

type PermissionGrantedType = {
  camera: boolean | undefined;
  microphone: boolean | undefined;
};

export const useHardwarePermission = () => {
  const [permissionLoading, setPermissionLoading] = useState(true);
  const [permissionsGranted, setPermissionsGranted] =
    useState<PermissionGrantedType>({
      camera: undefined,
      microphone: undefined,
    });
  const cameraPermissionStatus = useCameraPermission();
  const microphonePermissionStatus = useMicrophonePermission();

  const notGrantedPermissionText = () => {
    const permissions = [];

    if (!permissionsGranted.camera) {
      permissions.push('camera');
    }
    if (!permissionsGranted.microphone) {
      permissions.push('microphone');
    }

    return permissions.length > 0
      ? `You need to give ${permissions.join(
          ' and ',
        )} permission for recording.`
      : '';
  };

  const requestPermissions = async () => {
    let cameraGranted = permissionsGranted.camera;
    let microphoneGranted = permissionsGranted.microphone;

    if (!cameraPermissionStatus.hasPermission) {
      cameraGranted = await cameraPermissionStatus.requestPermission();
      // cameraGranted = result.granted;
    } else {
      cameraGranted = true;
    }

    if (!microphonePermissionStatus.hasPermission) {
      microphoneGranted = await microphonePermissionStatus.requestPermission();
      // microphoneGranted = result.granted;
    } else {
      microphoneGranted = true;
    }

    setPermissionsGranted({
      camera: cameraGranted,
      microphone: microphoneGranted,
    });

    setPermissionLoading(false);
  };

  useEffect(() => {
    requestPermissions();
  }, []);

  return {
    permissionLoading,
    permissionsGranted,
    notGrantedPermissionText,
  };
};
