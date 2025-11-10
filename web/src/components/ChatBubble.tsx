import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  timestamp: Date;
  onSpeak?: (text: string) => void;
  isSpeaking?: boolean;
  voiceEnabled?: boolean;
}

const ChatBubble = ({ 
  message, 
  isUser, 
  timestamp, 
  onSpeak, 
  isSpeaking = false,
  voiceEnabled = true 
}: ChatBubbleProps) => {
  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSpeak = () => {
    if (onSpeak && !isUser) {
      onSpeak(message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-xs lg:max-w-md ${isUser ? 'ml-12' : 'mr-12'}`}>
        <div
          className={`px-4 py-3 rounded-2xl ${
            isUser
              ? 'bg-primary text-white rounded-br-md'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
          
          <div className="flex items-center justify-between mt-2">
            <span
              className={`text-xs ${
                isUser
                  ? 'text-primary-100'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {formatTime(timestamp)}
            </span>
            
            {!isUser && voiceEnabled && onSpeak && (
              <button
                onClick={handleSpeak}
                className={`p-1 rounded-full transition-colors ${
                  isSpeaking
                    ? 'bg-primary text-white'
                    : 'hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400'
                }`}
                title={isSpeaking ? 'Stop speaking' : 'Speak message'}
              >
                {isSpeaking ? (
                  <VolumeX className="h-3 w-3" />
                ) : (
                  <Volume2 className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatBubble;
















