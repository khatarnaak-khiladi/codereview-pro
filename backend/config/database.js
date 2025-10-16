const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
  }
});

// Initialize database tables
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          full_name VARCHAR(100),
          avatar_url VARCHAR(255),
          role VARCHAR(20) DEFAULT 'developer',
          department VARCHAR(50),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Code submissions table
      db.run(`
        CREATE TABLE IF NOT EXISTS code_submissions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title VARCHAR(200) NOT NULL,
          description TEXT,
          code_content TEXT NOT NULL,
          language VARCHAR(50),
          file_name VARCHAR(255),
          author_id INTEGER NOT NULL,
          status VARCHAR(20) DEFAULT 'pending',
          priority VARCHAR(20) DEFAULT 'medium',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (author_id) REFERENCES users (id)
        )
      `);

      // Reviews table
      db.run(`
        CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          submission_id INTEGER NOT NULL,
          reviewer_id INTEGER NOT NULL,
          status VARCHAR(20) DEFAULT 'in_progress',
          overall_rating INTEGER CHECK(overall_rating >= 1 AND overall_rating <= 5),
          summary TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (submission_id) REFERENCES code_submissions (id),
          FOREIGN KEY (reviewer_id) REFERENCES users (id)
        )
      `);

      // Review comments table
      db.run(`
        CREATE TABLE IF NOT EXISTS review_comments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          review_id INTEGER NOT NULL,
          line_number INTEGER,
          comment_text TEXT NOT NULL,
          comment_type VARCHAR(20) DEFAULT 'suggestion',
          severity VARCHAR(20) DEFAULT 'info',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (review_id) REFERENCES reviews (id)
        )
      `);

      // Sessions table for authentication
      db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token VARCHAR(255) NOT NULL,
          expires_at DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Insert default admin user if not exists
      db.run(`
        INSERT OR IGNORE INTO users (username, email, password, full_name, role)
        VALUES (
          'admin',
          'admin@codereview.com',
          '$2a$10$X8q7Kj9zN3xV4oP8rW2tJ.YvLz6B5mS1cH3nE9fG7kR2pT4wQ8xY6',
          'Administrator',
          'admin'
        )
      `);

      // Insert sample users
      db.run(`
        INSERT OR IGNORE INTO users (username, email, password, full_name, role, department)
        VALUES (
          'developer1',
          'dev1@company.com',
          '$2a$10$X8q7Kj9zN3xV4oP8rW2tJ.YvLz6B5mS1cH3nE9fG7kR2pT4wQ8xY6',
          'John Smith',
          'developer',
          'Engineering'
        )
      `);

      console.log('✅ Database tables initialized successfully');
      resolve();
    });
  });
};

// Helper function to run database queries
const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

// Helper function to get single row
const getRow = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

// Helper function to get all rows
const getAllRows = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

module.exports = {
  db,
  initializeDatabase,
  runQuery,
  getRow,
  getAllRows
};