import { Loader2 } from 'lucide-react';

const LoadingPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Loading MindMate...
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Please wait while we set everything up for you
        </p>
      </div>
    </div>
  );
};

export default LoadingPage;
















