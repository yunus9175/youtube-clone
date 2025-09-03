import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Video } from '../types';
import { mapYouTubeItemToVideo } from '../utils/youtube';
import { getValidYouTubeAccessToken } from '../utils/google';

// Simple hook to fetch YouTube most popular videos using a direct API endpoint
// It does not rely on the existing videoService and supports nextPageToken pagination

const YT_API_KEY = process.env.REACT_APP_YT_API_KEY || '';
const YT_REGION = process.env.REACT_APP_YT_REGION || 'US';
const MOST_POPULAR_BASE = 'https://youtube.googleapis.com/youtube/v3/videos';

export interface UseYouTubeVideosResult {
  videos: Video[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export const useYouTubeMostPopular = (pageSize: number = 12): UseYouTubeVideosResult => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const nextPageTokenRef = useRef<string | undefined>(undefined);

  const baseUrl = useMemo(() => {
    if (!YT_API_KEY) {
      throw new Error('YouTube API key missing. Set REACT_APP_YT_API_KEY in your environment.');
    }
    const url = new URL(MOST_POPULAR_BASE);
    url.searchParams.set('key', YT_API_KEY);
    url.searchParams.set('chart', 'mostPopular');
    url.searchParams.set('regionCode', YT_REGION);
    url.searchParams.set('part', 'snippet,contentDetails,statistics');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(pageSize));
    return url;
  }, [pageSize]);

  const fetchPage = useCallback(
    async (reset: boolean = false) => {
      try {
        setLoading(true);
        setError(null);

        const url = new URL(baseUrl.toString());
        if (!reset && nextPageTokenRef.current) {
          url.searchParams.set('pageToken', nextPageTokenRef.current);
        } else {
          url.searchParams.delete('pageToken');
        }

        const bearer = getValidYouTubeAccessToken();
        const headers: Record<string, string> = { Accept: 'application/json' };
        if (bearer) headers.Authorization = `Bearer ${bearer}`;
        const res = await fetch(url.toString(), { headers });
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`YouTube error ${res.status}: ${text}`);
        }
        const data = await res.json();
        const items: any[] = Array.isArray(data?.items) ? data.items : [];
        const mapped: Video[] = items.map(mapYouTubeItemToVideo);

        nextPageTokenRef.current = data?.nextPageToken;
        setHasMore(Boolean(data?.nextPageToken));

        if (reset) {
          setVideos(mapped);
        } else {
          setVideos(prev => [...prev, ...mapped]);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to fetch YouTube videos');
      } finally {
        setLoading(false);
      }
    },
    [baseUrl]
  );

  useEffect(() => {
    // initial load
    nextPageTokenRef.current = undefined;
    fetchPage(true);
  }, [fetchPage]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchPage(false);
    }
  }, [loading, hasMore, fetchPage]);

  const refresh = useCallback(() => {
    nextPageTokenRef.current = undefined;
    fetchPage(true);
  }, [fetchPage]);

  return { videos, loading, error, hasMore, loadMore, refresh };
};

export interface UseYouTubeVideoByIdResult {
  video: Video | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useYouTubeVideoById = (id?: string): UseYouTubeVideoByIdResult => {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVideo = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      if (!YT_API_KEY) {
        throw new Error('YouTube API key missing. Set REACT_APP_YT_API_KEY in your environment.');
      }
      const url = new URL('https://youtube.googleapis.com/youtube/v3/videos');
      url.searchParams.set('key', YT_API_KEY);
      url.searchParams.set('regionCode', YT_REGION);
      url.searchParams.set('part', 'snippet,contentDetails,statistics');
      url.searchParams.set('type', 'video');
      url.searchParams.set('id', id);
      const bearer = getValidYouTubeAccessToken();
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (bearer) headers.Authorization = `Bearer ${bearer}`;
      const res = await fetch(url.toString(), { headers });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`YouTube error ${res.status}: ${text}`);
      }
      const data = await res.json();
      const item = Array.isArray(data?.items) ? data.items[0] : null;
      if (!item) {
        setVideo(null);
        setError('Video not found');
        return;
      }
      setVideo(mapYouTubeItemToVideo(item));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch video');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVideo();
  }, [fetchVideo]);

  return { video, loading, error, refresh: fetchVideo };
};

// YouTube Data API v3 Search hook
export interface UseYouTubeSearchResult {
  videos: Video[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export const useYouTubeSearch = (query: string, filters: any, pageSize: number = 12): UseYouTubeSearchResult => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const nextPageTokenRef = useRef<string | undefined>(undefined);

  const searchUrl = useMemo(() => {
    if (!YT_API_KEY) {
      throw new Error('YouTube API key missing. Set REACT_APP_YT_API_KEY in your environment.');
    }
    const url = new URL('https://youtube.googleapis.com/youtube/v3/search');
    url.searchParams.set('key', YT_API_KEY);
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(pageSize));
    url.searchParams.set('regionCode', YT_REGION);
    
    // Map filters to YouTube API parameters
    if (filters?.sortBy) {
      const orderMap: Record<string, string> = {
        relevance: 'relevance',
        date: 'date',
        views: 'viewCount',
        rating: 'rating'
      };
      url.searchParams.set('order', orderMap[filters.sortBy] || 'relevance');
    }
    
    if (filters?.duration) {
      const durationMap: Record<string, string> = {
        short: 'short',
        medium: 'medium',
        long: 'long'
      };
      url.searchParams.set('videoDuration', durationMap[filters.duration] || 'short');
    }
    
    if (filters?.uploadDate) {
      const now = new Date();
      let publishedAfter: Date;
      
      switch (filters.uploadDate) {
        case 'hour':
          publishedAfter = new Date(now.getTime() - 60 * 60 * 1000);
          break;
        case 'today':
          publishedAfter = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          publishedAfter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          publishedAfter = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          break;
        case 'year':
          publishedAfter = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
          break;
        default:
          publishedAfter = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      }
      url.searchParams.set('publishedAfter', publishedAfter.toISOString());
    }
    
    return url;
  }, [pageSize, filters]);

  const fetchSearchResults = useCallback(async (searchQuery: string, reset: boolean = false) => {
    if (!searchQuery.trim()) {
      setVideos([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const url = new URL(searchUrl.toString());
      url.searchParams.set('q', searchQuery);
      
      if (!reset && nextPageTokenRef.current) {
        url.searchParams.set('pageToken', nextPageTokenRef.current);
      } else {
        url.searchParams.delete('pageToken');
      }

      const bearer = getValidYouTubeAccessToken();
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (bearer) headers.Authorization = `Bearer ${bearer}`;
      
      const res = await fetch(url.toString(), { headers });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`YouTube search error ${res.status}: ${text}`);
      }
      
      const data = await res.json();
      const searchItems: any[] = Array.isArray(data?.items) ? data.items : [];
      
      // Get video IDs from search results
      const videoIds = searchItems
        .map(item => item?.id?.videoId)
        .filter(Boolean)
        .join(',');
      
      if (!videoIds) {
        setVideos([]);
        setHasMore(false);
        return;
      }
      
      // Fetch full video details using the video IDs
      const videoUrl = new URL('https://youtube.googleapis.com/youtube/v3/videos');
      videoUrl.searchParams.set('key', YT_API_KEY);
      videoUrl.searchParams.set('part', 'snippet,contentDetails,statistics');
      videoUrl.searchParams.set('id', videoIds);
      videoUrl.searchParams.set('maxResults', String(pageSize));
      
      const videoRes = await fetch(videoUrl.toString(), { headers });
      if (!videoRes.ok) {
        throw new Error('Failed to fetch video details');
      }
      
      const videoData = await videoRes.json();
      const videoItems: any[] = Array.isArray(videoData?.items) ? videoData.items : [];
      const mapped: Video[] = videoItems.map(mapYouTubeItemToVideo);

      nextPageTokenRef.current = data?.nextPageToken;
      setHasMore(Boolean(data?.nextPageToken));

      if (reset) {
        setVideos(mapped);
      } else {
        setVideos(prev => [...prev, ...mapped]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to search YouTube videos');
    } finally {
      setLoading(false);
    }
  }, [searchUrl, pageSize]);

  useEffect(() => {
    if (query.trim()) {
      nextPageTokenRef.current = undefined;
      fetchSearchResults(query, true);
    } else {
      setVideos([]);
      setHasMore(false);
    }
  }, [query, fetchSearchResults]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && query.trim()) {
      fetchSearchResults(query, false);
    }
  }, [loading, hasMore, query, fetchSearchResults]);

  const refresh = useCallback(() => {
    if (query.trim()) {
      nextPageTokenRef.current = undefined;
      fetchSearchResults(query, true);
    }
  }, [query, fetchSearchResults]);

  return { videos, loading, error, hasMore, loadMore, refresh };
};

// YouTube Data API v3 Category-based video fetching
export interface UseYouTubeCategoryResult {
  videos: Video[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export const useYouTubeCategory = (category: string, pageSize: number = 12): UseYouTubeCategoryResult => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const nextPageTokenRef = useRef<string | undefined>(undefined);

  const categoryUrl = useMemo(() => {
    if (!YT_API_KEY) {
      throw new Error('YouTube API key missing. Set REACT_APP_YT_API_KEY in your environment.');
    }
    const url = new URL('https://youtube.googleapis.com/youtube/v3/videos');
    url.searchParams.set('key', YT_API_KEY);
    url.searchParams.set('part', 'snippet,contentDetails,statistics');
    url.searchParams.set('chart', 'mostPopular');
    url.searchParams.set('regionCode', YT_REGION);
    url.searchParams.set('type', 'video');
    url.searchParams.set('maxResults', String(pageSize));
    
    // Map category names to YouTube category IDs
    const categoryMap: Record<string, string> = {
      music: '10',
      gaming: '20',
      entertainment: '24',
      news: '25',
      sports: '17',
      education: '27',
      science: '28',
      technology: '28',
      travel: '19',
      food: '26',
      fashion: '26',
      beauty: '26',
      comedy: '23',
      animation: '1'
    };
    
    if (category !== 'all' && categoryMap[category]) {
      url.searchParams.set('videoCategoryId', categoryMap[category]);
    }
    
    return url;
  }, [category, pageSize]);

  const fetchCategoryVideos = useCallback(async (reset: boolean = false) => {
    try {
      setLoading(true);
      setError(null);

      const url = new URL(categoryUrl.toString());
      if (!reset && nextPageTokenRef.current) {
        url.searchParams.set('pageToken', nextPageTokenRef.current);
      } else {
        url.searchParams.delete('pageToken');
      }

      const bearer = getValidYouTubeAccessToken();
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (bearer) headers.Authorization = `Bearer ${bearer}`;
      
      const res = await fetch(url.toString(), { headers });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`YouTube category error ${res.status}: ${text}`);
      }
      
      const data = await res.json();
      const items: any[] = Array.isArray(data?.items) ? data.items : [];
      const mapped: Video[] = items.map(mapYouTubeItemToVideo);

      nextPageTokenRef.current = data?.nextPageToken;
      setHasMore(Boolean(data?.nextPageToken));

      if (reset) {
        setVideos(mapped);
      } else {
        setVideos(prev => [...prev, ...mapped]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch category videos');
    } finally {
      setLoading(false);
    }
  }, [categoryUrl]);

  useEffect(() => {
    nextPageTokenRef.current = undefined;
    fetchCategoryVideos(true);
  }, [fetchCategoryVideos]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchCategoryVideos(false);
    }
  }, [loading, hasMore, fetchCategoryVideos]);

  const refresh = useCallback(() => {
    nextPageTokenRef.current = undefined;
    fetchCategoryVideos(true);
  }, [fetchCategoryVideos]);

  return { videos, loading, error, hasMore, loadMore, refresh };
};


