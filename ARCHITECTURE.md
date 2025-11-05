# Architecture Documentation

## System Overview

React Chatbot UI is a modern, production-ready chat interface built with React, Vite, and Tailwind CSS. The application follows a component-based architecture with comprehensive error handling, security features, and responsive design.

## Architecture Diagram

```mermaid
graph TB
    subgraph "User Interface Layer"
        A[User Browser] --> B[App.jsx]
        B --> C[ErrorBoundary]
        C --> D[FloatingChatbot]
        C --> E[Main Page Content]
    end

    subgraph "Component Layer"
        D --> F[ChatScreen]
        F --> G[ChatBubble]
        F --> H[InputField]
        F --> I[Button]
        F --> J[HistoryModal]
        F --> K[SendIcon]
    end

    subgraph "State Management"
        F --> L[Local State - useState]
        F --> M[Refs - useRef]
        F --> N[Effects - useEffect]
    end

    subgraph "Data Layer"
        F --> O[historyManager]
        O --> P[localStorage]
        P --> Q[Browser Storage]
    end

    subgraph "API Layer"
        F --> R[API Client]
        R --> S[Fetch with Timeout]
        S --> T[Backend API]
        T --> U[/ask Endpoint]
    end

    subgraph "Error Handling"
        C --> V[Error Boundary]
        F --> W[Try-Catch Blocks]
        R --> X[API Error Handler]
        O --> Y[Storage Error Handler]
    end

    style A fill:#e1f5ff
    style B fill:#fff4e1
    style C fill:#ffe1e1
    style F fill:#e1ffe1
    style O fill:#f0e1ff
    style R fill:#ffe1f0
```

## Component Flow

```mermaid
sequenceDiagram
    participant User
    participant App
    participant ErrorBoundary
    participant FloatingChatbot
    participant ChatScreen
    participant API
    participant localStorage

    User->>App: Open Application
    App->>ErrorBoundary: Wrap Components
    ErrorBoundary->>FloatingChatbot: Render Widget
    FloatingChatbot->>ChatScreen: Load Chat Interface

    User->>ChatScreen: Click Chat Button
    ChatScreen->>ChatScreen: Toggle Open State
    ChatScreen->>localStorage: Load Chat History
    localStorage-->>ChatScreen: Return Previous Chats

    User->>ChatScreen: Type Message
    ChatScreen->>ChatScreen: Validate Input (max 5000 chars)
    ChatScreen->>ChatScreen: Sanitize Input

    User->>ChatScreen: Send Message
    ChatScreen->>ChatScreen: Add to Messages State
    ChatScreen->>API: POST /ask (with timeout)

    alt API Success
        API-->>ChatScreen: Return Response
        ChatScreen->>ChatScreen: Add AI Message
        ChatScreen->>localStorage: Save to History
    else API Error
        API-->>ChatScreen: Error Response
        ChatScreen->>ChatScreen: Display Error Message
        ChatScreen->>User: Show Error UI
    else Timeout
        API-->>ChatScreen: Abort Signal
        ChatScreen->>ChatScreen: Display Timeout Error
    end

    User->>ChatScreen: Save Chat
    ChatScreen->>localStorage: Save Session
    localStorage-->>ChatScreen: Confirm Saved
    ChatScreen->>User: Download history.txt
```

## Data Flow

```mermaid
flowchart LR
    subgraph Input
        A[User Input] --> B{Validate}
        B -->|Valid| C[Sanitize]
        B -->|Invalid| D[Show Error]
        C --> E[Process Message]
    end

    subgraph Processing
        E --> F{Demo Mode?}
        F -->|Yes| G[Generate Demo Response]
        F -->|No| H[Call API]
        H --> I{API Response}
        I -->|Success| J[Parse Response]
        I -->|Error| K[Handle Error]
        I -->|Timeout| L[Abort Request]
    end

    subgraph Output
        G --> M[Update Messages]
        J --> M
        K --> N[Show Error Message]
        L --> N
        M --> O[Render ChatBubbles]
        N --> O
    end

    subgraph Storage
        M --> P{Save to History?}
        P -->|Yes| Q[Check localStorage]
        Q --> R{Available?}
        R -->|Yes| S{Quota OK?}
        R -->|No| T[Skip Save]
        S -->|Yes| U[Save Full History]
        S -->|No| V[Save Reduced History]
    end

    style A fill:#e1f5ff
    style H fill:#ffe1e1
    style M fill:#e1ffe1
    style Q fill:#f0e1ff
```

## Component Hierarchy

```
App (Root)
└── ErrorBoundary
    └── FloatingChatbot
        └── ChatScreen
            ├── ChatBubble (multiple instances)
            │   └── Timestamp
            ├── InputField
            │   └── Auto-resize Textarea
            ├── Button (multiple instances)
            ├── SendIcon
            └── HistoryModal
                └── Session List
                    └── Session Details
```

## State Management

### Component State (ChatScreen)

```javascript
{
  messages: [],           // Array of message objects
  inputValue: '',        // Current input text
  isLoading: false,      // API loading state
  error: null,           // Error message
  demoMode: false,       // Demo mode toggle
  useProxy: true,        // Proxy toggle
  selectedProxy: 'allorigins', // Proxy selection
  currentQuestion: '',   // Typing animation
  displayedText: '',     // Displayed animation text
  isTyping: false,       // Typing state
  showHistoryModal: false, // Modal visibility
  currentSessionId: null  // Active session ID
}
```

### Message Object Structure

```javascript
{
  id: Number,            // Unique message ID (timestamp)
  text: String,          // Message content
  isUser: Boolean,       // true for user, false for AI
  timestamp: Date,       // Message timestamp
  isError: Boolean       // Optional: error message flag
}
```

### History Session Structure

```javascript
{
  sessionId: String,     // Unique session ID
  timestamp: String,     // ISO timestamp
  date: String,          // Formatted date
  time: String,          // Formatted time
  messageCount: Number,  // Total messages
  messages: Array        // Array of message objects
}
```

## API Integration

### Request Flow

```mermaid
sequenceDiagram
    participant ChatScreen
    participant AbortController
    participant Fetch
    participant Backend

    ChatScreen->>AbortController: Create controller
    ChatScreen->>AbortController: Set 30s timeout
    ChatScreen->>Fetch: POST /ask
    Fetch->>Backend: Send request

    alt Success within 30s
        Backend-->>Fetch: Response
        Fetch-->>ChatScreen: Parse JSON
        ChatScreen->>ChatScreen: Display message
    else Timeout
        AbortController->>Fetch: Abort signal
        Fetch-->>ChatScreen: AbortError
        ChatScreen->>ChatScreen: Display timeout error
    else Network Error
        Fetch-->>ChatScreen: Network error
        ChatScreen->>ChatScreen: Display error message
    end
```

### API Request

```javascript
POST /ask
Headers: {
  'Content-Type': 'application/json'
}
Body: {
  "prompt": "sanitized user message"
}
```

### API Response (Multiple formats supported)

```javascript
// Format 1
{ "answer": "response text" }

// Format 2
{ "response": "response text" }

// Format 3
{ "message": "response text" }

// Format 4
{ "text": "response text" }
```

## Error Handling Strategy

```mermaid
flowchart TD
    A[Error Occurs] --> B{Error Type?}

    B -->|React Error| C[ErrorBoundary]
    C --> D[Display Fallback UI]
    D --> E[Offer Retry/Reload]

    B -->|API Error| F{Status Code?}
    F -->|404| G[Show Not Found]
    F -->|403| H[Show Proxy Error]
    F -->|CORS| I[Show CORS Guide]
    F -->|Timeout| J[Show Timeout Error]
    F -->|Other| K[Generic API Error]

    B -->|Validation Error| L[Show Input Error]
    L --> M[Highlight Issue]

    B -->|localStorage Error| N{Error Type?}
    N -->|Not Available| O[Disable History]
    N -->|Quota Exceeded| P[Reduce History Size]
    N -->|Corrupted Data| Q[Clear & Restart]

    style C fill:#ffe1e1
    style F fill:#fff4e1
    style N fill:#f0e1ff
```

## Security Layers

### 1. Input Security

```mermaid
flowchart LR
    A[User Input] --> B[Type Check]
    B --> C[Length Validation]
    C --> D[Sanitization]
    D --> E[Trim & Slice]
    E --> F[Safe to Use]

    B -->|Invalid| G[Reject]
    C -->|Too Long| G

    style A fill:#e1f5ff
    style F fill:#e1ffe1
    style G fill:#ffe1e1
```

- **Type validation**: Ensures input is a string
- **Length limits**: Maximum 5000 characters
- **Sanitization**: Trim whitespace, slice to limit
- **No eval()**: No code execution from user input

### 2. API Security

- **No hardcoded credentials**: Uses environment variables
- **Timeout protection**: 30-second abort controller
- **Error isolation**: Try-catch blocks around all API calls
- **CORS handling**: Proxy support for development

### 3. Storage Security

- **Availability check**: Verifies localStorage before use
- **Quota management**: Prevents storage overflow
- **Data validation**: Validates parsed JSON structure
- **Corruption recovery**: Clears bad data automatically

## Performance Optimizations

### 1. Rendering Optimizations

```javascript
// Auto-resize textarea efficiently
onInput={(e) => {
  e.target.style.height = 'auto';
  const newHeight = Math.min(e.target.scrollHeight, 128);
  e.target.style.height = newHeight + 'px';
}}

// Smooth scroll to bottom
messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
```

### 2. State Updates

- **Batched updates**: React 18 automatic batching
- **Ref-based animations**: Avoid state updates during animations
- **Debounced typing**: Animation control with timeouts

### 3. Memory Management

- **Session limits**: Max 50 sessions (or 25 if quota low)
- **Message cleanup**: Remove old sessions automatically
- **Ref cleanup**: useEffect cleanup functions

## Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        A[CDN / Static Host] --> B[index.html]
        B --> C[Bundled JS]
        B --> D[Bundled CSS]
        C --> E[React App]
    end

    subgraph "Build Process"
        F[Source Code] --> G[Vite Build]
        G --> H[Code Splitting]
        G --> I[Minification]
        G --> J[Tree Shaking]
        H --> K[Optimized Bundle]
        I --> K
        J --> K
    end

    subgraph "Runtime"
        E --> L[Browser]
        L --> M[localStorage]
        L --> N[Backend API]
    end

    K --> A

    style G fill:#e1ffe1
    style K fill:#ffe1f0
    style E fill:#e1f5ff
```

## Technology Stack

### Frontend

- **React 18.2**: UI framework with hooks
- **Vite 5.2**: Build tool and dev server
- **Tailwind CSS 3.4**: Utility-first styling
- **Vanta.js**: Animated backgrounds

### Development Tools

- **ESLint**: Code linting
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS vendor prefixes

### Browser APIs

- **Fetch API**: HTTP requests
- **localStorage**: Data persistence
- **AbortController**: Request cancellation

## File Structure Details

```
src/
├── components/           # Reusable UI components
│   ├── Background.jsx   # Vanta.js background wrapper
│   ├── Button.jsx       # Styled button with variants
│   ├── ChatBubble.jsx   # Individual message display
│   ├── ErrorBoundary.jsx # Error catching wrapper
│   ├── FloatingChatbot.jsx # Main floating widget
│   ├── HistoryModal.jsx # History management modal
│   ├── InputField.jsx   # Auto-resize input
│   └── SendIcon.jsx     # SVG send icon
├── pages/
│   └── ChatScreen.jsx   # Main chat interface
├── utils/
│   └── historyManager.js # localStorage utilities
├── styles/
│   └── global.css       # Global styles and animations
├── App.jsx              # Root component
└── main.jsx            # React entry point
```

## Best Practices Implemented

### Code Quality

1. **Component Composition**: Small, focused components
2. **Hooks Pattern**: Functional components with hooks
3. **Error Boundaries**: Graceful error handling
4. **PropTypes**: Component prop documentation
5. **Clean Code**: No console.logs, clear naming

### Security

1. **Input Validation**: All inputs validated
2. **No Credentials**: Environment variables only
3. **Timeout Protection**: Prevent hanging requests
4. **Storage Safety**: Quota and corruption checks
5. **XSS Prevention**: Sanitized inputs

### Performance

1. **Code Splitting**: Vite automatic splitting
2. **Lazy Loading**: Components load on demand
3. **CSS Optimization**: Tailwind purging
4. **Memory Management**: Limited history storage
5. **Efficient Rerenders**: Proper dependency arrays

### User Experience

1. **Responsive Design**: Mobile-first approach
2. **Loading States**: Clear feedback
3. **Error Messages**: Helpful, actionable
4. **Accessibility**: Semantic HTML
5. **Animations**: Smooth transitions

## Extension Points

### Adding New Features

1. **Custom Themes**: Extend theme system in `global.css`
2. **New Components**: Follow existing component patterns
3. **API Endpoints**: Update `getApiUrl()` function
4. **Storage Providers**: Extend `historyManager` class
5. **Animations**: Add to CSS animations

### Integration Options

1. **Embed Widget**: Use `FloatingChatbot` component
2. **Full Page Chat**: Use `ChatScreen` component
3. **Custom Backend**: Implement `/ask` endpoint
4. **Analytics**: Add tracking in message handlers
5. **Authentication**: Add auth headers in API calls

## Monitoring & Logging

### Error Logging

```javascript
// Console errors (development)
console.error('Error:', error);

// Can be extended to:
// - Sentry integration
// - Custom logging service
// - Analytics tracking
```

### Performance Monitoring

```javascript
// Can add:
// - Web Vitals tracking
// - API response times
// - localStorage usage metrics
```

---

## Version History

### v1.0.0 (Current)
- Production-ready architecture
- Comprehensive error handling
- Security best practices
- Performance optimizations
- Full documentation

---

**Last Updated**: 2025-11-06
