import { useState } from 'react';
import { 
  MessageSquare, 
  Plus, 
  Trash2, 
  X, 
  Menu,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns';

interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
}

interface ChatSidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
}

export default function ChatSidebar({
  chats,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat
}: ChatSidebarProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [hoveredChatId, setHoveredChatId] = useState<string | null>(null);

  // Group chats by time period
  const groupChatsByDate = () => {
    const groups: { [key: string]: Chat[] } = {
      Today: [],
      Yesterday: [],
      'This Week': [],
      'This Month': [],
      Older: []
    };

    chats.forEach((chat) => {
      const date = new Date(chat.timestamp);
      if (isToday(date)) {
        groups.Today.push(chat);
      } else if (isYesterday(date)) {
        groups.Yesterday.push(chat);
      } else if (isThisWeek(date)) {
        groups['This Week'].push(chat);
      } else if (isThisMonth(date)) {
        groups['This Month'].push(chat);
      } else {
        groups.Older.push(chat);
      }
    });

    // Remove empty groups
    return Object.entries(groups).filter(([ , chats]) => chats.length > 0);
  };

  const groupedChats = groupChatsByDate();

  const formatTimestamp = (date: Date) => {
    if (isToday(date)) {
      return format(date, 'h:mm a');
    } else if (isYesterday(date)) {
      return 'Yesterday';
    } else {
      return format(date, 'MMM d');
    }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop for mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            />

            {/* Sidebar Content */}
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed lg:relative left-0 top-0 h-full w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 z-40 flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <button
                  onClick={onNewChat}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
                >
                  <Plus size={20} />
                  <span className="font-semibold">New Chat</span>
                </button>
              </div>

              {/* Chat List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {groupedChats.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <MessageSquare size={48} className="mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No chat history yet</p>
                    <p className="text-xs mt-1">Start a new conversation!</p>
                  </div>
                ) : (
                  groupedChats.map(([period, periodChats]) => (
                    <div key={period}>
                      {/* Period Header */}
                      <div className="flex items-center gap-2 px-2 mb-2">
                        <Calendar size={14} className="text-gray-400" />
                        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          {period}
                        </h3>
                      </div>

                      {/* Chats in this period */}
                      <div className="space-y-1">
                        {periodChats.map((chat) => (
                          <motion.div
                            key={chat.id}
                            onHoverStart={() => setHoveredChatId(chat.id)}
                            onHoverEnd={() => setHoveredChatId(null)}
                            whileHover={{ scale: 1.02 }}
                            className="relative"
                          >
                            <button
                              onClick={() => {
                                onSelectChat(chat.id);
                                setIsOpen(false); // Close on mobile
                              }}
                              className={`w-full text-left p-3 rounded-lg transition-all group ${
                                currentChatId === chat.id
                                  ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                                  : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <MessageSquare 
                                      size={14} 
                                      className={
                                        currentChatId === chat.id
                                          ? 'text-blue-600 dark:text-blue-400'
                                          : 'text-gray-400'
                                      }
                                    />
                                    <h4 className={`font-medium text-sm truncate ${
                                      currentChatId === chat.id
                                        ? 'text-blue-900 dark:text-blue-100'
                                        : 'text-gray-900 dark:text-gray-100'
                                    }`}>
                                      {chat.title}
                                    </h4>
                                  </div>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {chat.lastMessage}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-gray-400">
                                      {formatTimestamp(chat.timestamp)}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                      • {chat.messageCount} messages
                                    </span>
                                  </div>
                                </div>

                                {currentChatId === chat.id && (
                                  <ChevronRight 
                                    size={16} 
                                    className="text-blue-600 dark:text-blue-400 flex-shrink-0"
                                  />
                                )}
                              </div>
                            </button>

                            {/* Delete Button */}
                            <AnimatePresence>
                              {hoveredChatId === chat.id && (
                                <motion.button
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.8 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm('Delete this chat? This action cannot be undone.')) {
                                      onDeleteChat(chat.id);
                                    }
                                  }}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
                                  title="Delete chat"
                                >
                                  <Trash2 size={14} />
                                </motion.button>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  {chats.length} total {chats.length === 1 ? 'conversation' : 'conversations'}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

