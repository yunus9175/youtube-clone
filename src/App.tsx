import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Box, CircularProgress } from '@mui/material';
import { CustomThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';

// --- Retry wrapper for chunk loading errors ---
function lazyWithRetry(importFunc: () => Promise<{ default: React.ComponentType<any> }>, key: string) {
  return React.lazy(() =>
    importFunc().catch(error => {
      if (error.message && error.message.includes('ChunkLoadError')) {
        if (!(window as any).__chunk_retried) {
          (window as any).__chunk_retried = true;
          window.location.reload();
        }
      }
      throw error;
    })
  );
}

// Use lazyWithRetry for all dynamic imports
const Layout = lazyWithRetry(() => import('./components/layout/Layout'), 'Layout');
const Home = lazyWithRetry(() => import('./pages/Home'), 'Home');
const Search = lazyWithRetry(() => import('./pages/Search'), 'Search');
const VideoDetail = lazyWithRetry(() => import('./pages/VideoDetail'), 'VideoDetail');
const Category = lazyWithRetry(() => import('./pages/Category'), 'Category');
const Trending = lazyWithRetry(() => import('./pages/Trending'), 'Trending');
const Login = lazyWithRetry(() => import('./pages/auth/Login'), 'Login');
const Register = lazyWithRetry(() => import('./pages/auth/Register'), 'Register');

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

const LoadingSpinner = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
    <CircularProgress />
  </Box>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  return token ? <>{children}</> : <Navigate to="/auth/login" replace />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('token');
  return token ? <Navigate to="/" replace /> : <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CustomThemeProvider>
        <AuthProvider>
          <Router>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Public */}
                <Route path="/auth/login" element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                } />
                <Route path="/auth/register" element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                } />

                {/* App */}
                <Route path="/" element={<Layout />}> 
                  <Route index element={<Home />} />
                  <Route path="search" element={<Search />} />
                  <Route path="video/:id" element={<VideoDetail />} />
                  <Route path="trending" element={<Trending />} />
                  <Route path="category/:categoryId" element={<Category />} />

                  {/* Auth required */}
                  <Route path="subscriptions" element={<ProtectedRoute><div>Subscriptions Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="library" element={<ProtectedRoute><div>Library Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="history" element={<ProtectedRoute><div>History Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="watch-later" element={<ProtectedRoute><div>Watch Later Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="liked" element={<ProtectedRoute><div>Liked Videos Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="channel/:id" element={<ProtectedRoute><div>Channel Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="upload" element={<ProtectedRoute><div>Upload Page (Coming Soon)</div></ProtectedRoute>} />
                  <Route path="settings" element={<ProtectedRoute><div>Settings Page (Coming Soon)</div></ProtectedRoute>} />

                  {/* Catch-all inside layout */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>

                {/* Global catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Router>
        </AuthProvider>
      </CustomThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
