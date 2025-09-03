import React from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import VideoGrid from '../components/video/VideoGrid';
import { useYouTubeCategory } from '../hooks/useYouTubeVideos';

const Category: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  
  const { videos, loading, error, hasMore, loadMore } = useYouTubeCategory(categoryId || 'all');

  const categoryLabels: Record<string, string> = {
    music: 'Music',
    gaming: 'Gaming',
    entertainment: 'Entertainment',
    news: 'News',
    sports: 'Sports',
    education: 'Education',
    science: 'Science & Technology',
    technology: 'Technology',
    travel: 'Travel',
    food: 'Food',
    fashion: 'Fashion',
    beauty: 'Beauty',
    comedy: 'Comedy',
    animation: 'Animation'
  };

  const categoryLabel = categoryLabels[categoryId || ''] || 'Category';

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
              {categoryLabel}
            </Typography>
            
            <Chip
              label={`${videos.length} videos`}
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
            emptyMessage={`No ${categoryLabel.toLowerCase()} videos found`}
          />
        </motion.div>
      </Box>
    </motion.div>
  );
};

export default Category;
