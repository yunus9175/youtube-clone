# YouTube Clone

A modern, responsive YouTube clone built with React, TypeScript, Material-UI, Framer Motion, and Tailwind CSS. This application replicates the core functionality of YouTube with a beautiful, animated interface and dark/light theme support.

## 🚀 Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Dark/Light Theme**: Toggle between dark and light modes with smooth transitions
- **Video Player**: Custom video player with controls and fullscreen support
- **Search Functionality**: Advanced search with filters and suggestions
- **User Authentication**: Login/register system with protected routes
- **Video Categories**: Browse videos by different categories
- **Comments System**: Like, dislike, and reply to comments
- **Animations**: Smooth animations powered by Framer Motion
- **Modern UI**: Beautiful interface built with Material-UI and Tailwind CSS
- **Performance Optimized**: Lazy loading, memoization, and code splitting

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript
- **UI Framework**: Material-UI (MUI)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Data Fetching**: TanStack Query (React Query)
- **Testing**: Jest, React Testing Library
- **Build Tool**: Create React App

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd youtube-clone
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🧪 Testing

Run the test suite:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## 🏗️ Build

Build the application for production:
```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (Header, Sidebar, Layout)
│   ├── video/          # Video-related components
│   └── ui/             # Generic UI components
├── contexts/           # React Context providers
├── hooks/              # Custom React hooks
├── pages/              # Page components
│   └── auth/           # Authentication pages
├── services/           # API service functions
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and mock data
└── App.tsx             # Main application component
```

## 🎨 Key Components

### Layout Components
- **Header**: Navigation bar with search, theme toggle, and user menu
- **Sidebar**: Collapsible sidebar with navigation items and categories
- **Layout**: Main layout wrapper with responsive design

### Video Components
- **VideoCard**: Displays video information with hover effects
- **VideoGrid**: Responsive grid layout for video collections
- **VideoPlayer**: Custom video player with controls

### Pages
- **Home**: Main page with video feed and category filters
- **Search**: Advanced search with filters and results
- **VideoDetail**: Video player page with comments and related videos
- **Auth**: Login and registration pages

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_YT_API_KEY=YOUR_YOUTUBE_DATA_API_KEY
REACT_APP_YT_REGION=US
REACT_APP_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
```
Notes:
- Never commit real secrets. Set them via environment settings in Vercel/Netlify for production.
- Do not store Google client secret in the frontend. If you need a secret, keep it in your backend only.

### Theme Configuration
The application supports both light and dark themes. Theme preferences are stored in localStorage and persist across sessions.

### Responsive Breakpoints
- Mobile: < 600px
- Tablet: 600px - 960px
- Desktop: > 960px

## 🚀 Performance Optimizations

- **Lazy Loading**: Pages are loaded on demand
- **Code Splitting**: Automatic code splitting with React.lazy
- **Memoization**: React.memo and useMemo for expensive operations
- **Image Optimization**: Lazy loading for video thumbnails
- **Bundle Optimization**: Tree shaking and minification

## 🧪 Testing Strategy

- **Unit Tests**: Component and hook testing with Jest and React Testing Library
- **Integration Tests**: Testing component interactions
- **Mock Data**: Comprehensive mock data for testing
- **Coverage**: Aim for >80% test coverage

## 🎯 Future Enhancements

- [ ] Video upload functionality
- [ ] Real-time notifications
- [ ] Live streaming support
- [ ] Playlist management
- [ ] Channel subscriptions
- [ ] Video recommendations
- [ ] Social features (sharing, following)
- [ ] Advanced search filters
- [ ] Video analytics
- [ ] Mobile app (React Native)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- YouTube for the design inspiration
- Material-UI team for the excellent component library
- Framer Motion for smooth animations
- React team for the amazing framework
