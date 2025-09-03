import React from 'react';
import {
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  Avatar,
  Divider
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Share as ShareIcon,
  PlaylistAdd as PlaylistAddIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { Video } from '../../types';
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

interface VideoPlayerProps {
  video: Video;
  onLike?: () => void;
  onDislike?: () => void;
  onSubscribe?: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  onLike,
  onDislike,
  onSubscribe
}) => {
  const [isSubscribed, setIsSubscribed] = React.useState(false);
  const { isDark } = useCustomTheme();
  const { isAuthenticated } = useAuth();

  const formatViews = (views: number): string => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K views`;
    }
    return `${views} views`;
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  };

  return (
    <Box sx={{ width: '100%', maxWidth: '100%' }}>
      {/* Video Player */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          backgroundColor: '#000',
          borderRadius: 2,
          overflow: 'hidden',
          aspectRatio: '16/9',
        }}
      >
        <iframe
          title={video.title}
          src={`https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          style={{
            border: 0,
            width: '100%',
            height: '100%',
          }}
        />
      </Box>

      {/* Video Info */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
          {video.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">
            {formatViews(video.views)} views • {formatTimeAgo(video.publishedAt)}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {video.tags.slice(0, 3).map((tag) => (
              <Chip
                key={tag}
                label={tag}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
            ))}
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Button
            startIcon={<ThumbUpIcon />}
            variant={video.isLiked ? 'contained' : 'outlined'}
            onClick={onLike}
            disabled={!isAuthenticated}
            sx={{ borderRadius: 2 }}
          >
            {video.likes}
          </Button>

          <Button
            startIcon={<ThumbDownIcon />}
            variant={video.isDisliked ? 'contained' : 'outlined'}
            onClick={onDislike}
            disabled={!isAuthenticated}
            sx={{ borderRadius: 2 }}
          >
            {video.dislikes}
          </Button>

          <Button
            startIcon={<ShareIcon />}
            variant="outlined"
            sx={{ borderRadius: 2 }}
          >
            Share
          </Button>

          {isAuthenticated && (
            <Button
              startIcon={<PlaylistAddIcon />}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Save
            </Button>
          )}

          <IconButton>
            <MoreVertIcon />
          </IconButton>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Channel Info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar
            src={video.channel.avatar}
            alt={video.channel.name}
            sx={{ width: 48, height: 48 }}
          />
          
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {video.channel.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {video.channel.subscribersCount.toLocaleString()} subscribers
            </Typography>
          </Box>

          {isAuthenticated && (
            <Button
              variant={isSubscribed ? 'outlined' : 'contained'}
              onClick={() => {
                setIsSubscribed(!isSubscribed);
                onSubscribe?.();
              }}
              sx={{ borderRadius: 2 }}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </Button>
          )}
        </Box>

        {/* Description */}
        <Box
          sx={{
            backgroundColor: isDark ? '#272727' : '#f5f5f5',
            borderRadius: 2,
            p: 2,
          }}
        >
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {video.description}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default VideoPlayer;
