import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import VideoGrid from '../components/video/VideoGrid';
import { useYouTubeMostPopular } from '../hooks/useYouTubeVideos';

const Trending: React.FC = () => {
  const { videos, loading, error, hasMore, loadMore } = useYouTubeMostPopular();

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

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ height: '100%' }}
    >
      <Box sx={{ p: { xs: 1, sm: 2 } }}>
        {/* Header */}
        <motion.div variants={itemVariants}>
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                mb: 2,
                background: 'linear-gradient(45deg, #ff0000, #cc0000)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Trending
            </Typography>
            
            <Chip
              label={`${videos.length} trending videos`}
              variant="outlined"
              size="small"
              sx={{
                borderColor: 'primary.main',
                color: 'primary.main',
                fontWeight: 500,
              }}
            />
          </Box>
        </motion.div>

        {/* Content */}
        <motion.div variants={itemVariants}>
          <VideoGrid
            videos={videos}
            loading={loading}
            error={error}
            hasMore={hasMore}
            onLoadMore={loadMore}
            emptyMessage="No trending videos found"
          />
        </motion.div>
      </Box>
    </motion.div>
  );
};

export default Trending;
