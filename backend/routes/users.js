const express = require('express');
const { runQuery, getRow, getAllRows } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all users (admin only)
router.get('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const users = await getAllRows(
      `SELECT id, username, email, full_name, role, department, avatar_url, created_at
       FROM users 
       ORDER BY created_at DESC`
    );

    res.json({ users });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user by ID
router.get('/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    // Users can view their own profile, or admins can view any profile
    if (parseInt(userId) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this profile' });
    }

    const user = await getRow(
      `SELECT id, username, email, full_name, role, department, avatar_url, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get user statistics
    const submissionStats = await getRow(
      'SELECT COUNT(*) as total_submissions FROM code_submissions WHERE author_id = ?',
      [userId]
    );

    const reviewStats = await getRow(
      'SELECT COUNT(*) as total_reviews FROM reviews WHERE reviewer_id = ?',
      [userId]
    );

    const approvedSubmissions = await getRow(
      'SELECT COUNT(*) as approved_submissions FROM code_submissions WHERE author_id = ? AND status = "approved"',
      [userId]
    );

    user.stats = {
      totalSubmissions: submissionStats.total_submissions,
      totalReviews: reviewStats.total_reviews,
      approvedSubmissions: approvedSubmissions.approved_submissions
    };

    res.json({ user });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user role (admin only)
router.patch('/:userId/role', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const userId = req.params.userId;
    const { role } = req.body;

    if (!['admin', 'developer', 'reviewer'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if user exists
    const user = await getRow('SELECT id FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update role
    await runQuery(
      'UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [role, userId]
    );

    res.json({ message: 'User role updated successfully' });

  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user activity (submissions and reviews)
router.get('/:userId/activity', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    // Users can view their own activity, or admins can view any activity
    if (parseInt(userId) !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this activity' });
    }

    const { limit = 10, type } = req.query;

    let activities = [];

    // Get submissions
    if (!type || type === 'submissions') {
      const submissions = await getAllRows(
        `SELECT 'submission' as activity_type, id, title as description, status, created_at, updated_at
         FROM code_submissions 
         WHERE author_id = ?
         ORDER BY created_at DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = activities.concat(submissions);
    }

    // Get reviews
    if (!type || type === 'reviews') {
      const reviews = await getAllRows(
        `SELECT 'review' as activity_type, r.id, cs.title as description, r.status, r.created_at, r.updated_at
         FROM reviews r
         JOIN code_submissions cs ON r.submission_id = cs.id
         WHERE r.reviewer_id = ?
         ORDER BY r.created_at DESC
         LIMIT ?`,
        [userId, parseInt(limit)]
      );
      activities = activities.concat(reviews);
    }

    // Sort all activities by date
    activities.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Limit total results
    activities = activities.slice(0, parseInt(limit));

    res.json({ activities });

  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get dashboard statistics for current user
router.get('/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's submission statistics
    const mySubmissions = await getRow(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
         SUM(CASE WHEN status = 'in_review' THEN 1 ELSE 0 END) as in_review,
         SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
         SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
       FROM code_submissions WHERE author_id = ?`,
      [userId]
    );

    // Get user's review statistics
    const myReviews = await getRow(
      `SELECT 
         COUNT(*) as total,
         SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
       FROM reviews WHERE reviewer_id = ?`,
      [userId]
    );

    // Get pending reviews (submissions waiting for the user to review)
    const pendingReviews = await getAllRows(
      `SELECT cs.id, cs.title, cs.language, cs.created_at, u.username as author_name
       FROM code_submissions cs
       JOIN users u ON cs.author_id = u.id
       WHERE cs.status IN ('pending', 'in_review') 
       AND cs.author_id != ?
       AND cs.id NOT IN (SELECT submission_id FROM reviews WHERE reviewer_id = ?)
       ORDER BY cs.created_at ASC
       LIMIT 5`,
      [userId, userId]
    );

    res.json({
      mySubmissions: {
        total: mySubmissions.total || 0,
        pending: mySubmissions.pending || 0,
        in_review: mySubmissions.in_review || 0,
        approved: mySubmissions.approved || 0,
        rejected: mySubmissions.rejected || 0
      },
      myReviews: {
        total: myReviews.total || 0,
        in_progress: myReviews.in_progress || 0,
        completed: myReviews.completed || 0
      },
      pendingReviews
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Search users
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const query = req.params.query;
    
    if (query.length < 2) {
      return res.status(400).json({ error: 'Query must be at least 2 characters' });
    }

    const users = await getAllRows(
      `SELECT id, username, email, full_name, role, department, avatar_url
       FROM users 
       WHERE username LIKE ? OR full_name LIKE ? OR email LIKE ?
       LIMIT 10`,
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );

    res.json({ users });

  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;