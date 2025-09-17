/**
 * FormulaHub Backend Server
 * Main Express.js server with MongoDB integration
 */
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const calculatorRoutes = require('./routes/calculator');
const solverRoutes = require('./routes/solver');
const symbolabRoutes = require('./routes/symbolab');
const aiRoutes = require('./routes/ai');
const formulaRoutes = require('./routes/formulas');
const dictionaryRoutes = require('./routes/dictionary');
const chartsRoutes = require('./routes/charts');
const flashcardsRoutes = require('./routes/flashcards');
const importExportRoutes = require('./routes/importExport');
const pomodoroRoutes = require('./routes/pomodoro');
const quizBuilderRoutes = require('./routes/quizBuilder');
const studyScheduleRoutes = require('./routes/studySchedule');

// Import middleware
const { authenticateToken } = require('./config/auth');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files
app.use(express.static(path.join(__dirname)));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/learnovo', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('Connected to MongoDB');
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/calculator', authenticateToken, calculatorRoutes);
app.use('/api/solver', authenticateToken, solverRoutes);
app.use('/api/symbolab', authenticateToken, symbolabRoutes);
app.use('/api/ai', authenticateToken, aiRoutes);
app.use('/api/formulas', formulaRoutes);
// New student-focused modules
app.use('/api/dictionary', authenticateToken, dictionaryRoutes);
app.use('/api/charts', authenticateToken, chartsRoutes);
app.use('/api/flashcards', authenticateToken, flashcardsRoutes);
app.use('/api/import-export', authenticateToken, importExportRoutes);
app.use('/api/pomodoro', authenticateToken, pomodoroRoutes);
app.use('/api/quiz-builder', authenticateToken, quizBuilderRoutes);
app.use('/api/study-schedule', authenticateToken, studyScheduleRoutes);

// Activity tracking route
app.get('/api/activity/recent', authenticateToken, async (req, res) => {
    try {
        // Mock recent activity data
        const activities = [
            {
                id: 1,
                type: 'calculator',
                module: 'Calculator',
                description: 'Solved quadratic equation',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
            },
            {
                id: 2,
                type: 'ai',
                module: 'AI Assistant',
                description: 'Asked about derivatives',
                timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000)
            },
            {
                id: 3,
                type: 'library',
                module: 'Formula Library',
                description: 'Saved trigonometry formula',
                timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
            }
        ];

        res.json(activities);
    } catch (error) {
        console.error('Failed to fetch recent activity:', error);
        res.status(500).json({ message: 'Failed to fetch activity' });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date(),
        uptime: process.uptime()
    });
});

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({ 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`FormulaHub server running on port ${PORT}`);
    console.log(`Access the application at http://localhost:${PORT}`);
});

module.exports = app;
app.post('/api/msmath', async (req, res) => {
    try {
        const { input } = req.body;
        if (!input) return res.status(400).json({ error: 'Missing input' });

        const response = await fetch("https://mathsolver.microsoft.com/cameraexp/api/v1/solvelatex", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latexExpression: input })
        });

        const data = await response.json();
        res.json(data);
    } catch (err) {
        console.error("Proxy error:", err);
        res.status(500).json({ error: "Proxy failed", details: err.message });
    }
});
