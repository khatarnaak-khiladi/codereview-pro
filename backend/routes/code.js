const express = require('express');
const { runQuery, getRow, getAllRows } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Submit code for review
router.post('/submit', authenticateToken, async (req, res) => {
  try {
    const { title, description, codeContent, language, fileName, priority } = req.body;

    // Input validation
    if (!title || !codeContent) {
      return res.status(400).json({ error: 'Title and code content are required' });
    }

    if (title.length > 200) {
      return res.status(400).json({ error: 'Title is too long' });
    }

    // Create code submission
    const result = await runQuery(
      `INSERT INTO code_submissions (title, description, code_content, language, file_name, author_id, priority)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description || null, codeContent, language || null, fileName || null, req.user.id, priority || 'medium']
    );

    // Get the created submission with author info
    const submission = await getRow(
      `SELECT cs.*, u.username, u.full_name as author_name
       FROM code_submissions cs
       JOIN users u ON cs.author_id = u.id
       WHERE cs.id = ?`,
      [result.id]
    );

    res.status(201).json({
      message: 'Code submitted successfully',
      submission
    });

  } catch (error) {
    console.error('Code submission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all code submissions
router.get('/submissions', authenticateToken, async (req, res) => {
  try {
    const { status, language, author, page = 1, limit = 10 } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];

    if (status) {
      whereClause += ' AND cs.status = ?';
      params.push(status);
    }

    if (language) {
      whereClause += ' AND cs.language = ?';
      params.push(language);
    }

    if (author) {
      whereClause += ' AND u.username LIKE ?';
      params.push(`%${author}%`);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const submissions = await getAllRows(
      `SELECT cs.*, u.username, u.full_name as author_name,
              COUNT(r.id) as review_count
       FROM code_submissions cs
       JOIN users u ON cs.author_id = u.id
       LEFT JOIN reviews r ON cs.id = r.submission_id
       ${whereClause}
       GROUP BY cs.id
       ORDER BY cs.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    // Get total count
    const countResult = await getRow(
      `SELECT COUNT(DISTINCT cs.id) as total
       FROM code_submissions cs
       JOIN users u ON cs.author_id = u.id
       ${whereClause}`,
      params
    );

    res.json({
      submissions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult.total,
        pages: Math.ceil(countResult.total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single code submission
router.get('/submissions/:id', authenticateToken, async (req, res) => {
  try {
    const submissionId = req.params.id;

    const submission = await getRow(
      `SELECT cs.*, u.username, u.full_name as author_name, u.avatar_url as author_avatar
       FROM code_submissions cs
       JOIN users u ON cs.author_id = u.id
       WHERE cs.id = ?`,
      [submissionId]
    );

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Get reviews for this submission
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

    res.json({
      submission,
      reviews
    });

  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update submission status
router.patch('/submissions/:id/status', authenticateToken, async (req, res) => {
  try {
    const submissionId = req.params.id;
    const { status } = req.body;

    if (!['pending', 'in_review', 'approved', 'rejected', 'needs_changes'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Check if user is author or has admin role
    const submission = await getRow(
      'SELECT author_id FROM code_submissions WHERE id = ?',
      [submissionId]
    );

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    if (submission.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this submission' });
    }

    await runQuery(
      'UPDATE code_submissions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, submissionId]
    );

    res.json({ message: 'Status updated successfully' });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete submission
router.delete('/submissions/:id', authenticateToken, async (req, res) => {
  try {
    const submissionId = req.params.id;

    // Check if user is author or admin
    const submission = await getRow(
      'SELECT author_id FROM code_submissions WHERE id = ?',
      [submissionId]
    );

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    if (submission.author_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this submission' });
    }

    // Delete related comments first
    await runQuery('DELETE FROM review_comments WHERE review_id IN (SELECT id FROM reviews WHERE submission_id = ?)', [submissionId]);
    
    // Delete reviews
    await runQuery('DELETE FROM reviews WHERE submission_id = ?', [submissionId]);
    
    // Delete submission
    await runQuery('DELETE FROM code_submissions WHERE id = ?', [submissionId]);

    res.json({ message: 'Submission deleted successfully' });

  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's own submissions
router.get('/my-submissions', authenticateToken, async (req, res) => {
  try {
    const submissions = await getAllRows(
      `SELECT cs.*, COUNT(r.id) as review_count
       FROM code_submissions cs
       LEFT JOIN reviews r ON cs.id = r.submission_id
       WHERE cs.author_id = ?
       GROUP BY cs.id
       ORDER BY cs.created_at DESC`,
      [req.user.id]
    );

    res.json({ submissions });

  } catch (error) {
    console.error('Get my submissions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;