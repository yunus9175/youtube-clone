import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip
} from '@mui/material';
import {
  
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Video } from '../../types';
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext';


interface VideoCardProps {
  video: Video;
  variant?: 'default' | 'compact' | 'large';
  showChannel?: boolean;
}

const VideoCard: React.FC<VideoCardProps> = ({ 
  video, 
  variant = 'default', 
  showChannel = true 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const navigate = useNavigate();
  const { isDark } = useCustomTheme();

  const handleVideoClick = () => {
    navigate(`/video/${video.id}`);
  };

  const handleChannelClick = (event: React.MouseEvent) => {
    event.stopPropagation();
    navigate(`/channel/${video.channel.id}`);
  };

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

  const getCardStyles = () => {
    switch (variant) {
      case 'compact':
        return {
          display: 'flex',
          flexDirection: 'row' as const,
          maxHeight: 100,
          '& .MuiCardMedia-root': {
            width: 180,
            height: 100,
            flexShrink: 0,
          },
          '& .MuiCardContent-root': {
            padding: 1,
            flex: 1,
          },
        };
      case 'large':
        return {
          display: 'flex',
          flexDirection: 'column' as const,
          height: '100%',
          '& .MuiCardMedia-root': {
            height: 200,
          },
        };
      default:
        return {
          display: 'flex',
          flexDirection: 'column' as const,
          height: '100%',
          '& .MuiCardMedia-root': {
            height: variant === 'default' ? 180 : 100,
          },
        };
    }
  };

  const getContentMinHeight = () => {
    if (variant === 'compact') return 80;
    if (variant === 'large') return showChannel ? 140 : 120;
    return showChannel ? 120 : 100;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        onClick={handleVideoClick}
        sx={{
          cursor: 'pointer',
          backgroundColor: isDark ? '#272727' : '#ffffff',
          border: `1px solid ${isDark ? '#3f3f3f' : '#e0e0e0'}`,
          borderRadius: 2,
          overflow: 'hidden',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: isDark 
              ? '0 8px 25px rgba(0, 0, 0, 0.3)' 
              : '0 8px 25px rgba(0, 0, 0, 0.15)',
          },
          ...getCardStyles(),
        }}
      >
        {/* Thumbnail */}
        <Box sx={{ position: 'relative' }}>
          <CardMedia
            component="img"
            image={video.thumbnail}
            alt={video.title}
            onLoad={() => setImageLoaded(true)}
            sx={{
              opacity: imageLoaded ? 1 : 0,
              transition: 'opacity 0.3s ease',
              objectFit: 'cover',
            }}
          />
          
          {/* Duration Badge */}
          <Chip
            label={video.duration}
            size="small"
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: 500,
            }}
          />

          {/* Loading Placeholder */}
          {!imageLoaded && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: isDark ? '#3f3f3f' : '#f0f0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Loading...
              </Typography>
            </Box>
          )}
        </Box>

        {/* Content */}
        <CardContent sx={{ p: variant === 'compact' ? 1 : 2, display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
          <Box sx={{ display: 'flex', gap: 1, minHeight: getContentMinHeight(), flexGrow: 1 }}>
            {showChannel && variant !== 'compact' && (
              <Avatar
                src={video.channel.avatar}
                alt={video.channel.name}
                sx={{ width: 36, height: 36, flexShrink: 0 }}
                onClick={handleChannelClick}
              />
            )}
            
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Title */}
              <Typography
                variant={variant === 'large' ? 'h6' : 'subtitle1'}
                component="h3"
                sx={{
                  fontWeight: 600,
                  color: isDark ? '#ffffff' : '#000000',
                  display: '-webkit-box',
                  WebkitLineClamp: variant === 'compact' ? 2 : 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  lineHeight: 1.3,
                  mb: 0.5,
                }}
              >
                {video.title}
              </Typography>

              {/* Channel Name */}
              {showChannel && (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  onClick={handleChannelClick}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      color: isDark ? '#ffffff' : '#000000',
                    },
                    mb: 0.5,
                  }}
                >
                  {video.channel.name}
                </Typography>
              )}

              {/* Views and Time */}
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontSize: '0.8rem' }}
              >
                {formatViews(video.views)} • {formatTimeAgo(video.publishedAt)}
              </Typography>

              {/* Compact variant channel info */}
              {variant === 'compact' && showChannel && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Avatar
                    src={video.channel.avatar}
                    alt={video.channel.name}
                    sx={{ width: 24, height: 24 }}
                    onClick={handleChannelClick}
                  />
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    onClick={handleChannelClick}
                    sx={{
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      '&:hover': {
                        color: isDark ? '#ffffff' : '#000000',
                      },
                    }}
                  >
                    {video.channel.name}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Menu removed as requested */}
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default VideoCard;
