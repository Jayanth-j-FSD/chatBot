# React Chatbot UI

A production-ready, feature-rich React chat interface built with modern web technologies. This chatbot UI provides a clean, professional interface with comprehensive error handling, security features, and responsive design.

## Features

### Core Features
- **Clean UI Design** - Minimal and professional chat interface with smooth animations
- **Multi-Theme Support** - Light, dark, and gradient themes with seamless switching
- **Responsive Design** - Fully responsive layout optimized for desktop, tablet, and mobile
- **Floating Widget** - Collapsible floating chatbot widget for easy integration
- **Real-time Chat** - Connect to your backend API with robust error handling
- **Chat History** - Save and manage conversation history with localStorage

### Production-Grade Features
- **Error Boundary** - Graceful error handling with user-friendly fallback UI
- **Input Validation** - Comprehensive input sanitization and length limits (5000 chars)
- **API Timeout Handling** - 30-second timeout with abort controller
- **localStorage Safety** - Quota checks and corruption recovery
- **Security** - No hardcoded credentials, sanitized inputs
- **Demo Mode** - Test the UI without backend connectivity

## Tech Stack

- **React 18.2** - Modern React with hooks
- **Vite 5.2** - Lightning-fast build tool
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Vanta.js** - Animated background effects

## Project Structure

```
react-chatbot-ui/
├── src/
│   ├── components/
│   │   ├── FloatingChatbot.jsx    # Main floating widget
│   │   ├── ChatBubble.jsx         # Message display component
│   │   ├── InputField.jsx         # Auto-resizing textarea
│   │   ├── Button.jsx             # Reusable button component
│   │   ├── SendIcon.jsx           # Send button icon
│   │   ├── HistoryModal.jsx       # Chat history management
│   │   ├── Background.jsx         # Vanta.js backgrounds
│   │   └── ErrorBoundary.jsx      # Error boundary wrapper
│   ├── pages/
│   │   └── ChatScreen.jsx         # Main chat interface
│   ├── utils/
│   │   └── historyManager.js      # localStorage management
│   ├── styles/
│   │   └── global.css             # Global styles and animations
│   ├── App.jsx                    # Root component
│   └── main.jsx                   # Entry point
├── public/                        # Static assets
├── .env                           # Environment variables
├── package.json                   # Dependencies
├── vite.config.js                 # Vite configuration
├── tailwind.config.js             # Tailwind configuration
└── README.md                      # This file
```

## Quick Start

### Prerequisites
- Node.js 16.x or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd react-chatbot-ui
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```env
   VITE_API_URL=https://your-api-endpoint.com
   VITE_USE_CORS_PROXY=false
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

6. **Preview production build**
   ```bash
   npm run preview
   ```

## API Integration

### Backend Requirements

Your backend API should implement the following endpoint:

**POST** `/ask`

**Request:**
```json
{
  "prompt": "User's message text"
}
```

**Response:**
```json
{
  "answer": "AI assistant's response"
}
```

Alternative response formats are also supported:
- `{ "response": "..." }`
- `{ "message": "..." }`
- `{ "text": "..." }`

### CORS Configuration

Ensure your backend server has CORS enabled for the frontend origin. Example for Express.js:

```javascript
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true
}));
```

### Vite Proxy Configuration

For development, use the built-in Vite proxy to avoid CORS issues:

```javascript
// vite.config.js
export default {
  server: {
    proxy: {
      '/api': {
        target: 'https://your-backend-url.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
}
```

## Usage

### Basic Integration

```jsx
import FloatingChatbot from './components/FloatingChatbot';

function App() {
  const handleMessageSend = (message) => {
    console.log('Message sent:', message);
  };

  return (
    <div className="App">
      <FloatingChatbot
        initialPrompt=""
        onMessageSend={handleMessageSend}
        theme="gradient"
        toggleTheme={() => {/* theme toggle logic */}}
      />
    </div>
  );
}
```

### Component Props

#### FloatingChatbot

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialPrompt` | string | `""` | Pre-filled message in input field |
| `onMessageSend` | function | - | Callback when user sends a message |
| `theme` | string | `"light"` | Theme variant: 'light', 'dark', or 'gradient' |
| `toggleTheme` | function | - | Function to toggle between themes |

#### ChatScreen

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialPrompt` | string | `""` | Pre-filled message in input field |
| `onMessageSend` | function | - | Callback when user sends a message |
| `theme` | string | `"light"` | Theme variant |
| `toggleTheme` | function | - | Theme toggle function |
| `isEmbedded` | boolean | `false` | Whether chat is embedded in widget |

## Features in Detail

### Error Handling

The application includes comprehensive error handling:

1. **Error Boundary** - Catches React component errors and displays fallback UI
2. **API Errors** - Specific error messages for different API failures:
   - CORS errors
   - Timeout errors (30s)
   - 404 Not Found
   - Network failures
3. **localStorage Errors** - Handles quota exceeded and corruption
4. **Input Validation** - Prevents empty or overly long messages (max 5000 chars)

### Security Features

1. **Input Sanitization** - All user inputs are sanitized before processing
2. **No Hardcoded Credentials** - Uses environment variables only
3. **XSS Protection** - Input validation prevents script injection
4. **API Timeout** - Prevents hanging requests with 30s timeout

### localStorage Management

The chat history manager includes:

- **Availability Check** - Verifies localStorage is accessible
- **Quota Management** - Automatically reduces history if quota is low
- **Corruption Recovery** - Clears corrupted data and continues
- **Session Limits** - Keeps last 50 sessions (or 25 if quota low)

### Demo Mode

Test the UI without a backend:

1. Click the "Demo Mode" button
2. Send messages to receive simulated responses
3. Perfect for development and demonstrations

## Customization

### Theming

Three built-in themes:
- **Light** - Clean white background
- **Dark** - Dark gray background
- **Gradient** - Purple gradient background

Customize themes in `src/styles/global.css`:

```css
.gradient-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.gradient-bg-dark {
  background: linear-gradient(135deg, #2d3748 0%, #4a5568 100%);
}
```

### Styling

The project uses Tailwind CSS for styling. Key classes:

- `chat-container-chatgpt` - Main container
- `chat-messages` - Messages area
- `chat-input-container-chatgpt` - Input area
- `send-button-telegram` - Send button style

### Animations

Custom animations in `global.css`:

- `slideInUp` - Slide in from bottom
- `slideOutDown` - Slide out to bottom
- `fadeIn/fadeOut` - Fade transitions
- `message-enter` - New message animation

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API endpoint | `https://api.example.com` |
| `VITE_USE_CORS_PROXY` | Enable external CORS proxy | `false` |

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- **Lazy Loading** - Components loaded on demand
- **Optimized Animations** - CSS transitions for smooth performance
- **Debounced Inputs** - Auto-resize textarea optimization
- **localStorage Limits** - Prevents memory overflow

## Troubleshooting

### Common Issues

#### CORS Errors

**Problem:** "CORS Error" or "Failed to fetch"

**Solutions:**
1. Enable CORS on your backend server
2. Use the Vite proxy configuration
3. Use Demo Mode for testing

#### API Not Responding

**Problem:** Timeout or no response

**Solutions:**
1. Check if backend server is running
2. Verify API endpoint URL in `.env`
3. Check network tab for request details
4. Use Demo Mode to test UI

#### localStorage Full

**Problem:** History not saving

**Solutions:**
- Clear browser data
- The app auto-reduces history to 25 sessions if quota is low
- Use browser's localStorage inspector to manually clear

## Development

### Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Code Quality

The project follows:
- React best practices
- Component-based architecture
- Functional components with hooks
- Error boundary pattern
- Input validation and sanitization

## Production Deployment

### Build Optimization

```bash
npm run build
```

The build is optimized with:
- Code splitting
- Minification
- Tree shaking
- CSS purging (Tailwind)

### Deployment Platforms

Compatible with:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- Any static hosting service

### Example Netlify Configuration

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Architecture

See `ARCHITECTURE.md` for detailed architecture flow diagram and system design.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use in your projects

## Support

For issues and questions:
- Create an issue in the repository
- Check existing documentation
- Review troubleshooting section

## Changelog

### v1.0.0 (Production Release)
- Error boundary implementation
- Input sanitization and validation
- API timeout handling (30s)
- localStorage safety checks
- Removed hardcoded credentials
- Comprehensive error messages
- Production-ready security features

---

**Built with ❤️ using React, Vite, and Tailwind CSS**
