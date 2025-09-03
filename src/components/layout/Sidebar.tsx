import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  useMediaQuery,
  useTheme,
  Collapse
} from '@mui/material';
import {
  Home as HomeIcon,
  TrendingUp as TrendingIcon,
  Subscriptions as SubscriptionsIcon,
  VideoLibrary as LibraryIcon,
  History as HistoryIcon,
  WatchLater as WatchLaterIcon,
  ThumbUp as LikedIcon,
  ExpandLess,
  ExpandMore,
  MusicNote as MusicIcon,
  Sports as SportsIcon,
  School as EducationIcon,
  Science as ScienceIcon,
  Computer as TechIcon,
  TravelExplore as TravelIcon,
  Restaurant as FoodIcon,
  Checkroom as FashionIcon,
  Face as BeautyIcon,
  EmojiEmotions as ComedyIcon,
  Animation as AnimationIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { SidebarItem, VideoCategory } from '../../types';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const [expandedCategories, setExpandedCategories] = React.useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isDark } = useCustomTheme();
  const { isAuthenticated } = useAuth();

  const drawerWidth = 240;

  const mainItems: SidebarItem[] = [
    { id: 'home', label: 'Home', icon: HomeIcon, path: '/' },
    { id: 'trending', label: 'Trending', icon: TrendingIcon, path: '/trending' },
    { id: 'subscriptions', label: 'Subscriptions', icon: SubscriptionsIcon, path: '/subscriptions' },
  ];

  const libraryItems: SidebarItem[] = [
    { id: 'library', label: 'Library', icon: LibraryIcon, path: '/library' },
    { id: 'history', label: 'History', icon: HistoryIcon, path: '/history' },
    { id: 'watch-later', label: 'Watch later', icon: WatchLaterIcon, path: '/watch-later' },
    { id: 'liked', label: 'Liked videos', icon: LikedIcon, path: '/liked' },
  ];

  const categories: { id: VideoCategory; label: string; icon: React.ComponentType }[] = [
    { id: 'music', label: 'Music', icon: MusicIcon },
    { id: 'sports', label: 'Sports', icon: SportsIcon },
    { id: 'education', label: 'Education', icon: EducationIcon },
    { id: 'science', label: 'Science & Technology', icon: ScienceIcon },
    { id: 'technology', label: 'Technology', icon: TechIcon },
    { id: 'travel', label: 'Travel', icon: TravelIcon },
    { id: 'food', label: 'Food', icon: FoodIcon },
    { id: 'fashion', label: 'Fashion', icon: FashionIcon },
    { id: 'beauty', label: 'Beauty', icon: BeautyIcon },
    { id: 'comedy', label: 'Comedy', icon: ComedyIcon },
    { id: 'animation', label: 'Animation', icon: AnimationIcon },
  ];

  const handleItemClick = (path: string) => {
    navigate(path);
    if (isMobile) {
      onClose();
    }
  };

  const handleCategoryClick = (category: VideoCategory) => {
    navigate(`/category/${category}`);
    if (isMobile) {
      onClose();
    }
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const renderListItem = (item: SidebarItem, index: number) => (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <ListItem disablePadding>
        <ListItemButton
          onClick={() => handleItemClick(item.path)}
          selected={isActive(item.path)}
          sx={{
            borderRadius: '0 25px 25px 0',
            mx: 1,
            '&.Mui-selected': {
              backgroundColor: isDark ? '#3f3f3f' : '#f0f0f0',
              '&:hover': {
                backgroundColor: isDark ? '#4f4f4f' : '#e0e0e0',
              },
            },
            '&:hover': {
              backgroundColor: isDark ? '#2f2f2f' : '#f5f5f5',
            },
          }}
        >
          <ListItemIcon
            sx={{
              color: isActive(item.path) 
                ? (isDark ? '#ffffff' : '#000000')
                : (isDark ? '#aaaaaa' : '#666666'),
              minWidth: 40,
            }}
          >
            <item.icon />
          </ListItemIcon>
          <ListItemText
            primary={item.label}
            sx={{
              '& .MuiListItemText-primary': {
                color: isActive(item.path) 
                  ? (isDark ? '#ffffff' : '#000000')
                  : (isDark ? '#aaaaaa' : '#666666'),
                fontWeight: isActive(item.path) ? 600 : 400,
              },
            }}
          />
        </ListItemButton>
      </ListItem>
    </motion.div>
  );

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Main Navigation */}
      <List sx={{ pt: 2 }}>
        {mainItems.map((item, index) => renderListItem(item, index))}
      </List>

      <Divider sx={{ my: 1, borderColor: isDark ? '#3f3f3f' : '#e0e0e0' }} />

      {/* Library Section */}
      {isAuthenticated && (
        <>
          <List>
            {libraryItems.map((item, index) => renderListItem(item, index))}
          </List>
          <Divider sx={{ my: 1, borderColor: isDark ? '#3f3f3f' : '#e0e0e0' }} />
        </>
      )}

      {/* Categories Section */}
      <List>
        <ListItem disablePadding>
          <ListItemButton
            onClick={() => setExpandedCategories(!expandedCategories)}
            sx={{
              borderRadius: '0 25px 25px 0',
              mx: 1,
              '&:hover': {
                backgroundColor: isDark ? '#2f2f2f' : '#f5f5f5',
              },
            }}
          >
            <ListItemText
              primary={
                <Typography
                  sx={{
                    color: isDark ? '#aaaaaa' : '#666666',
                    fontWeight: 500,
                    fontSize: '0.9rem',
                  }}
                >
                  Categories
                </Typography>
              }
            />
            {expandedCategories ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
        </ListItem>

        <Collapse in={expandedCategories} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleCategoryClick(category.id)}
                    selected={location.pathname === `/category/${category.id}`}
                    sx={{
                      borderRadius: '0 25px 25px 0',
                      mx: 1,
                      pl: 4,
                      '&.Mui-selected': {
                        backgroundColor: isDark ? '#3f3f3f' : '#f0f0f0',
                        '&:hover': {
                          backgroundColor: isDark ? '#4f4f4f' : '#e0e0e0',
                        },
                      },
                      '&:hover': {
                        backgroundColor: isDark ? '#2f2f2f' : '#f5f5f5',
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: location.pathname === `/category/${category.id}` 
                          ? (isDark ? '#ffffff' : '#000000')
                          : (isDark ? '#aaaaaa' : '#666666'),
                        minWidth: 40,
                      }}
                    >
                      <category.icon />
                    </ListItemIcon>
                    <ListItemText
                      primary={category.label}
                      sx={{
                        '& .MuiListItemText-primary': {
                          color: location.pathname === `/category/${category.id}` 
                            ? (isDark ? '#ffffff' : '#000000')
                            : (isDark ? '#aaaaaa' : '#666666'),
                          fontWeight: location.pathname === `/category/${category.id}` ? 600 : 400,
                          fontSize: '0.9rem',
                        },
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              </motion.div>
            ))}
          </List>
        </Collapse>
      </List>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'persistent'}
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: isDark ? '#0f0f0f' : '#ffffff',
          borderRight: `1px solid ${isDark ? '#272727' : '#e0e0e0'}`,
          top: 64, // Height of the header
          height: 'calc(100vh - 64px)',
        },
      }}
      ModalProps={{
        keepMounted: true, // Better open performance on mobile
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export default Sidebar;
