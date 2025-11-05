import React, { useState, useRef, useEffect } from 'react';
import InputField from '../components/InputField';
import Button from '../components/Button';
import ChatBubble from '../components/ChatBubble';
import HistoryModal from '../components/HistoryModal';
import SendIcon from '../components/SendIcon';
import { historyManager } from '../utils/historyManager';

const ChatScreen = ({ 
  initialPrompt = "", 
  onMessageSend, 
  theme = "light",
  toggleTheme,
  isEmbedded = false
}) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState(initialPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [demoMode, setDemoMode] = useState(true);
  const [useProxy, setUseProxy] = useState(true);
  const [selectedProxy, setSelectedProxy] = useState('allorigins');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const animationRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL || 'https://j5fbqlw4-5000.inc1.devtunnels.ms';
  const USE_CORS_PROXY = import.meta.env.VITE_USE_CORS_PROXY === 'true';

  // Predefined questions for typing animation
  const questions = [
    "What are the leave policies in our company?",
    "How can I apply for reimbursement?",
    "What is the employee referral process?",
    "How do I update my bank details in ERP?",
    "How to request laptop accessories?",
    "Who approves timesheets?",
    "How do I check my payslip?",
    "How can I raise a leave request?",
    "What is the process for performance appraisal?",
    "How do I access company benefits?",
    "What are the working hours and policies?",
    "How can I get IT support?",
    "What is the process for expense claims?",
    "How do I update my personal information?",
    "What are the company's remote work policies?"
  ];
  
  // API URL configuration
  const getApiUrl = () => {
    if (useProxy) {
      // Use local Vite proxy (recommended)
      return '/api';
    } else if (USE_CORS_PROXY) {
      // Use external CORS proxies (fallback)
      const proxyOptions = {
        allorigins: `https://api.allorigins.win/raw?url=${encodeURIComponent(API_URL)}`,
        corsanywhere: `https://cors-anywhere.herokuapp.com/${API_URL}`,
        thingproxy: `https://thingproxy.freeboard.io/fetch/${API_URL}`,
        corsproxy: `https://corsproxy.io/?${encodeURIComponent(API_URL)}`
      };
      return proxyOptions[selectedProxy] || proxyOptions.allorigins;
    }
    return API_URL;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Typing animation functions
  const typeText = async (text, speed = 120) => {
    setIsTyping(true);
    setDisplayedText('');
    
    // Add a small delay before starting to type
    await new Promise(resolve => setTimeout(resolve, 200));
    
    for (let i = 0; i <= text.length; i++) {
      // Check if animation was cancelled
      if (animationRef.current === null) {
        return;
      }
      setDisplayedText(text.slice(0, i));
      // Vary the speed slightly for more natural typing
      const delay = speed + (Math.random() * 20 - 10);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    setIsTyping(false);
  };

  const getRandomQuestion = () => {
    const randomIndex = Math.floor(Math.random() * questions.length);
    return questions[randomIndex];
  };

  const startTypingAnimation = async () => {
    // Cancel any existing animation
    if (animationRef.current) {
      animationRef.current = null;
      return;
    }
    
    // Set animation reference
    animationRef.current = true;
    
    const question = getRandomQuestion();
    setCurrentQuestion(question);
    
    // Fade out current text with longer delay
    setDisplayedText('');
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Check if animation was cancelled during fade out
    if (animationRef.current === null) {
      return;
    }
    
    // Type new question with slower speed
    await typeText(question, 120);
    
    // Check if animation was cancelled during typing
    if (animationRef.current === null) {
      return;
    }
    
    // Wait longer before next question
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    // Check if animation was cancelled during wait
    if (animationRef.current === null) {
      return;
    }
    
    // Repeat only if animation is still active
    if (animationRef.current) {
      startTypingAnimation();
    }
  };

  const stopTypingAnimation = () => {
    animationRef.current = null;
    setIsTyping(false);
    setDisplayedText('');
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (initialPrompt) {
      setInputValue(initialPrompt);
    }
  }, [initialPrompt]);

  // Reset textarea height when input value is cleared
  useEffect(() => {
    if (inputValue === '') {
      resetTextareaHeight();
    }
  }, [inputValue]);

  // Start typing animation when component mounts and no messages
  useEffect(() => {
    let animationTimeout;
    
    if (messages.length === 0) {
      // Stop any existing animation first
      stopTypingAnimation();
      
      animationTimeout = setTimeout(() => {
        startTypingAnimation();
      }, 1000); // Start after 1 second delay
    } else {
      // Stop animation when messages are present
      stopTypingAnimation();
    }
    
    return () => {
      if (animationTimeout) {
        clearTimeout(animationTimeout);
      }
      // Clean up animation on unmount
      stopTypingAnimation();
    };
  }, [messages.length]);

  // Cleanup animation on component unmount
  useEffect(() => {
    return () => {
      stopTypingAnimation();
    };
  }, []);

  const validateInput = (text) => {
    if (!text || typeof text !== 'string') {
      return false;
    }
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return false;
    }
    if (trimmed.length > 5000) {
      setError('Message is too long. Please keep it under 5000 characters.');
      return false;
    }
    return true;
  };

  const sanitizeInput = (text) => {
    if (!text || typeof text !== 'string') {
      return '';
    }
    // Basic sanitization - trim and limit length
    return text.trim().slice(0, 5000);
  };

  const resetTextareaHeight = () => {
    if (inputRef.current) {
      // Use setTimeout to ensure the DOM has updated
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.style.height = 'auto';
          inputRef.current.style.height = '44px'; // Reset to minimum height
        }
      }, 0);
    }
  };

  const sendMessage = async () => {
    const sanitizedText = sanitizeInput(inputValue);

    if (!validateInput(sanitizedText)) {
      if (!error) {
        setError('Please enter a valid message');
      }
      return;
    }

    setError(null);
    setIsLoading(true);

    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      text: sanitizedText,
      isUser: true,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    
    // Reset textarea height after clearing the input
    resetTextareaHeight();

    // Call custom handler if provided
    if (onMessageSend) {
      onMessageSend(userMessage);
    }

    // Demo mode - simulate AI response
    if (demoMode) {
      setTimeout(() => {
        const demoResponses = [
          "I'm a demo AI assistant! This is a simulated response. The actual API is not connected.",
          "Hello! I'm running in demo mode. To connect to the real API, make sure your backend server is running.",
          "This is a demo response. In a real scenario, this would be the AI's actual response to your query.",
          "Demo mode active! The backend API appears to be unavailable, so I'm providing this sample response."
        ];
        
        const randomResponse = demoResponses[Math.floor(Math.random() * demoResponses.length)];
        
        const aiMessage = {
          id: Date.now() + 1,
          text: randomResponse,
          isUser: false,
          timestamp: new Date()
        };
        
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
      }, 1000);
      return;
    }

    try {
      // Create abort controller for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(`${getApiUrl()}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: sanitizedText
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API Error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      
      // Add AI response to chat - handle different response formats
      const aiMessage = {
        id: Date.now() + 1,
        text: data.answer || data.response || data.message || data.text || JSON.stringify(data),
        isUser: false,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error('Error sending message:', err);

      // Check for timeout/abort error
      if (err.name === 'AbortError') {
        setError('Request timeout: The server took too long to respond. Please try again.');

        const errorMessage = {
          id: Date.now() + 1,
          text: '⏱️ Request Timeout: The server took too long to respond.\n\nPlease try again or use Demo Mode for testing.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      }
      // Check for CORS error
      else if (err.message.includes('Failed to fetch') || err.message.includes('CORS')) {
        setError('CORS Error: The backend server is not configured to allow requests from this origin. Please enable CORS on your backend server or use a CORS proxy.');
        
        // Add helpful error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          text: '🚫 CORS Error: The backend server is blocking requests from localhost:3000.\n\nSolutions:\n1. Enable CORS on your backend server\n2. Use a CORS proxy\n3. Use Demo Mode for testing\n\nClick "Demo Mode" to test the UI without the API.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } else if (err.message.includes('403')) {
        setError('Proxy Error: The CORS proxy service is blocking the request. Try switching to a different proxy or use Demo Mode.');
        
        // Add helpful error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          text: '🚫 Proxy Error: The CORS proxy service is blocking the request.\n\nSolutions:\n1. Try switching to a different proxy (use the dropdown)\n2. Use Demo Mode for testing\n3. Enable CORS on your backend server\n\nTry switching to "AllOrigins" proxy or use Demo Mode.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } else if (err.message.includes('404')) {
        setError('API endpoint not found. The backend server may be down or the endpoint has changed.');
        
        // Add helpful error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          text: '🚫 API Error: The backend server is not responding. Please check if the server is running and the endpoint is correct.\n\nFor testing purposes, you can use the demo mode by clicking the demo button.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      } else {
        setError(`Failed to send message: ${err.message}`);
        
        // Add error message to chat
        const errorMessage = {
          id: Date.now() + 1,
          text: 'Sorry, I encountered an error. Please try again.',
          isUser: false,
          timestamp: new Date(),
          isError: true
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
    setCurrentSessionId(null);
  };

  // History management functions
  const saveCurrentChat = async () => {
    
    if (messages.length === 0) {
      setError('No messages to save');
      return;
    }

    try {
      const sessionId = await historyManager.saveHistory(messages, currentSessionId);
      setCurrentSessionId(sessionId);
      setError(null);
      // Show success message briefly
      const originalError = error;
      setError('Chat saved successfully!');
      setTimeout(() => setError(originalError), 2000);
    } catch (err) {
      console.error('Error saving chat:', err);
      setError('Failed to save chat history');
    }
  };


  const handleHistoryModalClose = () => {
    setShowHistoryModal(false);
  };

  const getThemeClasses = () => {
    switch (theme) {
      case 'dark':
        return 'dark gradient-bg-dark';
      case 'gradient':
        return 'gradient-bg';
      default:
        return 'bg-gray-50 dark:bg-gray-900';
    }
  };

  return (
    <div className={`${isEmbedded ? 'h-full' : 'min-h-screen'} ${getThemeClasses()}`}>
      <div className={`${isEmbedded ? 'h-full flex flex-col min-h-0' : 'chat-container-chatgpt'}`}>
        {/* Header - Only show if not embedded */}
        {!isEmbedded && (
          <div className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4">
              <h1 className={`text-xl sm:text-2xl font-bold text-center sm:text-left ${
                theme === 'light' ? 'text-gray-800' : 'text-white'
              }`}>
                ERP Support Assistant
              </h1>
              <div className="flex flex-wrap gap-1 sm:gap-2 justify-center sm:justify-end">
                <Button
                  variant={demoMode ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setDemoMode(!demoMode)}
                >
                  {demoMode ? "Demo ON" : "Demo"}
                </Button>
                <Button
                  variant={useProxy ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setUseProxy(!useProxy)}
                  disabled={demoMode}
                >
                  {useProxy ? "Proxy ON" : "Proxy"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowHistoryModal(true)}
                >
                  📚 History
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={clearChat}
                  disabled={messages.length === 0}
                >
                  Clear
                </Button>
                <button
                  onClick={toggleTheme}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    theme === 'light' 
                      ? 'bg-gray-100 text-gray-800 border-gray-300 hover:bg-gray-200' 
                      : 'bg-white/20 backdrop-blur-sm text-white border-white/20 hover:bg-white/30'
                  }`}
                  title="Toggle Theme"
                >
                  {theme === 'light' && '🌞'}
                  {theme === 'dark' && '🌙'}
                  {theme === 'gradient' && '🎨'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Embedded Controls - Show compact controls when embedded */}
        {isEmbedded && (
          <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <div className="flex items-center gap-2">
              <Button
                variant={demoMode ? "primary" : "secondary"}
                size="sm"
                onClick={() => setDemoMode(!demoMode)}
              >
                {demoMode ? "Demo" : "Demo"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowHistoryModal(true)}
              >
                📚
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={clearChat}
                disabled={messages.length === 0}
              >
                Clear
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleTheme}
                className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
                  theme === 'light' 
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                    : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
                title="Toggle Theme"
              >
                {theme === 'light' && '🌞'}
                {theme === 'dark' && '🌙'}
                {theme === 'gradient' && '🎨'}
              </button>
              <button
                onClick={() => {
                  // This will be handled by the parent FloatingChatbot component
                  const event = new CustomEvent('closeChatbot');
                  window.dispatchEvent(event);
                }}
                className={`px-2 py-1 rounded text-xs font-medium transition-all duration-200 ${
                  theme === 'light' 
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                    : 'bg-gray-600 text-gray-200 hover:bg-gray-500'
                }`}
                title="Close Chat"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className={`${isEmbedded ? 'flex-1 overflow-y-auto min-h-0' : 'chat-messages'} custom-scrollbar`}>
          {messages.length === 0 ? (
            <div className={`flex items-center justify-center h-full ${isEmbedded ? 'px-2' : 'px-2 sm:px-4'}`}>
              <div className={`text-center w-full max-w-4xl ${theme === 'light' ? 'text-gray-700' : 'text-white/80'}`}>
                <div className={`${isEmbedded ? 'text-lg mb-1' : 'text-2xl sm:text-3xl mb-2 sm:mb-4'}`}>
                  <div className={`inline-flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-lg ${isEmbedded ? 'w-8 h-8' : 'w-12 h-12 sm:w-14 sm:h-14'}`}>
                    <svg 
                      width={isEmbedded ? "16" : "20"} 
                      height={isEmbedded ? "16" : "20"} 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      className="text-white"
                    >
                      <path 
                        d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.98.97 4.29L1 23l6.71-1.97C9.02 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm-1 15h-2v-2h2v2zm0-4h-2V9h2v4zm4 4h-2v-2h2v2zm0-4h-2V9h2v4z" 
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                </div>
                    <h2 className={`font-bold ${isEmbedded ? 'text-base mb-1' : 'text-xl sm:text-2xl mb-2 sm:mb-3'}`}>Welcome to ERP Support Assistant</h2>
                
                {/* Typing Animation Container */}
                <div className={`${isEmbedded ? 'mb-2 min-h-[30px]' : 'mb-3 sm:mb-4 min-h-[50px] sm:min-h-[60px]'} flex items-center justify-center`}>
                  <div 
                    className={`${isEmbedded ? 'text-sm' : 'text-sm sm:text-base md:text-lg'} font-medium leading-relaxed cursor-pointer hover:opacity-80 transition-opacity duration-200 text-center w-full max-w-3xl px-2 ${
                      theme === 'light' ? 'text-gray-800' : 'text-white'
                    }`}
                    onClick={() => {
                      if (displayedText && !isTyping) {
                        setInputValue(displayedText);
                        inputRef.current?.focus();
                      }
                    }}
                    title="Click to use this question"
                  >
                    <div className="inline-block">
                      <span className="whitespace-normal break-words">
                        {displayedText}
                        {isTyping && (
                          <span className={`inline-block w-0.5 h-5 sm:h-6 ml-1 align-middle ${
                            theme === 'light' ? 'bg-gray-800' : 'bg-white'
                          } animate-pulse`}></span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                
                    <p className={`opacity-70 px-2 ${isEmbedded ? 'text-xs mb-1' : 'text-xs sm:text-sm mb-2 sm:mb-3'}`}>Ask me anything about your ERP system - I'm here to help!</p>

                    <div className={`flex flex-wrap justify-center px-2 ${isEmbedded ? 'gap-1' : 'gap-1 sm:gap-2'}`}>
                  {demoMode && (
                    <p className={`text-xs px-3 py-1 rounded-full ${
                      theme === 'light' 
                        ? 'text-yellow-800 bg-yellow-200' 
                        : 'text-yellow-300 bg-yellow-900/20'
                    }`}>
                      🎭 Demo Mode Active
                    </p>
                  )}
                  {useProxy && !demoMode && (
                    <p className={`text-xs px-3 py-1 rounded-full ${
                      theme === 'light' 
                        ? 'text-blue-800 bg-blue-200' 
                        : 'text-blue-300 bg-blue-900/20'
                    }`}>
                      🔄 Local Proxy Active
                    </p>
                  )}
                  {!demoMode && !useProxy && (
                    <p className={`text-xs px-3 py-1 rounded-full ${
                      theme === 'light' 
                        ? 'text-gray-700 bg-gray-200' 
                        : 'text-gray-300 bg-gray-900/20'
                    }`}>
                      🌐 Direct API Connection
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message.text}
                isUser={message.isUser}
                timestamp={message.timestamp}
                className={message.isError ? 'opacity-75' : ''}
              />
            ))
          )}
          
          {isLoading && (
            <ChatBubble
              message=""
              isUser={false}
              isLoading={true}
            />
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-700 rounded-lg">
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Input Area - ChatGPT Style */}
        <div className={`${isEmbedded ? 'p-2 border-t border-gray-200 dark:border-gray-600' : 'chat-input-container-chatgpt'}`}>
          <div className={`${isEmbedded ? 'flex gap-2 p-1.5 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700' : 'flex gap-3'}`}>
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message here..."
              disabled={isLoading}
              className="input-field-chatgpt"
              rows={1}
              style={{
                height: 'auto',
                minHeight: '44px',
                maxHeight: '128px',
              }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                const newHeight = Math.min(e.target.scrollHeight, 128);
                e.target.style.height = newHeight + 'px';
              }}
            />
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={saveCurrentChat}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 transition-all duration-200"
                title="Save current chat to history"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm3-10H5V5h10v4z"/>
                </svg>
              </button>
            )}
            
            <button
              onClick={sendMessage}
              disabled={isLoading || !validateInput(inputValue)}
              className="send-button-telegram"
              title="Send message"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <SendIcon size={20} />
              )}
            </button>
            </div>
          </div>
        </div>
      </div>

      {/* History Modal */}
      <HistoryModal
        isOpen={showHistoryModal}
        onClose={handleHistoryModalClose}
        onSaveCurrentChat={saveCurrentChat}
        theme={theme}
      />
    </div>
  );
};

export default ChatScreen;

