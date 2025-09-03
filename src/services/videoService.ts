import { Video, Comment, Playlist, SearchFilters, PaginatedResponse, ApiResponse } from '../types';
import { 
  getMockVideos, 
  getMockVideo, 
  getMockRelatedVideos, 
  searchMockVideos,
  mockComments 
} from '../utils/mockData';
import { mapYouTubeItemToVideo } from '../utils/youtube';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';
const USE_MOCK_DATA = process.env.NODE_ENV === 'development';
const YT_ENABLED = process.env.REACT_APP_YOUTUBE_ENABLED === 'true';
const YT_API_KEY = process.env.REACT_APP_YT_API_KEY || '';

class VideoService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem('token');
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'An error occurred');
    }

    return response.json();
  }

  private async youtubeFetch(path: string, params: Record<string, string | number | undefined>): Promise<any> {
    if (!YT_API_KEY) {
      throw new Error('YouTube API key not configured');
    }
    const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
    url.searchParams.set('key', YT_API_KEY);

    const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`YouTube API error: ${res.status} ${text}`);
    }
    return res.json();
  }

  private toPaginated<T>(items: T[], page: number, limit: number, totalApprox?: number, hasMoreOverride?: boolean): PaginatedResponse<T> {
    const hasMore = typeof hasMoreOverride === 'boolean' ? hasMoreOverride : items.length === limit;
    return {
      data: items,
      total: totalApprox ?? items.length,
      page,
      limit,
      hasMore,
    };
  }

  async getVideos(page: number = 1, limit: number = 12, category?: string): Promise<PaginatedResponse<Video>> {
    if (YT_ENABLED) {
      const pageToken = undefined; // placeholder; we map page->pageToken elsewhere if needed
      const yt = await this.youtubeFetch('videos', {
        part: 'snippet,contentDetails,statistics',
        chart: 'mostPopular',
        maxResults: limit,
        regionCode: 'US',
        pageToken,
        videoCategoryId: undefined,
      });
      const videos: Video[] = (yt.items || []).map(mapYouTubeItemToVideo);
      return this.toPaginated(videos, page, limit, yt.pageInfo?.totalResults, Boolean(yt.nextPageToken));
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const videos = getMockVideos(category, limit);
      return {
        data: videos,
        total: videos.length,
        page,
        limit,
        hasMore: false,
      };
    }

    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(category && { category }),
    });

    const response = await this.request<ApiResponse<PaginatedResponse<Video>>>(`/videos?${params}`);
    return response.data;
  }

  async getVideo(id: string): Promise<Video> {
    if (YT_ENABLED) {
      const yt = await this.youtubeFetch('videos', {
        part: 'snippet,contentDetails,statistics',
        id,
        maxResults: 1,
      });
      const item = (yt.items || [])[0];
      if (!item) throw new Error('Video not found');
      return mapYouTubeItemToVideo(item);
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 300));
      const video = getMockVideo(id);
      if (!video) {
        throw new Error('Video not found');
      }
      return video;
    }

    const response = await this.request<ApiResponse<Video>>(`/videos/${id}`);
    return response.data;
  }

  async getTrendingVideos(page: number = 1, limit: number = 12): Promise<PaginatedResponse<Video>> {
    if (YT_ENABLED) {
      const yt = await this.youtubeFetch('videos', {
        part: 'snippet,contentDetails,statistics',
        chart: 'mostPopular',
        maxResults: limit,
        regionCode: 'US',
      });
      const videos: Video[] = (yt.items || []).map(mapYouTubeItemToVideo);
      return this.toPaginated(videos, page, limit, yt.pageInfo?.totalResults, Boolean(yt.nextPageToken));
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 400));
      const videos = getMockVideos('all', limit).sort((a, b) => b.views - a.views);
      return {
        data: videos,
        total: videos.length,
        page,
        limit,
        hasMore: false,
      };
    }

    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await this.request<ApiResponse<PaginatedResponse<Video>>>(`/videos/trending?${params}`);
    return response.data;
  }

  async searchVideos(query: string, filters: SearchFilters, page: number = 1, limit: number = 12): Promise<PaginatedResponse<Video>> {
    if (YT_ENABLED) {
      const orderMap: Record<string, string> = { relevance: 'relevance', date: 'date', views: 'viewCount', rating: 'rating' };
      const videoDurationMap: Record<string, string> = { short: 'short', medium: 'medium', long: 'long' };

      const yt = await this.youtubeFetch('search', {
        part: 'snippet',
        q: query,
        type: filters.type || 'video',
        maxResults: limit,
        order: orderMap[filters.sortBy] || 'relevance',
        videoDuration: filters.type === 'video' ? videoDurationMap[filters.duration] : undefined,
        publishedAfter: undefined, // could be mapped from uploadDate if desired
      });

      const ids = (yt.items || [])
        .map((i: any) => i?.id?.videoId)
        .filter(Boolean)
        .join(',');

      if (!ids) {
        return this.toPaginated([], page, limit, 0, false);
      }

      const details = await this.youtubeFetch('videos', {
        part: 'snippet,contentDetails,statistics',
        id: ids,
        maxResults: limit,
      });

      const videos: Video[] = (details.items || []).map(mapYouTubeItemToVideo);
      return this.toPaginated(videos, page, limit, yt.pageInfo?.totalResults, Boolean(yt.nextPageToken));
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 600));
      const videos = searchMockVideos(query, limit);
      return {
        data: videos,
        total: videos.length,
        page,
        limit,
        hasMore: false,
      };
    }

    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      limit: limit.toString(),
      ...filters,
    });

    const response = await this.request<ApiResponse<PaginatedResponse<Video>>>(`/videos/search?${params}`);
    return response.data;
  }

  async getRelatedVideos(videoId: string, limit: number = 10): Promise<Video[]> {
    if (YT_ENABLED) {
      const yt = await this.youtubeFetch('search', {
        part: 'snippet',
        relatedToVideoId: videoId,
        type: 'video',
        maxResults: limit,
      });

      const ids = (yt.items || [])
        .map((i: any) => i?.id?.videoId)
        .filter(Boolean)
        .join(',');

      if (!ids) return [];

      const details = await this.youtubeFetch('videos', {
        part: 'snippet,contentDetails,statistics',
        id: ids,
        maxResults: limit,
      });

      return (details.items || []).map(mapYouTubeItemToVideo);
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return getMockRelatedVideos(videoId, limit);
    }

    const params = new URLSearchParams({
      limit: limit.toString(),
    });

    const response = await this.request<ApiResponse<Video[]>>(`/videos/${videoId}/related?${params}`);
    return response.data;
  }

  async getVideoComments(videoId: string, page: number = 1, limit: number = 20): Promise<PaginatedResponse<Comment>> {
    if (YT_ENABLED) {
      const pageToken = undefined; // simple pagination mapping can be added later
      const yt = await this.youtubeFetch('commentThreads', {
        part: 'snippet,replies',
        videoId,
        maxResults: Math.min(limit, 100),
        order: 'relevance',
        pageToken,
      });

      const mapped: Comment[] = (yt.items || []).map((item: any) => {
        const top = item?.snippet?.topLevelComment?.snippet || {};
        return {
          id: item?.id,
          text: top.textDisplay || '',
          likes: Number(top.likeCount) || 0,
          dislikes: 0,
          isLiked: false,
          isDisliked: false,
          publishedAt: top.publishedAt || new Date().toISOString(),
          author: {
            id: top.authorChannelId?.value || '',
            name: top.authorDisplayName || 'Unknown',
            avatar: top.authorProfileImageUrl || '',
          },
          replies: (item?.replies?.comments || []).map((r: any) => {
            const rs = r?.snippet || {};
            return {
              id: r?.id,
              text: rs.textDisplay || '',
              likes: Number(rs.likeCount) || 0,
              dislikes: 0,
              isLiked: false,
              isDisliked: false,
              publishedAt: rs.publishedAt || new Date().toISOString(),
              author: {
                id: rs.authorChannelId?.value || '',
                name: rs.authorDisplayName || 'Unknown',
                avatar: rs.authorProfileImageUrl || '',
              },
            };
          }),
        };
      });

      return {
        data: mapped,
        total: yt.pageInfo?.totalResults || mapped.length,
        page,
        limit,
        hasMore: Boolean(yt.nextPageToken),
      };
    }

    if (USE_MOCK_DATA) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return {
        data: mockComments,
        total: mockComments.length,
        page,
        limit,
        hasMore: false,
      };
    }

    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await this.request<ApiResponse<PaginatedResponse<Comment>>>(`/videos/${videoId}/comments?${params}`);
    return response.data;
  }

  async addComment(videoId: string, text: string): Promise<Comment> {
    const response = await this.request<ApiResponse<Comment>>(`/videos/${videoId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });

    return response.data;
  }

  async likeVideo(videoId: string): Promise<void> {
    await this.request(`/videos/${videoId}/like`, {
      method: 'POST',
    });
  }

  async dislikeVideo(videoId: string): Promise<void> {
    await this.request(`/videos/${videoId}/dislike`, {
      method: 'POST',
    });
  }

  async likeComment(commentId: string): Promise<void> {
    await this.request(`/comments/${commentId}/like`, {
      method: 'POST',
    });
  }

  async dislikeComment(commentId: string): Promise<void> {
    await this.request(`/comments/${commentId}/dislike`, {
      method: 'POST',
    });
  }

  async getPlaylists(userId?: string): Promise<Playlist[]> {
    const endpoint = userId ? `/users/${userId}/playlists` : '/playlists';
    const response = await this.request<ApiResponse<Playlist[]>>(endpoint);
    return response.data;
  }

  async createPlaylist(title: string, description: string, isPublic: boolean = true): Promise<Playlist> {
    const response = await this.request<ApiResponse<Playlist>>('/playlists', {
      method: 'POST',
      body: JSON.stringify({ title, description, isPublic }),
    });

    return response.data;
  }

  async addVideoToPlaylist(playlistId: string, videoId: string): Promise<void> {
    await this.request(`/playlists/${playlistId}/videos`, {
      method: 'POST',
      body: JSON.stringify({ videoId }),
    });
  }

  async removeVideoFromPlaylist(playlistId: string, videoId: string): Promise<void> {
    await this.request(`/playlists/${playlistId}/videos/${videoId}`, {
      method: 'DELETE',
    });
  }
}

export const videoService = new VideoService();
