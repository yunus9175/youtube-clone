import { useState, useEffect, useCallback } from 'react';
import { Video, PaginatedResponse, SearchFilters } from '../types';
import { videoService } from '../services/videoService';

export const useVideos = (category?: string, page: number = 1, limit: number = 12) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [total, setTotal] = useState<number>(0);

  const fetchVideos = useCallback(async (pageNum: number, reset: boolean = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response: PaginatedResponse<Video> = await videoService.getVideos(pageNum, limit, category);
      
      if (reset) {
        setVideos(response.data);
      } else {
        setVideos(prev => [...prev, ...response.data]);
      }
      
      setHasMore(response.hasMore);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  }, [category, limit]);

  useEffect(() => {
    fetchVideos(1, true);
  }, [fetchVideos]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchVideos(page + 1, false);
    }
  }, [loading, hasMore, page, fetchVideos]);

  const refresh = useCallback(() => {
    fetchVideos(1, true);
  }, [fetchVideos]);

  return {
    videos,
    loading,
    error,
    hasMore,
    total,
    loadMore,
    refresh,
  };
};

export const useTrendingVideos = (page: number = 1, limit: number = 12) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const fetchTrendingVideos = useCallback(async (pageNum: number, reset: boolean = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const response: PaginatedResponse<Video> = await videoService.getTrendingVideos(pageNum, limit);
      
      if (reset) {
        setVideos(response.data);
      } else {
        setVideos(prev => [...prev, ...response.data]);
      }
      
      setHasMore(response.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trending videos');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchTrendingVideos(1, true);
  }, [fetchTrendingVideos]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchTrendingVideos(page + 1, false);
    }
  }, [loading, hasMore, page, fetchTrendingVideos]);

  return {
    videos,
    loading,
    error,
    hasMore,
    loadMore,
  };
};

export const useSearchVideos = (query: string, filters: SearchFilters, page: number = 1, limit: number = 12) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const searchVideos = useCallback(async (searchQuery: string, searchFilters: SearchFilters, pageNum: number, reset: boolean = false) => {
    if (!searchQuery.trim()) {
      setVideos([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response: PaginatedResponse<Video> = await videoService.searchVideos(searchQuery, searchFilters, pageNum, limit);
      
      if (reset) {
        setVideos(response.data);
      } else {
        setVideos(prev => [...prev, ...response.data]);
      }
      
      setHasMore(response.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search videos');
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    searchVideos(query, filters, 1, true);
  }, [query, filters, searchVideos]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && query.trim()) {
      searchVideos(query, filters, page + 1, false);
    }
  }, [loading, hasMore, page, query, filters, searchVideos]);

  return {
    videos,
    loading,
    error,
    hasMore,
    loadMore,
  };
};
