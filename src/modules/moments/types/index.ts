import { UploadItem } from 'react-native-use-file-upload';

export interface UploadItemI extends UploadItem {
  progressId: any;
  field: string;
  totalItems: number;
  itemIndex: number;
}
