export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  subscribersCount: number;
  isSubscribed?: boolean;
  createdAt: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  publishedAt: string;
  channel: {
    id: string;
    name: string;
    avatar: string;
    subscribersCount: number;
  };
  category: string;
  tags: string[];
}

export interface Comment {
  id: string;
  text: string;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  publishedAt: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  replies?: Comment[];
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoCount: number;
  isPublic: boolean;
  createdAt: string;
  videos: Video[];
}

export interface SearchFilters {
  type: 'video' | 'channel' | 'playlist';
  duration: 'short' | 'medium' | 'long';
  sortBy: 'relevance' | 'date' | 'views' | 'rating';
  uploadDate: 'hour' | 'today' | 'week' | 'month' | 'year';
}

export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export type VideoCategory = 
  | 'all'
  | 'music'
  | 'gaming'
  | 'entertainment'
  | 'news'
  | 'sports'
  | 'education'
  | 'science'
  | 'technology'
  | 'travel'
  | 'food'
  | 'fashion'
  | 'beauty'
  | 'comedy'
  | 'animation';

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType;
  path: string;
  isActive?: boolean;
}
