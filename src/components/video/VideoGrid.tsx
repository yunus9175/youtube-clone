import React from 'react';
import { Box, Typography, CircularProgress, Alert, Button } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

import VideoCard from './VideoCard';
import { Video } from '../../types';

interface VideoGridProps {
  videos: Video[];
  loading?: boolean;
  error?: string | null;
  hasMore?: boolean;
  onLoadMore?: () => void;
  variant?: 'default' | 'compact' | 'large';
  showChannel?: boolean;
  emptyMessage?: string;
}

const VideoGrid: React.FC<VideoGridProps> = ({
  videos,
  loading = false,
  error = null,
  hasMore = false,
  onLoadMore,
  variant = 'default',
  showChannel = true,
  emptyMessage = 'No videos found',
}) => {





  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Alert severity="error" sx={{ maxWidth: 600 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!loading && videos.length === 0) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 4 }}>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
          {emptyMessage}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Try adjusting your search or browse different categories
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 2 } }}>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(12, 1fr)',
              sm: 'repeat(12, 1fr)',
              md: 'repeat(12, 1fr)',
              lg: 'repeat(12, 1fr)',
              xl: 'repeat(12, 1fr)',
            },
            gap: 2,
          }}
        >
          <AnimatePresence>
            {videos.map((video, index) => (
              <Box
                key={video.id}
                sx={{
                  gridColumn: {
                    xs: 'span 12',
                    sm: 'span 6',
                    md: 'span 4',
                    lg: 'span 4',
                    xl: 'span 3',
                  },
                  display: 'flex',
                  height: '100%',
                }}
              >
                <motion.div
                  variants={itemVariants}
                  layout
                  layoutId={video.id}
                >
                  <Box sx={{ height: '100%', display: 'flex' }}>
                    <VideoCard
                      video={video}
                      variant={variant}
                      showChannel={showChannel}
                    />
                  </Box>
                </motion.div>
              </Box>
            ))}
          </AnimatePresence>
        </Box>
      </motion.div>

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Load More Button */}
      {hasMore && !loading && onLoadMore && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
          <Button
            variant="outlined"
            onClick={onLoadMore}
            sx={{
              minWidth: 120,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 500,
            }}
          >
            Load More
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default VideoGrid;
