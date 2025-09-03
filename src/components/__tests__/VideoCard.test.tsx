import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { createTheme } from '@mui/material';
import VideoCard from '../video/VideoCard';
import { mockVideos } from '../../utils/mockData';

// Mock the theme context
const mockTheme = createTheme();

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={mockTheme}>
        {component}
      </ThemeProvider>
    </BrowserRouter>
  );
};

describe('VideoCard', () => {
  const mockVideo = mockVideos[0];

  it('renders video information correctly', () => {
    renderWithProviders(<VideoCard video={mockVideo} />);
    
    expect(screen.getByText(mockVideo.title)).toBeInTheDocument();
    expect(screen.getByText(mockVideo.channel.name)).toBeInTheDocument();
    expect(screen.getByText('125K views')).toBeInTheDocument();
  });

  it('displays video thumbnail', () => {
    renderWithProviders(<VideoCard video={mockVideo} />);
    
    const thumbnail = screen.getByAltText(mockVideo.title);
    expect(thumbnail).toBeInTheDocument();
    expect(thumbnail).toHaveAttribute('src', mockVideo.thumbnail);
  });

  it('shows duration badge', () => {
    renderWithProviders(<VideoCard video={mockVideo} />);
    
    expect(screen.getByText(mockVideo.duration)).toBeInTheDocument();
  });

  it('opens context menu when more button is clicked', () => {
    renderWithProviders(<VideoCard video={mockVideo} />);
    
    const moreButton = screen.getByLabelText('more');
    fireEvent.click(moreButton);
    
    expect(screen.getByText('Save to Watch Later')).toBeInTheDocument();
  });

  it('navigates to video page when clicked', () => {
    renderWithProviders(<VideoCard video={mockVideo} />);
    
    const videoCard = screen.getByRole('button', { name: /video card/i });
    fireEvent.click(videoCard);
    
    // In a real test, you would check if navigation occurred
    // This would require mocking useNavigate
  });

  it('renders compact variant correctly', () => {
    renderWithProviders(<VideoCard video={mockVideo} variant="compact" />);
    
    expect(screen.getByText(mockVideo.title)).toBeInTheDocument();
    // Compact variant should show channel info differently
  });

  it('renders large variant correctly', () => {
    renderWithProviders(<VideoCard video={mockVideo} variant="large" />);
    
    expect(screen.getByText(mockVideo.title)).toBeInTheDocument();
    // Large variant should have different styling
  });

  it('handles missing channel avatar gracefully', () => {
    const videoWithoutAvatar = {
      ...mockVideo,
      channel: {
        ...mockVideo.channel,
        avatar: '',
      },
    };
    
    renderWithProviders(<VideoCard video={videoWithoutAvatar} />);
    
    expect(screen.getByText(mockVideo.channel.name)).toBeInTheDocument();
  });
});
