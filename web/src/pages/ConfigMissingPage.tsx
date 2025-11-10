import { AlertTriangle } from 'lucide-react';

export default function ConfigMissingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-yellow-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              MindMate - AI Mental Health Companion
            </h1>
            <p className="text-gray-600">Configuration Required</p>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">
            Environment Variables Not Configured
          </h2>
          <p className="text-yellow-700 mb-4">
            The application is deployed but missing required environment variables.
            Please configure them in Vercel to enable full functionality.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Required Configuration Steps:
            </h3>
            <ol className="list-decimal list-inside space-y-3 text-gray-700">
              <li className="pl-2">
                <strong>Go to Vercel Dashboard</strong>
                <p className="ml-6 mt-1 text-sm">
                  Navigate to your project → Settings → Environment Variables
                </p>
              </li>
              <li className="pl-2">
                <strong>Add Firebase Configuration</strong>
                <ul className="ml-6 mt-2 space-y-1 text-sm list-disc list-inside">
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_API_KEY</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_AUTH_DOMAIN</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_PROJECT_ID</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_STORAGE_BUCKET</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_MESSAGING_SENDER_ID</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_FIREBASE_APP_ID</code></li>
                </ul>
              </li>
              <li className="pl-2">
                <strong>Add OpenRouter API Key</strong>
                <ul className="ml-6 mt-2 space-y-1 text-sm list-disc list-inside">
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_OPENAI_API_KEY</code></li>
                </ul>
              </li>
              <li className="pl-2">
                <strong>Add EmailJS Configuration (Optional)</strong>
                <ul className="ml-6 mt-2 space-y-1 text-sm list-disc list-inside">
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_EMAILJS_SERVICE_ID</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_EMAILJS_TEMPLATE_ID</code></li>
                  <li><code className="bg-gray-100 px-2 py-1 rounded">VITE_EMAILJS_PUBLIC_KEY</code></li>
                </ul>
              </li>
              <li className="pl-2">
                <strong>Redeploy</strong>
                <p className="ml-6 mt-1 text-sm">
                  After adding variables, click "Redeploy" to apply changes
                </p>
              </li>
            </ol>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">
              Where to Get These Values:
            </h3>
            <ul className="space-y-2 text-blue-700 text-sm">
              <li>
                <strong>Firebase Config:</strong> Firebase Console → Project Settings → General
              </li>
              <li>
                <strong>OpenRouter API Key:</strong>{' '}
                <a
                  href="https://openrouter.ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  openrouter.ai
                </a>
                {' '}(free tier available)
              </li>
              <li>
                <strong>EmailJS (Optional):</strong>{' '}
                <a
                  href="https://www.emailjs.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-900"
                >
                  emailjs.com
                </a>
                {' '}(for crisis alert emails)
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> This page will automatically disappear once environment
              variables are configured and the app is redeployed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

