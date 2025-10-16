const express = require('express');
const { runQuery, getRow, getAllRows } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new review
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { submissionId, summary, overallRating, comments } = req.body;

    // Input validation
    if (!submissionId) {
      return res.status(400).json({ error: 'Submission ID is required' });
    }

    if (overallRating && (overallRating < 1 || overallRating > 5)) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if submission exists
    const submission = await getRow(
      'SELECT * FROM code_submissions WHERE id = ?',
      [submissionId]
    );

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Check if user is trying to review their own code
    if (submission.author_id === req.user.id) {
      return res.status(400).json({ error: 'Cannot review your own code' });
    }

    // Check if user already has a review for this submission
    const existingReview = await getRow(
      'SELECT id FROM reviews WHERE submission_id = ? AND reviewer_id = ?',
      [submissionId, req.user.id]
    );

    if (existingReview) {
      return res.status(409).json({ error: 'You have already reviewed this submission' });
    }

    // Create review
    const reviewResult = await runQuery(
      'INSERT INTO reviews (submission_id, reviewer_id, summary, overall_rating) VALUES (?, ?, ?, ?)',
      [submissionId, req.user.id, summary || null, overallRating || null]
    );

    // Add comments if provided
    if (comments && Array.isArray(comments)) {
      for (const comment of comments) {
        if (comment.commentText) {
          await runQuery(
            'INSERT INTO review_comments (review_id, line_number, comment_text, comment_type, severity) VALUES (?, ?, ?, ?, ?)',
            [reviewResult.id, comment.lineNumber || null, comment.commentText, comment.commentType || 'suggestion', comment.severity || 'info']
          );
        }
      }
    }

    // Update submission status to in_review if it was pending
    if (submission.status === 'pending') {
      await runQuery(
        'UPDATE code_submissions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['in_review', submissionId]
      );
    }

    // Get the complete review with comments
    const newReview = await getRow(
      `SELECT r.*, u.username as reviewer_name, u.full_name as reviewer_full_name
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.id = ?`,
      [reviewResult.id]
    );

    const reviewComments = await getAllRows(
      'SELECT * FROM review_comments WHERE review_id = ? ORDER BY line_number, created_at',
      [reviewResult.id]
    );

    newReview.comments = reviewComments;

    res.status(201).json({
      message: 'Review created successfully',
      review: newReview
    });

  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get reviews by submission ID
router.get('/submission/:submissionId', authenticateToken, async (req, res) => {
  try {
    const submissionId = req.params.submissionId;

    const reviews = await getAllRows(
      `SELECT r.*, u.username as reviewer_name, u.full_name as reviewer_full_name, u.avatar_url as reviewer_avatar
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.submission_id = ?
       ORDER BY r.created_at DESC`,
      [submissionId]
    );

    // Get comments for each review
    for (let review of reviews) {
      review.comments = await getAllRows(
        'SELECT * FROM review_comments WHERE review_id = ? ORDER BY line_number, created_at',
        [review.id]
      );
    }

    res.json({ reviews });

  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update review
router.put('/:reviewId', authenticateToken, async (req, res) => {
  try {
    const reviewId = req.params.reviewId;
    const { summary, overallRating, status, comments } = req.body;

    // Check if review exists and belongs to user
    const review = await getRow(
      'SELECT * FROM reviews WHERE id = ? AND reviewer_id = ?',
      [reviewId, req.user.id]
    );

    if (!review) {
      return res.status(404).json({ error: 'Review not found or unauthorized' });
    }

    // Input validation
    if (overallRating && (overallRating < 1 || overallRating > 5)) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (status && !['in_progress', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Update review
    await runQuery(
      `UPDATE reviews SET 
       summary = COALESCE(?, summary),
       overall_rating = COALESCE(?, overall_rating),
       status = COALESCE(?, status),
       updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [summary, overallRating, status, reviewId]
    );

    // Update comments if provided
    if (comments && Array.isArray(comments)) {
      // Delete existing comments
      await runQuery('DELETE FROM review_comments WHERE review_id = ?', [reviewId]);
      
      // Add new comments
      for (const comment of comments) {
        if (comment.commentText) {
          await runQuery(
            'INSERT INTO review_comments (review_id, line_number, comment_text, comment_type, severity) VALUES (?, ?, ?, ?, ?)',
            [reviewId, comment.lineNumber || null, comment.commentText, comment.commentType || 'suggestion', comment.severity || 'info']
          );
        }
      }
    }

    // Get updated review
    const updatedReview = await getRow(
      `SELECT r.*, u.username as reviewer_name, u.full_name as reviewer_full_name
       FROM reviews r
       JOIN users u ON r.reviewer_id = u.id
       WHERE r.id = ?`,
      [reviewId]
    );

    const reviewComments = await getAllRows(
      'SELECT * FROM review_comments WHERE review_id = ? ORDER BY line_number, created_at',
      [reviewId]
    );

    updatedReview.comments = reviewComments;

    res.json({
      message: 'Review updated successfully',
      review: updatedReview
    });

  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add comment to existing review
router.post('/:reviewId/comments', authenticateToken, async (req, res) => {
  try {
    const reviewId = req.params.reviewId;
    const { lineNumber, commentText, commentType, severity } = req.body;

    if (!commentText) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    // Check if review exists and belongs to user
    const review = await getRow(
      'SELECT * FROM reviews WHERE id = ? AND reviewer_id = ?',
      [reviewId, req.user.id]
    );

    if (!review) {
      return res.status(404).json({ error: 'Review not found or unauthorized' });
    }

    // Add comment
    const result = await runQuery(
      'INSERT INTO review_comments (review_id, line_number, comment_text, comment_type, severity) VALUES (?, ?, ?, ?, ?)',
      [reviewId, lineNumber || null, commentText, commentType || 'suggestion', severity || 'info']
    );

    const comment = await getRow(
      'SELECT * FROM review_comments WHERE id = ?',
      [result.id]
    );

    res.status(201).json({
      message: 'Comment added successfully',
      comment
    });

  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete review
router.delete('/:reviewId', authenticateToken, async (req, res) => {
  try {
    const reviewId = req.params.reviewId;

    // Check if review exists and belongs to user or user is admin
    const review = await getRow(
      'SELECT * FROM reviews WHERE id = ?',
      [reviewId]
    );

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.reviewer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }

    // Delete comments first
    await runQuery('DELETE FROM review_comments WHERE review_id = ?', [reviewId]);
    
    // Delete review
    await runQuery('DELETE FROM reviews WHERE id = ?', [reviewId]);

    res.json({ message: 'Review deleted successfully' });

  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's reviews (reviews they've written)
router.get('/my-reviews', authenticateToken, async (req, res) => {
  try {
    const reviews = await getAllRows(
      `SELECT r.*, cs.title as submission_title, cs.language, u.username as author_name
       FROM reviews r
       JOIN code_submissions cs ON r.submission_id = cs.id
       JOIN users u ON cs.author_id = u.id
       WHERE r.reviewer_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    res.json({ reviews });

  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve or reject submission (admin or reviewer action)
router.post('/submission/:submissionId/decision', authenticateToken, async (req, res) => {
  try {
    const submissionId = req.params.submissionId;
    const { decision, reason } = req.body; // decision: 'approved', 'rejected', 'needs_changes'

    if (!['approved', 'rejected', 'needs_changes'].includes(decision)) {
      return res.status(400).json({ error: 'Invalid decision' });
    }

    // Check if submission exists
    const submission = await getRow(
      'SELECT * FROM code_submissions WHERE id = ?',
      [submissionId]
    );

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Check if user has reviewed this submission or is admin
    const hasReviewed = await getRow(
      'SELECT id FROM reviews WHERE submission_id = ? AND reviewer_id = ?',
      [submissionId, req.user.id]
    );

    if (!hasReviewed && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You must review the submission first' });
    }

    // Update submission status
    await runQuery(
      'UPDATE code_submissions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [decision, submissionId]
    );

    // If user has a review, update it with the decision
    if (hasReviewed) {
      await runQuery(
        'UPDATE reviews SET status = ?, summary = COALESCE(?, summary), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['completed', reason, hasReviewed.id]
      );
    }

    res.json({ 
      message: `Submission ${decision} successfully`,
      decision,
      submissionId
    });

  } catch (error) {
    console.error('Decision error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;