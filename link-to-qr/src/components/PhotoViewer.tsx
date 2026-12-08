import React, { useEffect, useState } from 'react';
import { Download, ArrowLeft, Share2, Check, Loader2, ImageOff, VideoOff, QrCode } from 'lucide-react';
import {
  fetchSharedPhotoFromFirestore,
  fetchSharedVideoFromFirestore,
  FirestoreSharedPhoto,
  FirestoreSharedVideo,
} from '../lib/firebase';

interface PhotoViewerProps {
  mediaType: 'photo' | 'video';
  mediaId: string;
  onBackToGenerator: () => void;
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({
  mediaType,
  mediaId,
  onBackToGenerator,
}) => {
  const [photo, setPhoto] = useState<FirestoreSharedPhoto | null>(null);
  const [video, setVideo] = useState<FirestoreSharedVideo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const isVideo = mediaType === 'video';

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    setPhoto(null);
    setVideo(null);

    const loader = isVideo
      ? fetchSharedVideoFromFirestore(mediaId)
      : fetchSharedPhotoFromFirestore(mediaId);

    loader
      .then((data) => {
        if (!mounted) return;
        if (!data) {
          setError(
            isVideo
              ? 'Video not found or it may have been removed by the creator.'
              : 'Photo not found or it may have been removed by the creator.'
          );
        } else if (isVideo) {
          const vid = data as FirestoreSharedVideo;
          setVideo(vid);
          document.title = `${vid.title || 'Shared Video'} | Link to QR`;
        } else {
          const ph = data as FirestoreSharedPhoto;
          setPhoto(ph);
          document.title = `${ph.title || 'Shared Photo'} | Link to QR`;
        }
      })
      .catch(() => {
        if (!mounted) return;
        setError(
          `Unable to load this ${isVideo ? 'video' : 'photo'} right now. Please check your internet connection.`
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [mediaType, mediaId, isVideo]);

  const handleDownloadMedia = () => {
    if (isVideo && video) {
      const ext = video.mimeType === 'video/webm' ? 'webm' : 'mp4';
      const safeTitle =
        (video.title || 'video').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 40) || 'video';
      const link = document.createElement('a');
      link.href = video.videoData;
      link.download = `linktoqr-${safeTitle}.${ext}`;
      link.click();
      return;
    }

    if (!isVideo && photo) {
      const ext = photo.mimeType === 'image/png' ? 'png' : photo.mimeType === 'image/webp' ? 'webp' : 'jpg';
      const safeTitle =
        (photo.title || 'photo').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 40) || 'photo';
      const link = document.createElement('a');
      link.href = photo.imageData;
      link.download = `linktoqr-${safeTitle}.${ext}`;
      link.click();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeMedia = isVideo ? video : photo;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Minimal Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToGenerator}
            className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <img src="/brand-logo.jpg" alt="Link to QR" className="w-7 h-7 rounded-lg object-cover border border-indigo-500/40" />
            <span>
              Link to <span className="text-indigo-400">QR</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onBackToGenerator}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>{isVideo ? 'Create Video QR' : 'Create Photo QR'}</span>
          </button>
        </div>
      </header>

      {/* Main Viewer */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        {loading ? (
          <div className="text-center space-y-3 py-16">
            <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
            <p className="text-sm text-slate-400 font-medium">
              {isVideo ? 'Loading shared video...' : 'Loading shared photo...'}
            </p>
          </div>
        ) : error || !activeMedia ? (
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              {isVideo ? <VideoOff className="w-7 h-7" /> : <ImageOff className="w-7 h-7" />}
            </div>
            <h1 className="text-xl font-bold text-white">
              {isVideo ? 'Video Unavailable' : 'Photo Unavailable'}
            </h1>
            <p className="text-sm text-slate-400">
              {error || `This shared ${isVideo ? 'video' : 'photo'} could not be found.`}
            </p>
            <button
              type="button"
              onClick={onBackToGenerator}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Go to QR Generator</span>
            </button>
          </div>
        ) : (
          <div className="max-w-2xl w-full bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            {/* Media Stage */}
            <div className="bg-slate-950 flex items-center justify-center p-3 sm:p-5 max-h-[70vh]">
              {isVideo && video ? (
                <video
                  src={video.videoData}
                  controls
                  playsInline
                  autoPlay
                  className="max-w-full max-h-[65vh] w-auto h-auto rounded-2xl shadow-lg bg-black"
                />
              ) : photo ? (
                <img
                  src={photo.imageData}
                  alt={photo.title || 'Shared Photo'}
                  className="max-w-full max-h-[65vh] w-auto h-auto object-contain rounded-2xl shadow-lg"
                />
              ) : null}
            </div>

            {/* Info & Actions */}
            <div className="p-5 sm:p-6 border-t border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-white">
                    {activeMedia.title || (isVideo ? 'Shared Video' : 'Shared Photo')}
                  </h1>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {isVideo && video
                      ? `${video.mimeType === 'video/webm' ? 'WebM' : 'MP4'} Video • Shared on ${video.createdAt}`
                      : photo
                      ? `${photo.width} x ${photo.height} px • Shared on ${photo.createdAt}`
                      : ''}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold">
                  linktoqr.in
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadMedia}
                  className="py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isVideo ? 'Download Video' : 'Download Photo'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? 'Link Copied!' : 'Copy Share Link'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
