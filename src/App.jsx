import React, { useState } from 'react';
import FloatingChatbot from './components/FloatingChatbot';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/global.css';

function App() {
  const [theme, setTheme] = useState('light');

  const handleMessageSend = (message) => {
    // You can add custom logic here for message handling
  };

  const toggleTheme = () => {
    setTheme(prev => {
      switch (prev) {
        case 'light':
          return 'dark';
        case 'dark':
          return 'gradient';
        case 'gradient':
          return 'light';
        default:
          return 'gradient';
      }
    });
  };

  return (
    <ErrorBoundary>
      <div className="App">
        {/* Demo content to show the floating chatbot in action */}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-white mb-8">
              Welcome to Our Website
            </h1>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">
                  About Our Service
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  We provide comprehensive ERP support and assistance. Our AI-powered chatbot 
                  is available 24/7 to help you with any questions about your ERP system.
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">
                  Get Help Now
                </h2>
                <p className="text-gray-600 dark:text-gray-300">
                  Click the chat button in the bottom-right corner to start a conversation 
                  with our ERP support assistant. We're here to help!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chatbot Widget */}
      <FloatingChatbot
        initialPrompt=""
        onMessageSend={handleMessageSend}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      </div>
    </ErrorBoundary>
  );
}

export default App;
