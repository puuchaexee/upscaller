const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/output', express.static(path.join(__dirname, 'output'))); // Serve processed images

// Routes
const uploadRouter = require('./routes/upload');
const statusRouter = require('./routes/status');

app.use('/api/upload', uploadRouter);
app.use('/api/status', statusRouter);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'AI Image Upscaler API is running.' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
