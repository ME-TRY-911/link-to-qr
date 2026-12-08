import React, { useState, useEffect } from 'react';
import { QrConfig, User as UserType } from '../../types';
import {
  compressCustomPhoto,
  CompressedImageResult,
  prepareCustomVideo,
  PreparedVideoResult,
} from '../../utils/imageCompression';
import {
  uploadSharedPhotoToFirestore,
  uploadSharedVideoToFirestore,
} from '../../lib/firebase';
import { 
  Link, Wifi, Phone, Upload, Sparkles, Check, Image as ImageIcon, Video, Loader2, LogIn, Trash2
} from 'lucide-react';

interface TypeFormsProps {
  config: QrConfig;
  onChange: (updated: Partial<QrConfig>) => void;
  currentUser?: UserType | null;
  onOpenAuth?: (mode: 'signin' | 'signup') => void;
  onShowToast?: (msg: string) => void;
}

export const TypeForms: React.FC<TypeFormsProps> = ({
  config,
  onChange,
  currentUser,
  onOpenAuth,
  onShowToast,
}) => {
  const { type } = config;
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{
    compressed: CompressedImageResult;
    fileName: string;
    title: string;
  } | null>(null);

  const [videoUploading, setVideoUploading] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [pendingVideoUpload, setPendingVideoUpload] = useState<{
    prepared: PreparedVideoResult;
    fileName: string;
    title: string;
  } | null>(null);

  const performFirestorePhotoUpload = async (
    uid: string,
    title: string,
    fileName: string,
    compressed: CompressedImageResult
  ) => {
    setPhotoUploading(true);
    setPhotoError(null);
    try {
      const saved = await uploadSharedPhotoToFirestore(uid, title || fileName || 'Custom Photo', compressed);
      const shareUrl = `${window.location.origin}/?photo=${saved.id}`;
      onChange({
        photo: {
          ...config.photo,
          title: saved.title,
          imageUrl: shareUrl,
          previewDataUrl: compressed.dataUrl,
          photoId: saved.id,
          fileName,
        },
      });
      setPendingUpload(null);
      if (onShowToast) {
        onShowToast('Photo QR ready! Scanning opens your photo.');
      }
    } catch (err: any) {
      console.error('Photo upload failed:', err);
      setPhotoError(err?.message || 'Failed to upload photo. Please try again.');
    } finally {
      setPhotoUploading(false);
    }
  };

  const performFirestoreVideoUpload = async (
    uid: string,
    title: string,
    fileName: string,
    prepared: PreparedVideoResult
  ) => {
    setVideoUploading(true);
    setVideoError(null);
    try {
      const saved = await uploadSharedVideoToFirestore(uid, title || fileName || 'Custom Video', prepared);
      const shareUrl = `${window.location.origin}/?video=${saved.id}`;
      onChange({
        video: {
          ...config.video,
          title: saved.title,
          videoUrl: shareUrl,
          previewDataUrl: prepared.dataUrl,
          videoId: saved.id,
          fileName,
        },
      });
      setPendingVideoUpload(null);
      if (onShowToast) {
        onShowToast('Video QR ready! Scanning opens & plays your video.');
      }
    } catch (err: any) {
      console.error('Video upload failed:', err);
      setVideoError(err?.message || 'Failed to upload video. Please try again.');
    } finally {
      setVideoUploading(false);
    }
  };

  // If user selected a photo before signing in, finish uploading automatically right after login
  useEffect(() => {
    if (currentUser?.id && pendingUpload && !photoUploading) {
      performFirestorePhotoUpload(
        currentUser.id,
        pendingUpload.title,
        pendingUpload.fileName,
        pendingUpload.compressed
      );
    }
  }, [currentUser?.id, pendingUpload]);

  // If user selected a video before signing in, finish uploading automatically right after login
  useEffect(() => {
    if (currentUser?.id && pendingVideoUpload && !videoUploading) {
      performFirestoreVideoUpload(
        currentUser.id,
        pendingVideoUpload.title,
        pendingVideoUpload.fileName,
        pendingVideoUpload.prepared
      );
    }
  }, [currentUser?.id, pendingVideoUpload]);

  const handlePhotoFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (JPG, PNG, WebP, or GIF).');
      return;
    }

    setPhotoError(null);
    setPhotoUploading(true);

    try {
      const compressed = await compressCustomPhoto(file, { maxDimension: 1280, maxBytes: 620_000 });
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const photoTitle = config.photo?.title?.trim() || cleanName || 'Custom Photo';

      if (currentUser?.id) {
        await performFirestorePhotoUpload(currentUser.id, photoTitle, file.name, compressed);
      } else {
        setPendingUpload({ compressed, fileName: file.name, title: photoTitle });
        onChange({
          photo: {
            ...config.photo,
            title: photoTitle,
            previewDataUrl: compressed.dataUrl,
            fileName: file.name,
            photoId: undefined,
          },
        });
        setPhotoUploading(false);
      }
    } catch (err: any) {
      setPhotoUploading(false);
      setPhotoError(err?.message || 'Could not process selected photo.');
    }
  };

  const handleVideoFileSelect = async (file: File) => {
    setVideoError(null);
    setVideoUploading(true);

    try {
      const prepared = await prepareCustomVideo(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '');
      const videoTitle = config.video?.title?.trim() || cleanName || 'Custom Video';

      if (currentUser?.id) {
        await performFirestoreVideoUpload(currentUser.id, videoTitle, file.name, prepared);
      } else {
        setPendingVideoUpload({ prepared, fileName: file.name, title: videoTitle });
        onChange({
          video: {
            ...config.video,
            title: videoTitle,
            previewDataUrl: prepared.dataUrl,
            fileName: file.name,
            videoId: undefined,
          },
        });
        setVideoUploading(false);
      }
    } catch (err: any) {
      setVideoUploading(false);
      setVideoError(err?.message || 'Could not process selected video.');
    }
  };

  switch (type) {
    case 'url': {
      const getFaviconUrl = () => {
        try {
          const raw = config.url.trim();
          if (!raw) return null;
          const formatted = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
          const urlObj = new URL(formatted);
          return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=128`;
        } catch {
          return null;
        }
      };
      const faviconUrl = getFaviconUrl();

      return (
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Target Website or URL
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Link className="w-4 h-4" />
            </div>
            <input
              type="url"
              value={config.url}
              onChange={(e) => onChange({ url: e.target.value })}
              placeholder="https://yourwebsite.com or link..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between text-xs gap-2 pt-1">
            <span className="text-slate-500">Supports HTTP, HTTPS, deep links & social profiles</span>
            {faviconUrl && (
              <button
                type="button"
                onClick={() => onChange({ logo: faviconUrl, errorCorrectionLevel: 'H' })}
                className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/80 text-indigo-700 dark:text-indigo-300 rounded-lg font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-indigo-200/80 dark:border-indigo-800"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Auto-Add Site Logo to QR</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    case 'text':
      return (
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Plain Text Message or Notes
          </label>
          <div className="relative">
            <textarea
              rows={4}
              value={config.text}
              onChange={(e) => onChange({ text: e.target.value })}
              placeholder="Enter your message, passcodes, instructions, or notes..."
              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </div>
          <div className="text-xs text-slate-500 text-right">
            {config.text.length} characters
          </div>
        </div>
      );

    case 'wifi':
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Network Name (SSID)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Wifi className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={config.wifi.ssid}
                onChange={(e) => onChange({ wifi: { ...config.wifi, ssid: e.target.value } })}
                placeholder="e.g. Guest_WiFi_5G"
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="text"
                value={config.wifi.password}
                onChange={(e) => onChange({ wifi: { ...config.wifi, password: e.target.value } })}
                placeholder="WiFi Password"
                className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Encryption Type
              </label>
              <select
                value={config.wifi.encryption}
                onChange={(e) => onChange({ wifi: { ...config.wifi, encryption: e.target.value as any } })}
                className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value="WPA">WPA/WPA2/WPA3 (Recommended)</option>
                <option value="WEP">WEP (Legacy)</option>
                <option value="nopass">None (Open Network)</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-slate-700 dark:text-slate-300 pt-1 min-h-[40px]">
            <input
              type="checkbox"
              checked={config.wifi.hidden}
              onChange={(e) => onChange({ wifi: { ...config.wifi, hidden: e.target.checked } })}
              className="w-4 h-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Hidden SSID Network</span>
          </label>
        </div>
      );

    case 'email':
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Recipient Email Address
            </label>
            <input
              type="email"
              value={config.email.address}
              onChange={(e) => onChange({ email: { ...config.email, address: e.target.value } })}
              placeholder="support@company.com"
              className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Pre-filled Subject
            </label>
            <input
              type="text"
              value={config.email.subject}
              onChange={(e) => onChange({ email: { ...config.email, subject: e.target.value } })}
              placeholder="Inquiry about Product Services"
              className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Email Body Message
            </label>
            <textarea
              rows={2}
              value={config.email.body}
              onChange={(e) => onChange({ email: { ...config.email, body: e.target.value } })}
              placeholder="Hi team, I would like to learn more..."
              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
        </div>
      );

    case 'phone':
      return (
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            Phone Number (with Country Code)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="tel"
              value={config.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
              placeholder="+1 (555) 019-2834"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <p className="text-xs text-slate-500">Scanning dials this phone number directly on smartphone devices.</p>
        </div>
      );

    case 'sms':
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Recipient Phone Number
            </label>
            <input
              type="tel"
              value={config.sms.phone}
              onChange={(e) => onChange({ sms: { ...config.sms, phone: e.target.value } })}
              placeholder="+1 (555) 019-2834"
              className="w-full px-3.5 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Pre-filled Text Message
            </label>
            <textarea
              rows={2}
              value={config.sms.message}
              onChange={(e) => onChange({ sms: { ...config.sms, message: e.target.value } })}
              placeholder="Hi! Please RSVP me for the launch party."
              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
        </div>
      );

    case 'vcard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                First Name
              </label>
              <input
                type="text"
                value={config.vcard.firstName}
                onChange={(e) => onChange({ vcard: { ...config.vcard, firstName: e.target.value } })}
                placeholder="Sarah"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Last Name
              </label>
              <input
                type="text"
                value={config.vcard.lastName}
                onChange={(e) => onChange({ vcard: { ...config.vcard, lastName: e.target.value } })}
                placeholder="Connor"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Organization / Company
              </label>
              <input
                type="text"
                value={config.vcard.organization}
                onChange={(e) => onChange({ vcard: { ...config.vcard, organization: e.target.value } })}
                placeholder="Acme Corp"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={config.vcard.title}
                onChange={(e) => onChange({ vcard: { ...config.vcard, title: e.target.value } })}
                placeholder="Head of Product"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={config.vcard.mobile}
                onChange={(e) => onChange({ vcard: { ...config.vcard, mobile: e.target.value } })}
                placeholder="+1 555-019-2834"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Email
              </label>
              <input
                type="email"
                value={config.vcard.email}
                onChange={(e) => onChange({ vcard: { ...config.vcard, email: e.target.value } })}
                placeholder="sarah@acme.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Website URL
              </label>
              <input
                type="url"
                value={config.vcard.website || ''}
                onChange={(e) => onChange({ vcard: { ...config.vcard, website: e.target.value } })}
                placeholder="https://acme.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white font-mono text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Street Address / Location
              </label>
              <input
                type="text"
                value={config.vcard.address || ''}
                onChange={(e) => onChange({ vcard: { ...config.vcard, address: e.target.value } })}
                placeholder="San Francisco, CA"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>
        </div>
      );

    case 'event':
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Event Title
            </label>
            <input
              type="text"
              value={config.event.title}
              onChange={(e) => onChange({ event: { ...config.event, title: e.target.value } })}
              placeholder="Product Launch Keynote 2026"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Location / Venue
            </label>
            <input
              type="text"
              value={config.event.location}
              onChange={(e) => onChange({ event: { ...config.event, location: e.target.value } })}
              placeholder="San Francisco Convention Center / Online"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                Start Date/Time
              </label>
              <input
                type="datetime-local"
                value={config.event.startDate}
                onChange={(e) => onChange({ event: { ...config.event, startDate: e.target.value } })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
                End Date/Time
              </label>
              <input
                type="datetime-local"
                value={config.event.endDate}
                onChange={(e) => onChange({ event: { ...config.event, endDate: e.target.value } })}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>
          </div>
        </div>
      );

    case 'appstore':
      return (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Apple App Store Link
            </label>
            <input
              type="url"
              value={config.appstore.iosUrl}
              onChange={(e) => onChange({ appstore: { ...config.appstore, iosUrl: e.target.value } })}
              placeholder="https://apps.apple.com/app/id..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Google Play Store Link
            </label>
            <input
              type="url"
              value={config.appstore.androidUrl}
              onChange={(e) => onChange({ appstore: { ...config.appstore, androidUrl: e.target.value } })}
              placeholder="https://play.google.com/store/apps/details?id=..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
            />
          </div>
        </div>
      );

    case 'pdf':
      return (
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
            PDF Document Link or Upload
          </label>
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-900/50">
            <Upload className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Drag & Drop your PDF file here, or click to browse
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Max size 25MB • Hosted securely on Link to QR CDN
            </p>
          </div>
          <div className="relative">
            <input
              type="url"
              value={config.pdfUrl}
              onChange={(e) => onChange({ pdfUrl: e.target.value })}
              placeholder="Or enter existing PDF URL (e.g. https://domain.com/menu.pdf)"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
            />
          </div>
        </div>
      );

    case 'photo': {
      const previewSrc = config.photo?.previewDataUrl || (config.photo?.imageUrl && !config.photo.imageUrl.includes('?photo=') ? config.photo.imageUrl : '');

      return (
        <div className="space-y-3.5">
          <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/70 rounded-xl px-3 py-2 font-medium">
            Scanning this QR code opens &amp; displays your photo on any smartphone.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Photo Title or Caption (Optional)
            </label>
            <input
              type="text"
              maxLength={128}
              value={config.photo?.title || ''}
              onChange={(e) =>
                onChange({
                  photo: {
                    ...config.photo,
                    title: e.target.value,
                  },
                })
              }
              placeholder="e.g. Wedding Photo, Cafe Menu, My Selfie..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Upload Photo (Opens When Scanned)
            </label>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handlePhotoFileSelect(file);
              }}
              className="block border-2 border-dashed border-indigo-300 dark:border-indigo-800/80 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-indigo-50/40 dark:bg-indigo-950/20"
            >
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoFileSelect(file);
                  e.target.value = '';
                }}
              />
              {photoUploading ? (
                <div className="py-2 space-y-1.5">
                  <Loader2 className="w-7 h-7 text-indigo-600 animate-spin mx-auto" />
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    Optimizing &amp; preparing your Photo QR...
                  </p>
                </div>
              ) : (
                <>
                  <Upload className="w-7 h-7 text-indigo-600 dark:text-indigo-400 mx-auto mb-1.5" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Click to upload photo or drag &amp; drop
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Supports JPG, PNG, WebP • Auto-compressed for fast QR opening
                  </p>
                </>
              )}
            </label>
          </div>

          {photoError && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 font-medium">
              {photoError}
            </div>
          )}

          {previewSrc && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-3">
                <img
                  src={previewSrc}
                  alt={config.photo?.title || 'Selected Photo'}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {config.photo?.fileName || config.photo?.title || 'Custom Photo'}
                    </span>
                    {config.photo?.photoId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold shrink-0">
                        <Check className="w-3 h-3" />
                        Live QR Ready
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {config.photo?.photoId
                      ? 'Scanning this QR opens your photo on any smartphone.'
                      : pendingUpload && !currentUser?.id
                      ? 'Sign in to host a shareable QR link for this photo.'
                      : 'Photo selected for QR code.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingUpload(null);
                    onChange({
                      photo: {
                        imageUrl: '',
                        title: '',
                        previewDataUrl: undefined,
                        photoId: undefined,
                        fileName: undefined,
                      },
                    });
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Clear photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {pendingUpload && !currentUser?.id && (
                <button
                  type="button"
                  onClick={() => onOpenAuth && onOpenAuth('signin')}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In for Shareable Photo Link</span>
                </button>
              )}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Or Paste Photo URL / Google Drive Image Link
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <ImageIcon className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={config.photo?.imageUrl || ''}
                onChange={(e) =>
                  onChange({
                    photo: {
                      ...config.photo,
                      imageUrl: e.target.value,
                      photoId: undefined,
                    },
                  })
                }
                placeholder="https://example.com/photo.jpg or Google Drive share link"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
              />
            </div>
          </div>
        </div>
      );
    }

    case 'video': {
      const videoPreviewSrc = config.video?.previewDataUrl || '';

      return (
        <div className="space-y-3.5">
          <p className="text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/70 rounded-xl px-3 py-2 font-medium">
            Scanning this QR code opens &amp; plays your video directly on any smartphone.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1">
              Video Title or Caption (Optional)
            </label>
            <input
              type="text"
              maxLength={128}
              value={config.video?.title || ''}
              onChange={(e) =>
                onChange({
                  video: {
                    ...config.video,
                    title: e.target.value,
                  },
                })
              }
              placeholder="e.g. Product Demo, Wedding Invite, Greeting Video..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Upload Short Video Clip (MP4 / WebM up to 650 KB)
            </label>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleVideoFileSelect(file);
              }}
              className="block border-2 border-dashed border-indigo-300 dark:border-indigo-800/80 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-indigo-50/40 dark:bg-indigo-950/20"
            >
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleVideoFileSelect(file);
                  e.target.value = '';
                }}
              />
              {videoUploading ? (
                <div className="py-2 space-y-1.5">
                  <Loader2 className="w-7 h-7 text-indigo-600 animate-spin mx-auto" />
                  <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                    Preparing &amp; hosting your Video QR...
                  </p>
                </div>
              ) : (
                <>
                  <Video className="w-7 h-7 text-indigo-600 dark:text-indigo-400 mx-auto mb-1.5" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Click to upload MP4/WebM clip or drag &amp; drop
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Max 650 KB for direct clip hosting • For larger videos, paste a link below
                  </p>
                </>
              )}
            </label>
          </div>

          {videoError && (
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-600 dark:text-red-400 font-medium">
              {videoError}
            </div>
          )}

          {videoPreviewSrc && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center gap-3">
                <video
                  src={videoPreviewSrc}
                  controls
                  playsInline
                  className="w-16 h-16 rounded-xl object-cover bg-black border border-slate-200 dark:border-slate-700 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {config.video?.fileName || config.video?.title || 'Custom Video'}
                    </span>
                    {config.video?.videoId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold shrink-0">
                        <Check className="w-3 h-3" />
                        Live QR Ready
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {config.video?.videoId
                      ? 'Scanning this QR opens & plays your video.'
                      : pendingVideoUpload && !currentUser?.id
                      ? 'Sign in to host a shareable QR link for this video.'
                      : 'Video clip selected.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingVideoUpload(null);
                    onChange({
                      video: {
                        videoUrl: '',
                        title: '',
                        previewDataUrl: undefined,
                        videoId: undefined,
                        fileName: undefined,
                      },
                    });
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Clear video"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {pendingVideoUpload && !currentUser?.id && (
                <button
                  type="button"
                  onClick={() => onOpenAuth && onOpenAuth('signin')}
                  className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In for Shareable Video Link</span>
                </button>
              )}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Or Paste Video Link (YouTube, Google Drive, Instagram, MP4 URL)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Video className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={config.video?.videoUrl || ''}
                onChange={(e) =>
                  onChange({
                    video: {
                      ...config.video,
                      videoUrl: e.target.value,
                      videoId: undefined,
                    },
                  })
                }
                placeholder="https://youtube.com/watch?v=... or Google Drive video link"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base sm:text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50 font-mono"
              />
            </div>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
};

