import React, { useState, useEffect } from 'react';
import { 
  X, ShieldCheck, FileText, Lock, Eye, Database, Cookie, 
  UserCheck, CheckCircle2 
} from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  initialTab?: 'privacy' | 'terms';
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ 
  isOpen, 
  initialTab = 'privacy', 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-xl text-slate-900 dark:text-white">
                Legal, Safety &amp; Privacy Center
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last updated: December 2026 | Link to QR (linktoqr.in)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 my-4 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl">
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Privacy &amp; Safety Policy</span>
          </button>

          <button
            onClick={() => setActiveTab('terms')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'terms'
                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Terms of Service</span>
          </button>
        </div>

        {/* Scrollable Document Area */}
        <div className="flex-1 overflow-y-auto pr-2 py-2 space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed">
          
          {activeTab === 'privacy' ? (
            /* PRIVACY POLICY CONTENT */
            <div className="space-y-6">
              
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-2xl border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-950 dark:text-indigo-200">
                  <strong>Privacy &amp; Safety Promise:</strong> Link to QR is 100% free and never sells your personal data. Static QR codes (including URL, WiFi, vCard, Text, and Custom Photo QR Background designs) are generated locally inside your browser without server storage.
                </p>
              </div>

              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-indigo-500" />
                  1. Information We Process &amp; Store
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  We collect only the minimum information required for optional cloud features:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-400">
                  <li>
                    <strong>Local Static Generation (No Upload):</strong> When creating standard QR codes or Custom Photo QR Backgrounds without cloud saving, your links, WiFi credentials, vCard details, and background photos stay strictly in your browser memory.
                  </li>
                  <li>
                    <strong>Account Information:</strong> If you sign in with Google or Email, Firebase Authentication stores your name, email address, and profile avatar to manage your session.
                  </li>
                  <li>
                    <strong>Saved QR Collection:</strong> When logged in and clicking &ldquo;Save to Firebase Account,&rdquo; your QR metadata is saved privately under your user ID.
                  </li>
                  <li>
                    <strong>Hosted Photo &amp; Video QRs:</strong> If you upload a photo or short MP4/WebM clip to create a shareable Photo QR (<code>/?photo=</code>) or Video QR (<code>/?video=</code>), it is stored in Cloud Firestore so anyone scanning your QR code can view and download that shared item. Only your authenticated account can list or delete your uploads.
                  </li>
                </ul>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-500" />
                  2. How We Use Your Information
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Your data is used strictly to:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
                  <li>Authenticate your account session and manage your personal saved QR history.</li>
                  <li>Serve the specific Photo or Video viewer page when someone scans a Photo/Video QR you chose to host.</li>
                  <li>Maintain platform reliability, prevent abuse, and keep the tool free for all users.</li>
                </ul>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Cookie className="w-4 h-4 text-indigo-500" />
                  3. Cookies &amp; Browser Local Storage
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Link to QR uses browser <code>localStorage</code> and <code>sessionStorage</code> solely to save your light/dark theme preference, active session info, and your unsaved QR draft/recent history (<code>linktoqr_draft_cache</code>) so your work is preserved if you refresh. We do not sell behavioral profiles.
                </p>
              </div>

              {/* Section 4 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-indigo-500" />
                  4. Data Safety, Encryption &amp; Access Rules
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  All traffic is protected via HTTPS/TLS encryption. Our Cloud Firestore database enforces strict Security Rules: personal saved QRs are strictly owner-only (<code>request.auth.uid == userId</code>), and uploaded Photos/Videos pass strict MIME-type and document-size validation with owner-only edit, list, and delete permissions.
                </p>
              </div>

              {/* Section 5 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-indigo-500" />
                  5. Your Rights &amp; Data Deletion
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  You stay in full control. You can delete saved QR codes directly from your Account Dashboard anytime, or request full account and hosted-media erasure by emailing <strong>privacy@linktoqr.in</strong>.
                </p>
              </div>

            </div>
          ) : (
            /* TERMS OF SERVICE CONTENT */
            <div className="space-y-6">

              <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  By accessing or using Link to QR (linktoqr.in), you agree to these Terms of Service. If you do not agree, please discontinue using the platform.
                </p>
              </div>

              {/* Section 1 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  1. Free Commercial &amp; Personal Usage
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  Link to QR provides free QR code generation (including URL, WiFi, vCard, PDF, Photo, Video, and Photo-Art styling) and high-resolution SVG/PNG exports. You may use generated QR codes for personal, commercial, educational, or marketing projects without royalties.
                </p>
              </div>

              {/* Section 2 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  2. Safe Usage &amp; Prohibited Content
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  To keep Link to QR safe for everyone, you agree NOT to generate QR codes or upload Photos/Videos containing:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-400">
                  <li>Phishing pages, malware, credential-harvesting scams, or deceptive redirects.</li>
                  <li>Illegal, abusive, non-consensual, or infringing media you do not have rights to share.</li>
                  <li>Automated spam, abuse payloads, or attempts to bypass upload/storage safeguards.</li>
                </ul>
              </div>

              {/* Section 3 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  3. Disclaimer of Warranties
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  The service is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis. Always test scan your generated QR code on iOS and Android devices before large-scale physical printing—especially when using stylized dots, logos, or Custom Photo QR Backgrounds.
                </p>
              </div>

              {/* Section 4 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  4. Limitation of Liability
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  To the maximum extent permitted by applicable law, Link to QR shall not be liable for any indirect, incidental, or consequential damages resulting from the use or inability to use the service or user-submitted content.
                </p>
              </div>

              {/* Section 5 */}
              <div className="space-y-2">
                <h4 className="font-heading font-bold text-sm text-slate-900 dark:text-white">
                  5. Contact Information
                </h4>
                <p className="text-slate-600 dark:text-slate-400">
                  For safety reports, privacy requests, or legal inquiries, please contact <strong>legal@linktoqr.in</strong> or <strong>privacy@linktoqr.in</strong>.
                </p>
              </div>

            </div>
          )}

        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <p className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Free Forever • Built with Strict Security &amp; Privacy Standards</span>
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
