import { Video, User, Comment } from '../types';

export const mockUser: User = {
  id: '1',
  username: 'johndoe',
  email: 'john@example.com',
  avatar: 'https://via.placeholder.com/150',
  subscribersCount: 125000,
  isSubscribed: false,
  createdAt: '2023-01-01T00:00:00Z',
};

export const mockVideos: Video[] = [
  {
    id: '1',
    title: 'How to Build a React Application from Scratch',
    description: 'In this comprehensive tutorial, we will build a complete React application from scratch. We will cover all the essential concepts including components, state management, routing, and more.',
    thumbnail: 'https://via.placeholder.com/320x180/ff0000/ffffff?text=React+Tutorial',
    duration: '15:30',
    views: 125000,
    likes: 8500,
    dislikes: 120,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-15T10:30:00Z',
    channel: {
      id: '1',
      name: 'Tech Tutorials',
      avatar: 'https://via.placeholder.com/150/0066cc/ffffff?text=TT',
      subscribersCount: 250000,
    },
    category: 'education',
    tags: ['react', 'javascript', 'tutorial', 'web development'],
  },
  {
    id: '2',
    title: 'Amazing Nature Documentary - Wildlife in 4K',
    description: 'Experience the beauty of nature like never before in this stunning 4K documentary featuring wildlife from around the world.',
    thumbnail: 'https://via.placeholder.com/320x180/00aa00/ffffff?text=Nature+4K',
    duration: '45:20',
    views: 890000,
    likes: 45000,
    dislikes: 800,
    isLiked: true,
    isDisliked: false,
    publishedAt: '2024-01-10T14:20:00Z',
    channel: {
      id: '2',
      name: 'Nature Channel',
      avatar: 'https://via.placeholder.com/150/00aa00/ffffff?text=NC',
      subscribersCount: 500000,
    },
    category: 'education',
    tags: ['nature', 'wildlife', 'documentary', '4k'],
  },
  {
    id: '3',
    title: 'Top 10 Gaming Moments of 2024',
    description: 'Relive the most epic gaming moments from 2024 in this compilation of the best gameplay clips.',
    thumbnail: 'https://via.placeholder.com/320x180/800080/ffffff?text=Gaming+2024',
    duration: '12:45',
    views: 2100000,
    likes: 180000,
    dislikes: 5000,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-05T18:00:00Z',
    channel: {
      id: '3',
      name: 'Gaming Central',
      avatar: 'https://via.placeholder.com/150/800080/ffffff?text=GC',
      subscribersCount: 1200000,
    },
    category: 'gaming',
    tags: ['gaming', 'compilation', '2024', 'epic moments'],
  },
  {
    id: '4',
    title: 'Cooking Italian Pasta from Scratch',
    description: 'Learn how to make authentic Italian pasta from scratch with this step-by-step cooking tutorial.',
    thumbnail: 'https://via.placeholder.com/320x180/ff6600/ffffff?text=Pasta+Tutorial',
    duration: '25:15',
    views: 450000,
    likes: 32000,
    dislikes: 200,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-12T12:00:00Z',
    channel: {
      id: '4',
      name: 'Chef Master',
      avatar: 'https://via.placeholder.com/150/ff6600/ffffff?text=CM',
      subscribersCount: 800000,
    },
    category: 'food',
    tags: ['cooking', 'italian', 'pasta', 'recipe'],
  },
  {
    id: '5',
    title: 'Travel Vlog: Exploring Tokyo in 3 Days',
    description: 'Join me on an amazing 3-day journey through Tokyo, Japan. We will explore the best places, try local food, and experience the culture.',
    thumbnail: 'https://via.placeholder.com/320x180/ff1493/ffffff?text=Tokyo+Travel',
    duration: '32:10',
    views: 680000,
    likes: 55000,
    dislikes: 300,
    isLiked: true,
    isDisliked: false,
    publishedAt: '2024-01-08T16:30:00Z',
    channel: {
      id: '5',
      name: 'Travel Explorer',
      avatar: 'https://via.placeholder.com/150/ff1493/ffffff?text=TE',
      subscribersCount: 950000,
    },
    category: 'travel',
    tags: ['travel', 'tokyo', 'japan', 'vlog'],
  },
  {
    id: '6',
    title: 'Music Production Tutorial - Making Beats',
    description: 'Learn the fundamentals of music production and beat making in this comprehensive tutorial for beginners.',
    thumbnail: 'https://via.placeholder.com/320x180/ff00ff/ffffff?text=Music+Production',
    duration: '28:45',
    views: 320000,
    likes: 28000,
    dislikes: 150,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-14T20:15:00Z',
    channel: {
      id: '6',
      name: 'Music Producer Pro',
      avatar: 'https://via.placeholder.com/150/ff00ff/ffffff?text=MPP',
      subscribersCount: 400000,
    },
    category: 'music',
    tags: ['music', 'production', 'beats', 'tutorial'],
  },
];

export const mockComments: Comment[] = [
  {
    id: '1',
    text: 'Great tutorial! Very helpful for beginners.',
    likes: 45,
    dislikes: 2,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-15T11:00:00Z',
    author: {
      id: '2',
      name: 'Jane Smith',
      avatar: 'https://via.placeholder.com/40/0066cc/ffffff?text=JS',
    },
    replies: [
      {
        id: '2',
        text: 'Thanks for the feedback!',
        likes: 5,
        dislikes: 0,
        isLiked: false,
        isDisliked: false,
        publishedAt: '2024-01-15T11:30:00Z',
        author: {
          id: '1',
          name: 'Tech Tutorials',
          avatar: 'https://via.placeholder.com/40/0066cc/ffffff?text=TT',
        },
      },
    ],
  },
  {
    id: '3',
    text: 'Could you make a video about React hooks next?',
    likes: 23,
    dislikes: 1,
    isLiked: true,
    isDisliked: false,
    publishedAt: '2024-01-15T12:15:00Z',
    author: {
      id: '3',
      name: 'Mike Johnson',
      avatar: 'https://via.placeholder.com/40/00aa00/ffffff?text=MJ',
    },
  },
  {
    id: '4',
    text: 'This is exactly what I was looking for!',
    likes: 67,
    dislikes: 0,
    isLiked: false,
    isDisliked: false,
    publishedAt: '2024-01-15T13:45:00Z',
    author: {
      id: '4',
      name: 'Sarah Wilson',
      avatar: 'https://via.placeholder.com/40/ff6600/ffffff?text=SW',
    },
  },
];

export const getMockVideos = (category?: string, limit: number = 12): Video[] => {
  if (!category || category === 'all') {
    return mockVideos.slice(0, limit);
  }
  return mockVideos.filter(video => video.category === category).slice(0, limit);
};

export const getMockVideo = (id: string): Video | undefined => {
  return mockVideos.find(video => video.id === id);
};

export const getMockRelatedVideos = (videoId: string, limit: number = 10): Video[] => {
  const currentVideo = getMockVideo(videoId);
  if (!currentVideo) return [];
  
  return mockVideos
    .filter(video => video.id !== videoId && video.category === currentVideo.category)
    .slice(0, limit);
};

export const searchMockVideos = (query: string, limit: number = 12): Video[] => {
  const lowercaseQuery = query.toLowerCase();
  return mockVideos
    .filter(video => 
      video.title.toLowerCase().includes(lowercaseQuery) ||
      video.description.toLowerCase().includes(lowercaseQuery) ||
      video.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
      video.channel.name.toLowerCase().includes(lowercaseQuery)
    )
    .slice(0, limit);
};
