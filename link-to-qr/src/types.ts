export type QrType = 
  | 'url' 
  | 'text' 
  | 'wifi' 
  | 'email' 
  | 'phone' 
  | 'sms' 
  | 'vcard' 
  | 'event' 
  | 'appstore' 
  | 'pdf'
  | 'photo'
  | 'video';

export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export type QrDotStyle = 'square' | 'dots' | 'rounded' | 'classy';
export type QrEyeStyle = 'square' | 'rounded' | 'circle' | 'leaf';
export type QrFrameStyle = 'none' | 'banner' | 'badge' | 'card';

export interface WifiData {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}

export interface VCardData {
  firstName: string;
  lastName: string;
  organization: string;
  title: string;
  mobile: string;
  email: string;
  website: string;
  address: string;
}

export interface EmailData {
  address: string;
  subject: string;
  body: string;
}

export interface SmsData {
  phone: string;
  message: string;
}

export interface EventData {
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface AppStoreData {
  iosUrl: string;
  androidUrl: string;
}

export interface PhotoData {
  imageUrl: string;
  title: string;
  previewDataUrl?: string;
  photoId?: string;
  fileName?: string;
}

export interface VideoData {
  videoUrl: string;
  title: string;
  previewDataUrl?: string;
  videoId?: string;
  fileName?: string;
}

export interface QrConfig {
  type: QrType;
  url: string;
  text: string;
  wifi: WifiData;
  vcard: VCardData;
  email: EmailData;
  phone: string;
  sms: SmsData;
  event: EventData;
  appstore: AppStoreData;
  pdfName: string;
  pdfUrl: string;
  photo: PhotoData;
  video: VideoData;
  // Customization
  dotStyle: QrDotStyle;
  eyeStyle: QrEyeStyle;
  frameStyle: QrFrameStyle;
  frameText: string;
  gradientFg: boolean;
  fgColorEnd: string;
  fgColor: string;
  bgColor: string;
  transparentBg: boolean;
  logo: string | null; // Data URL or preset key
  logoSizePercent?: number; // 10 to 35% (default 22%)
  logoShape?: 'circle' | 'rounded' | 'square' | 'none';
  bgPhoto?: string | null; // Custom photo rendered behind/inside QR matrix
  bgPhotoOpacity?: number; // 0.25 to 1.0 (default 0.9)
  bgPhotoMode?: 'art' | 'overlay'; // 'art' = scannable halftone dots over full photo; 'overlay' = blended backdrop
  errorCorrectionLevel: ErrorCorrectionLevel;
  size: number; // 256, 512, 1024, 2048
  isDynamic: boolean;
  includeBranding?: boolean; // When true (default), adds Link to QR website name and logo badge on downloaded QR
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'Free' | 'Pro' | 'Enterprise';
  createdAt: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  badge?: string;
}

export interface StatItem {
  label: string;
  value: string;
  subtext: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export interface RelatedToolItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  typeLink?: QrType;
}
