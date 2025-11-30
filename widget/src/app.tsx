import { useState, useEffect, useRef } from 'preact/hooks';
import { toPng } from 'html-to-image';
import './app.css';

// TODO: Make this configurable via env or build
const API_URL = 'http://localhost:3000/api/feedback';

type ToastType = 'success' | 'error' | null;

export function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [feedbackType, setFeedbackType] = useState('feedback');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: ToastType; message: string } | null>(null);

  useEffect(() => {
    // Expose API to window
    window.Offsprint = {
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      identify: (userId: string, metadata: Record<string, any> = {}) => {
        window.FEEDBACK_CONFIG = {
          ...window.FEEDBACK_CONFIG,
          project_id: window.FEEDBACK_CONFIG?.project_id || '',
          external_user_id: userId,
          additional_info: metadata
        };
      }
    };
  }, []);

  // Read config from window or script tag
  const getReporterInfo = () => {
    const config = (window.FEEDBACK_CONFIG || {}) as any;
    let projectId = config.project_id;

    // Check if projectId is missing or explicitly "undefined" string
    if (!projectId || projectId === 'undefined') {
      // Try to find it in script tags
      const scripts = document.getElementsByTagName('script');
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src;
        if (src && src.includes('widget.js')) {
          try {
            const url = new URL(src);
            const id = url.searchParams.get('project_id');
            if (id) {
              projectId = id;
              break;
            }
          } catch (e) {
            // Ignore invalid URLs
          }
        }
      }
    }

    return {
      project_id: projectId,
      external_user_id: config.external_user_id,
      additional_info: config.additional_info
    };
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { project_id, external_user_id, additional_info } = getReporterInfo();

      const payload = {
        project_id,
        type: feedbackType,
        message,
        screenshot, // Base64 string
        url: window.location.href,
        user_agent: navigator.userAgent,
        external_user_id,
        additional_info
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to submit feedback');
      }

      showToast('success', 'Feedback submitted successfully!');
      setMessage('');
      setScreenshot(null);
      // Close after a short delay to let user see the success toast
      setTimeout(() => setIsOpen(false), 1500);
    } catch (err) {
      console.error('Submission failed:', err);
      showToast('error', 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScreenshot = async () => {
    setIsCapturing(true);
    const modifiedImages: HTMLImageElement[] = [];

    // 1. Pre-process images: Swap src to proxy
    try {
      const images = document.querySelectorAll('img');
      images.forEach((img) => {
        if (img.src.includes('googleusercontent.com') || img.src.includes('gravatar.com')) {
          // Save original src
          img.dataset.originalSrc = img.src;

          // Use proxy
          const proxyBase = API_URL.replace('/api/feedback', '/api/proxy-image');
          img.src = `${proxyBase}?url=${encodeURIComponent(img.src)}`;
          img.crossOrigin = 'anonymous';

          modifiedImages.push(img);
        }
      });

      // Allow a brief moment for DOM updates if needed, though usually not required for src change to trigger
      // html-to-image waits for images to load by default.

      const dataUrl = await toPng(document.body, {
        cacheBust: false,
        skipFonts: true,
        imagePlaceholder: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
        filter: (node) => {
          if (node instanceof HTMLElement && node.id === 'offsprint-feedback-widget') {
            return false;
          }
          return true;
        }
      });

      setScreenshot(dataUrl);
    } catch (error) {
      console.error('Screenshot failed:', error);
    } finally {
      // 3. Revert images
      modifiedImages.forEach((img) => {
        if (img.dataset.originalSrc) {
          img.src = img.dataset.originalSrc;
          img.removeAttribute('crossOrigin');
          delete img.dataset.originalSrc;
        }
      });
      setIsCapturing(false);
    }
  };

  const handleFileUpload = (e: Event) => {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const config = (window.FEEDBACK_CONFIG || {}) as any;
  const hideButton = config.hide_default_button;

  if (isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50 font-sans">
        <div className="bg-white rounded-lg shadow-xl w-80 overflow-hidden border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Toast Notification */}
          {toast && (
            <div
              className={`absolute top-2 left-2 right-2 p-3 rounded-md shadow-lg z-10 animate-in fade-in slide-in-from-top-2 duration-200 ${toast.type === 'success'
                ? 'bg-green-50 border border-green-200 text-green-800'
                : 'bg-red-50 border border-red-200 text-red-800'
                }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                )}
                <span className="text-sm font-medium">{toast.message}</span>
              </div>
            </div>
          )}

          <div className="bg-indigo-600 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <h3 className="text-white font-medium">Feedbacks</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white font-bold hover:text-white/80 bg-transparent border-none p-1"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <div className="flex gap-2">
                {['feedback', 'bug', 'idea'].map(type => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => setFeedbackType(type)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize border ${feedbackType === type
                      ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                required
                value={message}
                onInput={(e) => setMessage(e.currentTarget.value)}
                className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-h-[100px]"
                placeholder="Tell us what you think..."
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">Screenshot</label>
                {screenshot && (
                  <button
                    type="button"
                    onClick={() => setScreenshot(null)}
                    className="text-xs text-red-600 hover:text-red-700 font-medium border-none p-0 cursor-pointer"
                    style={{ background: 'none', backgroundColor: 'transparent' }}
                  >
                    Remove
                  </button>
                )}
              </div>

              {screenshot ? (
                <div className="relative group border rounded-md overflow-hidden bg-transparent flex justify-center">
                  <img src={screenshot} alt="Screenshot" className="w-auto object-contain" style={{ maxHeight: '200px' }} />
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleScreenshot}
                    disabled={isCapturing}
                    className="flex-1 py-2 border-2 border-dashed border-gray-300 bg-gray-50 rounded-md text-sm text-gray-900 font-medium hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                  >
                    {isCapturing ? 'Capturing...' : '📷 Capture'}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 border-2 border-dashed border-gray-300 bg-gray-50 rounded-md text-sm text-gray-900 font-medium hover:border-indigo-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                  >
                    📁 Upload
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileUpload}
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Sending...' : 'Submit Feedback'}
            </button>

            <div className="text-center pt-2 border-t border-gray-100">
              <a href="https://feedbacks.offsprint.xyz" target="_blank" rel="noopener noreferrer" className="text-[10px] text-gray-400 hover:text-indigo-600 transition-colors">
                Powered by feedbacks.offsprint.xyz
              </a>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (hideButton) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans">
      <button
        onClick={() => setIsOpen(true)}
        className="bg-indigo-600 text-white px-4 py-3 rounded-full shadow-lg hover:bg-indigo-700 transition-all hover:scale-105 flex items-center gap-2 font-medium"
      >
        <span>Feedback</span>
      </button>
    </div>
  );
}
