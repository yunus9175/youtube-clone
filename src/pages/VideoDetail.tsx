import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  TextField,
  Button,
  Avatar,
  Divider,
  IconButton
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Reply as ReplyIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import VideoPlayer from '../components/video/VideoPlayer';
import VideoGrid from '../components/video/VideoGrid';
import { videoService } from '../services/videoService';
import { Video, Comment } from '../types';
import { useYouTubeVideoById } from '../hooks/useYouTubeVideos';

const VideoDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { video, loading, error, refresh } = useYouTubeVideoById(id);
  const [relatedVideos, setRelatedVideos] = useState<Video[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');

  const fetchRelatedAndComments = useCallback(async () => {
    if (!id) return;
    try {
      const [relatedData, commentsData] = await Promise.all([
        videoService.getRelatedVideos(id),
        videoService.getVideoComments(id)
      ]);
      setRelatedVideos(relatedData);
      setComments(commentsData.data);
    } catch (err) {
      // keep page functional even if these fail
      console.error(err);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchRelatedAndComments();
    }
  }, [id, fetchRelatedAndComments]);

  const handleLike = async () => {
    if (!video) return;
    try {
      await videoService.likeVideo(video.id);
      await refresh();
    } catch (err) {
      console.error('Failed to like video:', err);
    }
  };

  const handleDislike = async () => {
    if (!video) return;
    try {
      await videoService.dislikeVideo(video.id);
      await refresh();
    } catch (err) {
      console.error('Failed to dislike video:', err);
    }
  };

  const handleSubscribe = async () => {
    // Implement subscription logic
  };

  const handleAddComment = async () => {
    if (!video || !commentText.trim()) return;

    try {
      const newComment = await videoService.addComment(video.id, commentText);
      setComments(prev => [newComment, ...prev]);
      setCommentText('');
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      await videoService.likeComment(commentId);
      setComments(prev => prev.map(comment => 
        comment.id === commentId 
          ? {
              ...comment,
              isLiked: !comment.isLiked,
              likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
              isDisliked: false,
              dislikes: comment.isDisliked ? comment.dislikes - 1 : comment.dislikes
            }
          : comment
      ));
    } catch (err) {
      console.error('Failed to like comment:', err);
    }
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !video) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="error">
          {error || 'Video not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 2 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            lg: '2fr 1fr',
          },
          gap: 3,
        }}
      >
        {/* Main Video Section */}
        <Box>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <VideoPlayer
              video={video}
              onLike={handleLike}
              onDislike={handleDislike}
              onSubscribe={handleSubscribe}
            />
          </motion.div>

          {/* Comments Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Paper sx={{ p: 2, mt: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Comments ({comments.length})
              </Typography>

              {/* Add Comment */}
              <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                <Avatar sx={{ width: 40, height: 40 }} />
                <Box sx={{ flex: 1 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    placeholder="Add a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    variant="outlined"
                    size="small"
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                    <Button
                      variant="contained"
                      onClick={handleAddComment}
                      disabled={!commentText.trim()}
                      sx={{ borderRadius: 2 }}
                    >
                      Comment
                    </Button>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              {/* Comments List */}
              {comments.map((comment, index) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Avatar
                      src={comment.author.avatar}
                      alt={comment.author.name}
                      sx={{ width: 40, height: 40 }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {comment.author.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatTimeAgo(comment.publishedAt)}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        {comment.text}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleLikeComment(comment.id)}
                          color={comment.isLiked ? 'primary' : 'default'}
                        >
                          <ThumbUpIcon fontSize="small" />
                        </IconButton>
                        <Typography variant="body2" color="text.secondary">
                          {comment.likes}
                        </Typography>
                        <IconButton size="small">
                          <ThumbDownIcon fontSize="small" />
                        </IconButton>
                        <Button size="small" startIcon={<ReplyIcon />}>
                          Reply
                        </Button>
                      </Box>
                    </Box>
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                </motion.div>
              ))}
            </Paper>
          </motion.div>
        </Box>

        {/* Related Videos Sidebar */}
        <Box>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Typography variant="h6" sx={{ mb: 2 }}>
              Related Videos
            </Typography>
            <VideoGrid
              videos={relatedVideos}
              variant="compact"
              showChannel={true}
            />
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
};

export default VideoDetail;
