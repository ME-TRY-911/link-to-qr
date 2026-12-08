import React from 'react';
import { FormInput, Sliders, Share2, CheckCircle2 } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const STEPS = [
    {
      number: '01',
      title: 'Choose Format & Enter Content',
      description:
        'Pick from 12+ QR types including Website URL, WiFi, vCard, PDF, Photo, or Video. Upload a photo or short video clip so anyone scanning opens it directly, or paste any YouTube, Google Drive, or web link.',
      icon: <FormInput className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
      highlight: '12 QR types • Instant browser validation',
    },
    {
      number: '02',
      title: 'Customize Design or Photo Art',
      description:
        'Personalize dot patterns, corner eye shapes, gradients, and call-to-action frames. Add your brand logo or apply a separate Custom Photo QR Background in style options—automatically paired with crisp Link to QR branding.',
      icon: <Sliders className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      highlight: 'Live Canvas preview • High error correction',
    },
    {
      number: '03',
      title: 'Test, Download & Share Safely',
      description:
        'Verify scannability with our built-in QR Scanner, then download in up to 2048px PNG or infinite-scale vector SVG. Optionally save to your encrypted Firebase account with zero expiry or scan caps.',
      icon: <Share2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
      highlight: 'Zero expiry • Private & scan-ready exports',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/60">
            Simple 3-Step Process
          </span>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white">
            How It Works
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Create custom URL, WiFi, Photo, Video, and Photo-Art QR codes securely in under 30 seconds.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          {STEPS.map((step, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-100 dark:border-slate-800 relative group hover:border-indigo-200 dark:hover:border-indigo-900/60 transition-all duration-300 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-heading font-extrabold text-3xl text-indigo-600/30 dark:text-indigo-400/20 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {step.number}
                  </span>
                  <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/50">
                    {step.icon}
                  </div>
                </div>

                <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{step.highlight}</span>
              </div>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
};
