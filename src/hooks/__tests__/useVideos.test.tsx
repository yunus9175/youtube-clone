import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useVideos, useTrendingVideos, useSearchVideos } from '../useVideos';
import { videoService } from '../../services/videoService';
import { mockVideos } from '../../utils/mockData';

// Mock the video service
jest.mock('../../services/videoService');
const mockedVideoService = videoService as jest.Mocked<typeof videoService>;

// Create a test query client
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={createTestQueryClient()}>
    {children}
  </QueryClientProvider>
);

describe('useVideos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch videos successfully', async () => {
    const mockResponse = {
      data: mockVideos,
      total: mockVideos.length,
      page: 1,
      limit: 12,
      hasMore: false,
    };

    mockedVideoService.getVideos.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useVideos(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual(mockVideos);
    expect(result.current.error).toBeNull();
    expect(result.current.hasMore).toBe(false);
  });

  it('should handle fetch error', async () => {
    const errorMessage = 'Failed to fetch videos';
    mockedVideoService.getVideos.mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useVideos(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual([]);
    expect(result.current.error).toBe(errorMessage);
  });

  it('should load more videos when loadMore is called', async () => {
    const initialResponse = {
      data: mockVideos.slice(0, 6),
      total: mockVideos.length,
      page: 1,
      limit: 12,
      hasMore: true,
    };

    const moreResponse = {
      data: mockVideos.slice(6, 12),
      total: mockVideos.length,
      page: 2,
      limit: 12,
      hasMore: false,
    };

    mockedVideoService.getVideos
      .mockResolvedValueOnce(initialResponse)
      .mockResolvedValueOnce(moreResponse);

    const { result } = renderHook(() => useVideos(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual(mockVideos.slice(0, 6));
    expect(result.current.hasMore).toBe(true);

    result.current.loadMore();

    await waitFor(() => {
      expect(result.current.videos).toEqual(mockVideos.slice(0, 12));
    });

    expect(result.current.hasMore).toBe(false);
  });
});

describe('useTrendingVideos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch trending videos successfully', async () => {
    const mockResponse = {
      data: mockVideos,
      total: mockVideos.length,
      page: 1,
      limit: 12,
      hasMore: false,
    };

    mockedVideoService.getTrendingVideos.mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useTrendingVideos(), { wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual(mockVideos);
    expect(result.current.error).toBeNull();
  });
});

describe('useSearchVideos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should search videos successfully', async () => {
    const searchQuery = 'react tutorial';
    const filters = {
      type: 'video' as const,
      duration: 'short' as const,
      sortBy: 'relevance' as const,
      uploadDate: 'hour' as const,
    };

    const mockResponse = {
      data: mockVideos.filter(video => 
        video.title.toLowerCase().includes('react')
      ),
      total: 1,
      page: 1,
      limit: 12,
      hasMore: false,
    };

    mockedVideoService.searchVideos.mockResolvedValue(mockResponse);

    const { result } = renderHook(
      () => useSearchVideos(searchQuery, filters),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual(mockResponse.data);
    expect(result.current.error).toBeNull();
  });

  it('should not search when query is empty', async () => {
    const { result } = renderHook(
      () => useSearchVideos('', {
        type: 'video',
        duration: 'short',
        sortBy: 'relevance',
        uploadDate: 'hour',
      }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.videos).toEqual([]);
    expect(mockedVideoService.searchVideos).not.toHaveBeenCalled();
  });
});
