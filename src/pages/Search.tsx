import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from '@mui/material';
import { Search as SearchIcon, FilterList as FilterIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import VideoGrid from '../components/video/VideoGrid';
import { useYouTubeSearch } from '../hooks/useYouTubeVideos';
import { SearchFilters } from '../types';

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'video',
    duration: 'short',
    sortBy: 'relevance',
    uploadDate: 'hour',
  });
  const [showFilters, setShowFilters] = useState(false);

  const { videos, loading, error, hasMore, loadMore } = useYouTubeSearch(query, filters);

  useEffect(() => {
    const searchQuery = searchParams.get('q');
    if (searchQuery) {
      setQuery(searchQuery);
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      type: 'video',
      duration: 'short',
      sortBy: 'relevance',
      uploadDate: 'hour',
    });
  };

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
        {/* Search Header */}
        <motion.div variants={itemVariants}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
              Search Results
            </Typography>
            
            {/* Search Bar */}
            <Box component="form" onSubmit={handleSearch} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                placeholder="Search videos, channels, playlists..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& .MuiOutlinedInput-input': {
                      '&:focus': {
                      outline: 'none !important',
                      boxShadow: 'none !important',
                      borderColor: 'transparent !important',
                      },
                    },
                  },
                }}
              />
            </Box>

            {/* Filter Toggle */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Chip
                icon={<FilterIcon />}
                label="Filters"
                clickable
                onClick={() => setShowFilters(!showFilters)}
                variant={showFilters ? 'filled' : 'outlined'}
                color="primary"
              />
              
              {showFilters && (
                <Chip
                  label="Clear"
                  clickable
                  onClick={clearFilters}
                  variant="outlined"
                  size="small"
                />
              )}
            </Box>

            {/* Filters */}
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'repeat(2, 1fr)',
                      md: 'repeat(4, 1fr)',
                    },
                    gap: 2,
                    p: 2,
                    backgroundColor: 'background.paper',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    mb: 2,
                  }}
                >
                  <FormControl size="small">
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={filters.type}
                      label="Type"
                      onChange={(e) => handleFilterChange('type', e.target.value)}
                    >
                      <MenuItem value="video">Video</MenuItem>
                      <MenuItem value="channel">Channel</MenuItem>
                      <MenuItem value="playlist">Playlist</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small">
                    <InputLabel>Duration</InputLabel>
                    <Select
                      value={filters.duration}
                      label="Duration"
                      onChange={(e) => handleFilterChange('duration', e.target.value)}
                    >
                      <MenuItem value="short">Under 4 minutes</MenuItem>
                      <MenuItem value="medium">4-20 minutes</MenuItem>
                      <MenuItem value="long">Over 20 minutes</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small">
                    <InputLabel>Sort by</InputLabel>
                    <Select
                      value={filters.sortBy}
                      label="Sort by"
                      onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    >
                      <MenuItem value="relevance">Relevance</MenuItem>
                      <MenuItem value="date">Upload date</MenuItem>
                      <MenuItem value="views">View count</MenuItem>
                      <MenuItem value="rating">Rating</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small">
                    <InputLabel>Upload date</InputLabel>
                    <Select
                      value={filters.uploadDate}
                      label="Upload date"
                      onChange={(e) => handleFilterChange('uploadDate', e.target.value)}
                    >
                      <MenuItem value="hour">Last hour</MenuItem>
                      <MenuItem value="today">Today</MenuItem>
                      <MenuItem value="week">This week</MenuItem>
                      <MenuItem value="month">This month</MenuItem>
                      <MenuItem value="year">This year</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </motion.div>
            )}
          </Box>
        </motion.div>

        {/* Search Results */}
        <motion.div variants={itemVariants}>
          {query && (
            <Typography variant="h6" sx={{ mb: 2, color: 'text.secondary' }}>
              Results for "{query}"
            </Typography>
          )}
          
          <VideoGrid
            videos={videos}
            loading={loading}
            error={error}
            hasMore={hasMore}
            onLoadMore={loadMore}
            emptyMessage={query ? `No results found for "${query}"` : 'Enter a search term to find videos'}
          />
        </motion.div>
      </Box>
    </motion.div>
  );
};

export default Search;
