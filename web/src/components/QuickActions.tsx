import { motion } from 'framer-motion';

interface QuickActionsProps {
  onActionPress: (actionText: string) => void;
}

const QuickActions = ({ onActionPress }: QuickActionsProps) => {
  const quickActions = [
    { id: 'anxious', text: 'I feel anxious', emoji: '😰' },
    { id: 'joke', text: 'Tell me a joke', emoji: '😄' },
    { id: 'motivation', text: 'Give me motivation', emoji: '💪' },
    { id: 'breathing', text: 'Help me breathe', emoji: '🫁' },
    { id: 'grateful', text: 'I\'m grateful for...', emoji: '🙏' },
    { id: 'sleep', text: 'I can\'t sleep', emoji: '😴' },
  ];

  const handleActionPress = (action: typeof quickActions[0]) => {
    const messages: Record<string, string> = {
      anxious: "I'm feeling really anxious right now. Can you help me calm down?",
      joke: "I need a good laugh. Can you tell me a joke?",
      motivation: "I'm feeling down and need some motivation to keep going.",
      breathing: "I'm feeling overwhelmed. Can you guide me through a breathing exercise?",
      grateful: "I want to practice gratitude. Can you help me think of things I'm grateful for?",
      sleep: "I'm having trouble sleeping. Can you help me relax?",
    };

    onActionPress(messages[action.id] || action.text);
  };

  return (
    <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {quickActions.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            onClick={() => handleActionPress(action)}
            className="flex-shrink-0 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors whitespace-nowrap"
          >
            <span className="mr-2">{action.emoji}</span>
            {action.text}
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
















