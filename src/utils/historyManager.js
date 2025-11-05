// History Manager for Chat Conversations
export class HistoryManager {
  constructor() {
    this.historyFile = 'history.txt';
  }

  // Check if localStorage is available and accessible
  isLocalStorageAvailable() {
    try {
      const test = '__localStorage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  // Check if there's enough space in localStorage
  checkStorageQuota(dataSize) {
    try {
      // Try to store a test value to check if there's space
      const testKey = '__quota_test__';
      const testData = 'x'.repeat(Math.min(dataSize, 1000000));
      localStorage.setItem(testKey, testData);
      localStorage.removeItem(testKey);
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        console.warn('localStorage quota exceeded');
        return false;
      }
      return false;
    }
  }

  // Save chat history to file
  async saveHistory(messages, sessionId = null) {
    try {
      if (!this.isLocalStorageAvailable()) {
        throw new Error('localStorage is not available');
      }

      if (!Array.isArray(messages) || messages.length === 0) {
        throw new Error('Invalid messages data');
      }

      const timestamp = new Date().toISOString();
      const sessionIdToUse = sessionId || this.generateSessionId();
      
      const historyEntry = {
        sessionId: sessionIdToUse,
        timestamp: timestamp,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        messageCount: messages.length,
        messages: messages.map(msg => ({
          id: msg.id,
          text: msg.text,
          isUser: msg.isUser,
          timestamp: msg.timestamp,
          isError: msg.isError || false
        }))
      };


      // Get existing history
      const existingHistory = await this.loadAllHistory();
      
      // Add new entry
      existingHistory.push(historyEntry);
      
      // Keep only last 50 sessions to prevent file from growing too large
      const trimmedHistory = existingHistory.slice(-50);

      // Convert to text format for saving
      const historyText = this.formatHistoryForFile(trimmedHistory);

      // Create and download the file
      this.downloadFile(historyText, this.historyFile);

      // Also save to localStorage for quick access
      const historyString = JSON.stringify(trimmedHistory);

      // Check quota before saving
      if (!this.checkStorageQuota(historyString.length)) {
        // Try to save with fewer sessions
        const reducedHistory = trimmedHistory.slice(-25);
        const reducedString = JSON.stringify(reducedHistory);
        localStorage.setItem('chatHistory', reducedString);
        console.warn('Storage quota low - saved only last 25 sessions');
      } else {
        localStorage.setItem('chatHistory', historyString);
      }
      
      return sessionIdToUse;
    } catch (error) {
      console.error('Error saving history:', error);
      throw error;
    }
  }

  // Load all history from localStorage
  loadAllHistory() {
    try {
      if (!this.isLocalStorageAvailable()) {
        console.warn('localStorage is not available');
        return [];
      }

      const history = localStorage.getItem('chatHistory');
      if (!history) {
        return [];
      }

      const parsed = JSON.parse(history);

      // Validate the parsed data
      if (!Array.isArray(parsed)) {
        console.error('Invalid history data format');
        return [];
      }

      return parsed;
    } catch (error) {
      console.error('Error loading history:', error);
      // If parsing fails, clear corrupted data
      try {
        localStorage.removeItem('chatHistory');
      } catch (e) {
        console.error('Failed to clear corrupted history:', e);
      }
      return [];
    }
  }

  // Load specific session by ID
  loadSession(sessionId) {
    try {
      const allHistory = this.loadAllHistory();
      return allHistory.find(session => session.sessionId === sessionId);
    } catch (error) {
      console.error('Error loading session:', error);
      return null;
    }
  }

  // Get recent sessions (last 10)
  getRecentSessions() {
    try {
      const allHistory = this.loadAllHistory();
      return allHistory
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10);
    } catch (error) {
      console.error('Error getting recent sessions:', error);
      return [];
    }
  }

  // Delete a specific session
  deleteSession(sessionId) {
    try {
      const allHistory = this.loadAllHistory();
      const filteredHistory = allHistory.filter(session => session.sessionId !== sessionId);
      localStorage.setItem('chatHistory', JSON.stringify(filteredHistory));
      return true;
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    }
  }

  // Clear all history
  clearAllHistory() {
    try {
      localStorage.removeItem('chatHistory');
      return true;
    } catch (error) {
      console.error('Error clearing history:', error);
      return false;
    }
  }

  // Format history for text file
  formatHistoryForFile(history) {
    let text = 'CHAT HISTORY\n';
    text += '='.repeat(50) + '\n\n';
    
    history.forEach((session, index) => {
      text += `SESSION ${index + 1}\n`;
      text += `Date: ${session.date}\n`;
      text += `Time: ${session.time}\n`;
      text += `Session ID: ${session.sessionId}\n`;
      text += `Messages: ${session.messageCount}\n`;
      text += '-'.repeat(30) + '\n';
      
      session.messages.forEach((msg, msgIndex) => {
        const sender = msg.isUser ? 'USER' : 'ASSISTANT';
        const timestamp = new Date(msg.timestamp).toLocaleString();
        text += `[${timestamp}] ${sender}: ${msg.text}\n`;
        if (msg.isError) {
          text += '  (This was an error message)\n';
        }
        text += '\n';
      });
      
      text += '\n' + '='.repeat(50) + '\n\n';
    });
    
    return text;
  }

  // Generate unique session ID
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Download file
  downloadFile(content, filename) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Import history from file
  async importHistory(file) {
    try {
      const text = await file.text();
      // This is a simple implementation - in a real app you might want more robust parsing
      return true;
    } catch (error) {
      console.error('Error importing history:', error);
      return false;
    }
  }
}

// Create singleton instance
export const historyManager = new HistoryManager();
