const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/focusread';
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname)));

// ==========================================
// MongoDB Database Connection
// ==========================================
console.log('Connecting to MongoDB...');
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully.'))
  .catch(err => {
    console.error('Error connecting to MongoDB. Please check your password or internet connection.');
    console.error(err);
  });

// ==========================================
// Database Schemas & Models
// ==========================================

// 1. User Schema
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

// 2. Preferences Schema
const PreferenceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  theme: { type: String, default: 'theme-light' },
  fontFamily: { type: String, default: 'font-serif' },
  fontSize: { type: String, default: 'size-medium' },
  lineSpacing: { type: String, default: 'spacing-comfortable' },
  contentWidth: { type: String, default: 'width-medium' },
  updatedAt: { type: Date, default: Date.now }
});
const Preference = mongoose.model('Preference', PreferenceSchema);

// 3. Reading History Schema
const ReadingHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  url: { type: String, required: true },
  title: { type: String, required: true },
  domain: { type: String, required: true },
  progress: { type: Number, default: 0 }, // Scroll progress percentage (0 - 100)
  updatedAt: { type: Date, default: Date.now }
});
// Combine userId and url as compound index to easily retrieve/update specific article progress
ReadingHistorySchema.index({ userId: 1, url: 1 }, { unique: true });
const ReadingHistory = mongoose.model('ReadingHistory', ReadingHistorySchema);

// ==========================================
// Authentication Middleware
// ==========================================
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No authentication token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
};

// ==========================================
// Authentication API Routes
// ==========================================

// Sign Up Route
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields (name, email, password) are required.' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create and save User
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });
    const savedUser = await newUser.save();

    // Create default Preferences for the user
    const defaultPreferences = new Preference({
      userId: savedUser._id
    });
    await defaultPreferences.save();

    // Generate JWT Token
    const token = jwt.sign({ userId: savedUser._id, name: savedUser.name }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email
      }
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'A server error occurred during sign up.' });
  }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Find User
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ error: 'Invalid email address or password.' });
    }

    // Compare Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email address or password.' });
    }

    // Generate JWT Token
    const token = jwt.sign({ userId: user._id, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'A server error occurred during login.' });
  }
});

// ==========================================
// User Preferences API Routes
// ==========================================

// Get User Preferences
app.get('/api/preferences', authenticate, async (req, res) => {
  try {
    let preferences = await Preference.findOne({ userId: req.user.userId });
    
    // If not found (should not happen normally since created at signup), create default
    if (!preferences) {
      preferences = new Preference({ userId: req.user.userId });
      await preferences.save();
    }

    res.json(preferences);
  } catch (err) {
    console.error('Get preferences error:', err);
    res.status(500).json({ error: 'Failed to retrieve preferences.' });
  }
});

// Save/Update User Preferences
app.post('/api/preferences', authenticate, async (req, res) => {
  try {
    const { theme, fontFamily, fontSize, lineSpacing, contentWidth } = req.body;
    
    const updateData = { updatedAt: Date.now() };
    if (theme !== undefined) updateData.theme = theme;
    if (fontFamily !== undefined) updateData.fontFamily = fontFamily;
    if (fontSize !== undefined) updateData.fontSize = fontSize;
    if (lineSpacing !== undefined) updateData.lineSpacing = lineSpacing;
    if (contentWidth !== undefined) updateData.contentWidth = contentWidth;

    const preferences = await Preference.findOneAndUpdate(
      { userId: req.user.userId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    res.json({
      message: 'Preferences updated successfully.',
      preferences
    });
  } catch (err) {
    console.error('Save preferences error:', err);
    res.status(500).json({ error: 'Failed to save preferences.' });
  }
});

// ==========================================
// Reading History API Routes
// ==========================================

// Get Reading History
app.get('/api/history', authenticate, async (req, res) => {
  try {
    const history = await ReadingHistory.find({ userId: req.user.userId })
      .sort({ updatedAt: -1 })
      .limit(10); // Return 10 most recent articles

    res.json(history);
  } catch (err) {
    console.error('Get reading history error:', err);
    res.status(500).json({ error: 'Failed to retrieve reading history.' });
  }
});

// Save or Update Reading History Progress
app.post('/api/history', authenticate, async (req, res) => {
  try {
    const { url, title, domain, progress } = req.body;

    if (!url || !title || !domain) {
      return res.status(400).json({ error: 'URL, title, and domain are required.' });
    }

    // Upsert reading progress for the current URL
    const updatedHistory = await ReadingHistory.findOneAndUpdate(
      { userId: req.user.userId, url: url },
      { 
        $set: { 
          title, 
          domain, 
          progress: progress !== undefined ? progress : 0, 
          updatedAt: Date.now() 
        } 
      },
      { new: true, upsert: true }
    );

    res.json({
      message: 'Reading history updated.',
      history: updatedHistory
    });
  } catch (err) {
    console.error('Save reading history error:', err);
    res.status(500).json({ error: 'Failed to save reading progress.' });
  }
});

// Catch-all route to serve index.html for single page navigation if required
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
