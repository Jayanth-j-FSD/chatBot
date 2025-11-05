import React, { useState, useEffect } from 'react';
import { historyManager } from '../utils/historyManager';

const HistoryModal = ({ isOpen, onClose, onSaveCurrentChat, theme }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadSessions();
    }
  }, [isOpen]);

  const loadSessions = () => {
    setLoading(true);
    try {
      const recentSessions = historyManager.getRecentSessions();
      setSessions(recentSessions);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteSession = (sessionId) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      const success = historyManager.deleteSession(sessionId);
      if (success) {
        loadSessions();
      }
    }
  };

  const handleSaveCurrentHistory = async () => {
    if (onSaveCurrentChat) {
      await onSaveCurrentChat();
      // Reload sessions after saving
      loadSessions();
    }
    onClose();
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear all chat history? This action cannot be undone.')) {
      const success = historyManager.clearAllHistory();
      if (success) {
        setSessions([]);
      }
    }
  };

  const formatSessionPreview = (session) => {
    const firstUserMessage = session.messages.find(msg => msg.isUser);
    const preview = firstUserMessage ? firstUserMessage.text : 'No messages';
    return preview.length > 50 ? preview.substring(0, 50) + '...' : preview;
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2"
      onClick={onClose}
    >
      <div 
        className={`bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-[90%] max-w-2xl h-[80%] max-h-[500px] flex flex-col history-modal overflow-hidden ${
          theme === 'light' ? 'bg-white' : 'bg-gray-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-1 border-b border-gray-200 dark:border-gray-700">
          <h2 className={`text-sm font-bold ${
            theme === 'light' ? 'text-gray-800' : 'text-white'
          }`}>
            Chat History
          </h2>
          <button
            onClick={onClose}
            className={`text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-base font-bold`}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Action Buttons */}
          <div className="p-0.5 border-b border-gray-200 dark:border-gray-700">
            <div className="flex gap-0.5 flex-wrap">
              <button
                onClick={handleSaveCurrentHistory}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                💾 Save Current Chat
              </button>
              <button
                onClick={loadSessions}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                🔄 Refresh
              </button>
              <button
                onClick={handleClearAllHistory}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-red-200 text-red-700 hover:bg-red-300'
                    : 'bg-red-700 text-red-300 hover:bg-red-600'
                }`}
              >
                🗑️ Clear All
              </button>
            </div>
          </div>

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto p-0.5 custom-scrollbar">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : sessions.length === 0 ? (
              <div className={`text-center py-2 ${
                theme === 'light' ? 'text-gray-500' : 'text-gray-400'
              }`}>
                <div className="text-xl mb-1">📝</div>
                <p className="text-xs">No chat history found.</p>
                <p className="text-xs mt-0.5">Start a conversation and save it to see it here!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {sessions.map((session, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-1 hover:shadow-md transition-shadow cursor-pointer ${
                      theme === 'light'
                        ? 'border-gray-200 bg-white hover:bg-gray-50'
                        : 'border-gray-700 bg-gray-800 hover:bg-gray-750'
                    }`}
                    onClick={() => setSelectedSession(selectedSession === session.sessionId ? null : session.sessionId)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-1 mb-0.5">
                          <span className={`text-xs font-medium ${
                            theme === 'light' ? 'text-gray-600' : 'text-gray-400'
                          }`}>
                            {session.date} at {session.time}
                          </span>
                          <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                            theme === 'light'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-blue-900 text-blue-300'
                          }`}>
                            {session.messageCount} messages
                          </span>
                        </div>
                        <p className={`text-xs ${
                          theme === 'light' ? 'text-gray-800' : 'text-white'
                        }`}>
                          {formatSessionPreview(session)}
                        </p>
                        <p className={`text-xs mt-0 ${
                          theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          ID: {session.sessionId}
                        </p>
                      </div>
                      <div className="flex gap-0.5 ml-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSession(session.sessionId);
                          }}
                          className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                            theme === 'light'
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'bg-red-900 text-red-300 hover:bg-red-800'
                          }`}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Expanded Session Details */}
                    {selectedSession === session.sessionId && (
                      <div className={`mt-1 pt-1 border-t ${
                        theme === 'light' ? 'border-gray-200' : 'border-gray-700'
                      }`}>
                        <div className="space-y-0.5 max-h-24 overflow-y-auto custom-scrollbar">
                          {session.messages.slice(0, 5).map((msg, index) => (
                            <div key={index} className={`text-xs p-0.5 rounded-md ${
                              msg.isUser
                                ? theme === 'light'
                                  ? 'bg-blue-50 text-blue-800'
                                  : 'bg-blue-900 text-blue-200'
                                : theme === 'light'
                                  ? 'bg-gray-50 text-gray-700'
                                  : 'bg-gray-700 text-gray-300'
                            }`}>
                              <span className="font-medium">
                                {msg.isUser ? 'You' : 'Assistant'}:
                              </span>{' '}
                              {msg.text.length > 100 ? msg.text.substring(0, 100) + '...' : msg.text}
                            </div>
                          ))}
                          {session.messages.length > 5 && (
                            <p className={`text-xs ${
                              theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                            }`}>
                              ... and {session.messages.length - 5} more messages
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

              {/* Footer */}
              <div className="p-0.5 border-t border-gray-200 dark:border-gray-700">
                <p className={`text-xs text-center ${
                  theme === 'light' ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  History is stored locally in your browser. Use "Save Current Chat" to download a backup.
                </p>
              </div>
      </div>
    </div>
  );
};

export default HistoryModal;
