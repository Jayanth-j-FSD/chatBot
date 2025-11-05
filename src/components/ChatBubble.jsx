import React from 'react';

const ChatBubble = ({ 
  message, 
  isUser = false, 
  timestamp, 
  isLoading = false,
  className = "" 
}) => {
  const formatTime = (date) => {
    try {
      if (!date) return '';
      const dateObj = date instanceof Date ? date : new Date(date);
      if (isNaN(dateObj.getTime())) return '';

      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(dateObj);
    } catch (error) {
      console.error('Error formatting time:', error);
      return '';
    }
  };

  return (
    <div className={`message-enter ${className}`}>
      <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1`}>
        <div
          className={`
            max-w-[85%] lg:max-w-[75%] px-3 py-2 rounded-xl shadow-sm
            ${isUser 
              ? 'bg-primary-500 text-white rounded-br-md' 
              : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-bl-md'
            }
          `}
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <span className="text-sm text-gray-500">AI is typing...</span>
            </div>
          ) : (
            <>
              <div className="whitespace-pre-wrap break-words">
                {message}
              </div>
              {timestamp && (
                <div className={`text-xs mt-1 ${isUser ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'}`}>
                  {formatTime(timestamp)}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
