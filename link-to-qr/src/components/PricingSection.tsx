import React from 'react';
import { ShieldCheck, Sparkles, CheckCircle2, Lock, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  onScrollToGenerator: () => void;
  onOpenPrivacyPolicy?: (tab?: 'privacy' | 'terms') => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onScrollToGenerator,
  onOpenPrivacyPolicy,
}) => {
  return (
    <section id="pricing" className="py-16 md:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/70">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Free Forever &amp; Safe</span>
          </span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            100% Free — With Real Privacy &amp; Safety
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Unlike &ldquo;free&rdquo; QR tools that expire your links, force subscriptions, or track every scan, Link to QR is genuinely free forever while keeping your data protected.
          </p>
        </div>

        {/* Two Balanced Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          
          {/* Card 1: 100% Free Plan */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-9 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold border border-indigo-100 dark:border-indigo-900/60">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Full QR Studio</span>
                </div>
                <div className="text-right">
                  <span className="font-heading font-extrabold text-3xl text-slate-900 dark:text-white">
                    $0
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">
                    / Forever
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
                  Everything Included Free
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  No hidden paywalls, trial timers, or credit card prompts. Generate personal or commercial QR codes anytime.
                </p>
              </div>

              <ul className="space-y-3 pt-2 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>All 12 QR formats: URL, WiFi, vCard, Photo, Video, PDF, Email, SMS, Phone &amp; Events</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Custom Photo QR Background (Photo Art), dot shapes, gradients &amp; logo overlay</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>4K PNG (up to 2048px) and infinitely scalable vector SVG exports</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Unlimited scans with zero expiry on static QR codes</span>
                </li>
              </ul>
            </div>

            <div className="pt-7 mt-7 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onScrollToGenerator}
                className="w-full py-3.5 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Start Creating Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Card 2: Built-In Safety & Privacy */}
          <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-3xl p-7 sm:p-9 border border-indigo-500/30 shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-5 relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Safety Guarantee</span>
                </div>
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Zero Data Selling
                </span>
              </div>

              <div>
                <h3 className="font-heading font-bold text-xl text-white">
                  Free Doesn&apos;t Mean Unsafe
                </h3>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Your trust matters more than paywalls. We combine browser-local QR rendering with strict cloud access controls.
                </p>
              </div>

              <ul className="space-y-3 pt-2 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Local-First Static QRs:</strong> WiFi passwords, contacts, and links are encoded directly in your browser without leaving your device.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Owner-Only Cloud Rules:</strong> Saved QRs, Photos, and Videos are protected by Firebase Auth &amp; Firestore rules so only you can edit or delete them.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Safe Media Uploads:</strong> Strict file-type checks, automatic size limits, and HTTPS encryption protect every shared Photo &amp; Video QR.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Clean Direct Scans:</strong> No forced ad-redirect pages between your user&apos;s camera and your actual destination.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-7 mt-7 border-t border-slate-800 relative z-10">
              <button
                type="button"
                onClick={() => onOpenPrivacyPolicy?.('privacy')}
                className="w-full py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Read Our Safety &amp; Privacy Policy</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
