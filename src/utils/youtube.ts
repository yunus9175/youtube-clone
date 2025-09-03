// import types and define helpers for YouTube Data API mappings
import { Video } from '../types';

export const parseISODurationToHMS = (isoDuration: string): string => {
  // Example: PT1H2M10S, PT15M, PT50S
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = isoDuration.match(regex);
  if (!matches) return '0:00';
  const hours = parseInt(matches[1] || '0', 10);
  const minutes = parseInt(matches[2] || '0', 10);
  const seconds = parseInt(matches[3] || '0', 10);

  const paddedMinutes = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes);
  const paddedSeconds = String(seconds).padStart(2, '0');

  return hours > 0 ? `${hours}:${paddedMinutes}:${paddedSeconds}` : `${paddedMinutes}:${paddedSeconds}`;
};

export const formatCount = (value?: number): number => {
  return typeof value === 'number' ? value : 0;
};

export const mapYouTubeItemToVideo = (item: any): Video => {
  const snippet = item.snippet || {};
  const contentDetails = item.contentDetails || {};
  const statistics = item.statistics || {};
  const thumbnails = snippet.thumbnails || {};

  const bestThumb = thumbnails.maxres || thumbnails.standard || thumbnails.high || thumbnails.medium || thumbnails.default;

  return {
    id: item.id?.videoId || item.id,
    title: snippet.title || '',
    description: snippet.description || '',
    thumbnail: bestThumb?.url || '',
    duration: contentDetails.duration ? parseISODurationToHMS(contentDetails.duration) : '',
    views: formatCount(Number(statistics.viewCount)),
    likes: formatCount(Number(statistics.likeCount)),
    dislikes: 0,
    isLiked: false,
    isDisliked: false,
    publishedAt: snippet.publishedAt || new Date().toISOString(),
    channel: {
      id: snippet.channelId || '',
      name: snippet.channelTitle || '',
      avatar: '',
      subscribersCount: 0,
    },
    category: 'all',
    tags: snippet.tags || [],
  };
};

export interface YouTubePaginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  nextPageToken?: string;
}
