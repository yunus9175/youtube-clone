import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  AppBar, 
  Toolbar, 
  IconButton, 
  TextField, 
  InputAdornment, 
  Avatar, 
  Menu, 
  MenuItem, 
  Box,
  Typography,
  Badge,
  useMediaQuery,
  useTheme,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ClickAwayListener
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  Search as SearchIcon, 
  Mic as MicIcon,
  VideoCall as VideoCallIcon,
  Notifications as NotificationsIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
  AccountCircle as AccountCircleIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  YouTube as YouTubeIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme as useCustomTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onMenuClick: () => void;
  sidebarOpen: boolean;
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, sidebarOpen }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [micMenuAnchor, setMicMenuAnchor] = useState<null | HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { isDark, toggleTheme } = useCustomTheme();
  const { user, isAuthenticated, logout } = useAuth();

  const isMenuOpen = Boolean(anchorEl);
  const isMicMenuOpen = Boolean(micMenuAnchor);

  // Debounced search suggestions
  const debouncedSuggestions = useMemo(() => {
    // Mock suggestions - in real app, these would come from YouTube API
    const mockSuggestions = [
      'react tutorial',
      'react hooks',
      'react typescript',
      'javascript tutorial',
      'web development',
      'programming',
      'coding tutorial',
      'software development'
    ];

    return debounce((query: string) => {
      if (query.trim().length > 1) {
        const filtered = mockSuggestions.filter(suggestion =>
          suggestion.toLowerCase().includes(query.toLowerCase())
        );
        setSuggestions(filtered.slice(0, 8));
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);
  }, []);

  useEffect(() => {
    debouncedSuggestions(searchQuery);
  }, [searchQuery, debouncedSuggestions]);

  useEffect(() => {
    // Focus search input on Ctrl+K or Cmd+K
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSearchInputFocus = () => {
    if (searchQuery.trim().length > 1) {
      setShowSuggestions(true);
    }
  };

  const handleClickAway = () => {
    setShowSuggestions(false);
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMicClick = (event: React.MouseEvent<HTMLElement>) => {
    setMicMenuAnchor(event.currentTarget);
  };

  const handleMicMenuClose = () => {
    setMicMenuAnchor(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  const handleProfileClick = () => {
    if (isAuthenticated && user) {
      navigate(`/channel/${user.id}`);
    } else {
      navigate('/auth');
    }
    handleMenuClose();
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: isDark ? '#0f0f0f' : '#ffffff',
        borderBottom: `1px solid ${isDark ? '#272727' : '#e0e0e0'}`,
        boxShadow: 'none'
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 1, sm: 2 } }}>
        {/* Left Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onMenuClick}
            sx={{ 
              color: isDark ? '#ffffff' : '#000000',
              mr: 1 
            }}
          >
            <MenuIcon />
          </IconButton>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <YouTubeIcon sx={{ color: '#ff0000', fontSize: { xs: 28, sm: 32 } }} />
            <Typography
              variant="h6"
              component="div"
              sx={{
                color: isDark ? '#ffffff' : '#000000',
                fontWeight: 'bold',
                fontSize: { xs: '1.2rem', sm: '1.5rem' }
              }}
            >
              YouTube
            </Typography>
          </motion.div>
        </Box>

        {/* Center Section - Search */}
        <Box 
          component="form" 
          onSubmit={handleSearch}
          sx={{ 
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            flex: 1,
            maxWidth: 600,
            mx: 2,
            position: 'relative'
          }}
        >
          <TextField
            ref={searchInputRef}
            fullWidth
            variant="outlined"
            size="small"
            placeholder="Search"
            value={searchQuery}
            onChange={handleSearchInputChange}
            onFocus={handleSearchInputFocus}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: isDark ? '#272727' : '#f5f5f5',
                borderRadius: '24px 0 0 24px',
                height: 40,
                '& fieldset': {
                  borderColor: isDark ? '#3f3f3f' : '#d0d0d0',
                },
                '&:hover fieldset': {
                  borderColor: isDark ? '#555555' : '#a0a0a0',
                },
                '&.Mui-focused fieldset': {
                  borderColor: isDark ? '#3f3f3f' : '#d0d0d0',
                },
              },
              '& .MuiInputBase-input': {
                color: isDark ? '#ffffff' : '#000000',
                '&::placeholder': {
                  color: isDark ? '#aaaaaa' : '#666666',
                },
                '&:focus': {
                  outline: 'none',
                  boxShadow: 'none',
                  borderColor: 'transparent',
                },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: isDark ? '#aaaaaa' : '#666666' }} />
                </InputAdornment>
              ),
            }}
          />
          <IconButton
            type="submit"
            sx={{
              backgroundColor: isDark ? '#3f3f3f' : '#f0f0f0',
              borderRadius: '0 24px 24px 0',
              border: `1px solid ${isDark ? '#3f3f3f' : '#d0d0d0'}`,
              borderLeft: 'none',
              color: isDark ? '#ffffff' : '#000000',
              height: 40,
              width: 56,
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': {
                backgroundColor: isDark ? '#4f4f4f' : '#e0e0e0',
              },
            }}
          >
            <SearchIcon />
          </IconButton>

          {/* Search Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <ClickAwayListener onClickAway={handleClickAway}>
              <Paper
                ref={suggestionsRef}
                sx={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  mt: 1,
                  backgroundColor: isDark ? '#272727' : '#ffffff',
                  border: `1px solid ${isDark ? '#3f3f3f' : '#e0e0e0'}`,
                  borderRadius: 2,
                  boxShadow: isDark 
                    ? '0 8px 25px rgba(0, 0, 0, 0.3)' 
                    : '0 8px 25px rgba(0, 0, 0, 0.15)',
                  zIndex: 1000,
                  maxHeight: 400,
                  overflow: 'auto'
                }}
              >
                <List dense>
                  {suggestions.map((suggestion, index) => (
                    <ListItem
                      key={index}
                      component="button"
                      onClick={() => handleSuggestionClick(suggestion)}
                      sx={{
                        '&:hover': {
                          backgroundColor: isDark ? '#3f3f3f' : '#f5f5f5',
                        },
                        textAlign: 'left',
                        width: '100%',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        padding: '8px 16px',
                        '&:focus': {
                          outline: 'none',
                        },
                      }}
                    >
                      <ListItemIcon>
                        <SearchIcon sx={{ fontSize: 20, color: isDark ? '#aaaaaa' : '#666666' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={suggestion}
                        primaryTypographyProps={{
                          color: isDark ? '#ffffff' : '#000000',
                          fontSize: '0.9rem'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </ClickAwayListener>
          )}
        </Box>

        {/* Right Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Mobile Search */}
          {isMobile && (
            <IconButton
              color="inherit"
              onClick={() => navigate('/search')}
              sx={{ color: isDark ? '#ffffff' : '#000000' }}
            >
              <SearchIcon />
            </IconButton>
          )}

          {/* Voice Search */}
          <IconButton
            color="inherit"
            onClick={handleMicClick}
            sx={{ color: isDark ? '#ffffff' : '#000000' }}
          >
            <MicIcon />
          </IconButton>

          {/* Theme Toggle */}
          <IconButton
            color="inherit"
            onClick={toggleTheme}
            sx={{ color: isDark ? '#ffffff' : '#000000' }}
          >
            {isDark ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>

          {/* Video Upload */}
          {isAuthenticated && (
            <IconButton
              color="inherit"
              onClick={() => navigate('/upload')}
              sx={{ color: isDark ? '#ffffff' : '#000000' }}
            >
              <VideoCallIcon />
            </IconButton>
          )}

          {/* Notifications */}
          {isAuthenticated && (
            <IconButton
              color="inherit"
              sx={{ color: isDark ? '#ffffff' : '#000000' }}
            >
              <Badge badgeContent={0} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          )}

          {/* User Menu */}
          <IconButton
            color="inherit"
            onClick={handleMenuClick}
            sx={{ color: isDark ? '#ffffff' : '#000000' }}
          >
            {isAuthenticated && user ? (
              <Avatar 
                src={user.avatar} 
                alt={user.username}
                sx={{ width: 32, height: 32 }}
              />
            ) : (
              <AccountCircleIcon />
            )}
          </IconButton>
        </Box>
      </Toolbar>

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={isMenuOpen}
        onClose={handleMenuClose}
        disableScrollLock
        PaperProps={{
          sx: {
            backgroundColor: isDark ? '#272727' : '#ffffff',
            border: `1px solid ${isDark ? '#3f3f3f' : '#e0e0e0'}`,
            minWidth: 200,
          }
        }}
      >
        {isAuthenticated ? (
          [
            <MenuItem key="profile" onClick={handleProfileClick}>
              <AccountCircleIcon sx={{ mr: 1 }} />
              Profile
            </MenuItem>,
            <MenuItem key="settings" onClick={() => { navigate('/settings'); handleMenuClose(); }}>
              <SettingsIcon sx={{ mr: 1 }} />
              Settings
            </MenuItem>,
            <MenuItem key="logout" onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          ]
        ) : (
          <MenuItem onClick={() => { navigate('/auth'); handleMenuClose(); }}>
            <AccountCircleIcon sx={{ mr: 1 }} />
            Sign In
          </MenuItem>
        )}
      </Menu>

      {/* Voice Search Menu */}
      <Menu
        anchorEl={micMenuAnchor}
        open={isMicMenuOpen}
        onClose={handleMicMenuClose}
        disableScrollLock
        PaperProps={{
          sx: {
            backgroundColor: isDark ? '#272727' : '#ffffff',
            border: `1px solid ${isDark ? '#3f3f3f' : '#e0e0e0'}`,
          }
        }}
      >
        <MenuItem onClick={handleMicMenuClose}>
          <Typography>Voice search coming soon...</Typography>
        </MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Header;
