import React, { useState, useRef, useEffect, useCallback } from 'react';
import ChatScreen from '../pages/ChatScreen';

// Force re-render on changes

const FloatingChatbot = ({ 
  initialPrompt = "", 
  onMessageSend, 
  theme = "light",
  toggleTheme 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showButton, setShowButton] = useState(true);
  const widgetRef = useRef(null);

  const toggleChatbot = () => {
    if (isAnimating) return; // Prevent multiple clicks during animation
    
    setIsAnimating(true);
    setIsOpen(!isOpen);
    
    // Reset animation flag after animation completes
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  const handleClose = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setIsOpen(false);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  }, [isAnimating]);

  // Handle escape key and close events
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape' && isOpen) {
        handleClose();
      }
    };

    const handleCloseEvent = () => {
      if (isOpen) {
        handleClose();
      }
    };

    // Add event listeners
    document.addEventListener('keydown', handleEscapeKey);
    window.addEventListener('closeChatbot', handleCloseEvent);

    return () => {
      // Clean up event listeners
      document.removeEventListener('keydown', handleEscapeKey);
      window.removeEventListener('closeChatbot', handleCloseEvent);
    };
  }, [isOpen, handleClose]); // Include handleClose in dependencies

  return (
    <>
      {/* Floating Chatbot Widget */}
      <div
        ref={widgetRef}
        className={`transition-all duration-300 ease-out floating-chatbot ${
          isOpen 
            ? 'w-[400px] h-[500px] max-w-[90vw] max-h-[80vh]' 
            : 'w-16 h-16'
        }`}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 9999,
          transform: isOpen 
            ? 'translateY(0) translateX(0)' 
            : 'translateY(0) translateX(0)',
          transformOrigin: 'bottom right'
        }}
      >
        {/* Chat Window */}
        {isOpen && (
          <div 
            className="w-full h-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg"
            style={{
              animation: isOpen ? 'slideInUp 0.3s ease-out' : 'slideOutDown 0.3s ease-in',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Chat Header */}
            <div 
              className="chat-header flex items-center justify-between p-3 text-white"
              style={{
                backgroundColor: '#3b82f6', // bg-blue-500
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem',
                flexShrink: 0,
                minHeight: '60px',
                zIndex: 10,
                position: 'relative'
              }}
            >
              <div className="flex items-center gap-2">
                <div 
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    width: '1.75rem',
                    height: '1.75rem',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.98.97 4.29L1 23l6.71-1.97C9.02 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V9h2v4zm4 4h-2v-2h2v2zm0-4h-2V9h2v4z"/>
                  </svg>
                </div>
                <div>
                  <h3 
                    className="font-semibold text-xs"
                    style={{
                      fontWeight: '600',
                      fontSize: '0.75rem',
                      color: 'white'
                    }}
                  >
                    ERP Support Assistant
                  </h3>
                  <p 
                    className="text-xs opacity-90"
                    style={{
                      fontSize: '0.75rem',
                      opacity: '0.9',
                      color: 'white'
                    }}
                  >
                    Online
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="rounded-full flex items-center justify-center transition-all duration-200"
                style={{
                  width: '1.75rem',
                  height: '1.75rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s',
                  border: 'none',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                }}
                title="Minimize chat"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 13H5v-2h14v2z"/>
                </svg>
              </button>
            </div>

            {/* Chat Content */}
            <div 
              className="flex flex-col"
              style={{
                flex: 1,
                minHeight: 0,
                overflow: 'hidden'
              }}
            >
              <ChatScreen
                key={`chat-${Date.now()}`}
                initialPrompt={initialPrompt}
                onMessageSend={onMessageSend}
                theme={theme}
                toggleTheme={toggleTheme}
                isEmbedded={true}
              />
            </div>
          </div>
        )}

        {/* Floating Button */}
        {!isOpen && showButton && (
          <button
            onClick={toggleChatbot}
            className={`px-4 py-3 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group font-medium text-white ${
              isAnimating ? 'scale-95' : 'scale-100 hover:scale-105'
            }`}
            title="Open chat"
            style={{
              animation: 'slideInUp 0.3s ease-out'
            }}
          >
            {/* Chat Icon */}
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              className="text-white transition-transform duration-300 group-hover:scale-110"
            >
              <path 
                d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.98.97 4.29L1 23l6.71-1.97C9.02 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V9h2v4zm4 4h-2v-2h2v2zm0-4h-2V9h2v4z" 
                fill="currentColor"
              />
            </svg>
            
            {/* Notification Badge (optional) */}
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">1</span>
            </div>
          </button>
        )}
      </div>

      {/* Backdrop (optional - for mobile) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={handleClose}
        />
      )}
    </>
  );
};

export default FloatingChatbot;
