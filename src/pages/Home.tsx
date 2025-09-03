import React from 'react';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import VideoGrid from '../components/video/VideoGrid';
import { useYouTubeMostPopular } from '../hooks/useYouTubeVideos';

const Home: React.FC = () => {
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
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 3,
              background: 'linear-gradient(45deg, #ff0000, #cc0000)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Welcome to YouTube Clone
          </Typography>
        </motion.div>

        {/* Content - Most Popular Videos */}
        <motion.div variants={itemVariants}>
          <VideoGrid
            videos={videos}
            loading={loading}
            error={error}
            hasMore={hasMore}
            onLoadMore={loadMore}
            emptyMessage="No videos found"
          />
        </motion.div>
      </Box>
    </motion.div>
  );
};

export default Home;
