const express = require('express');
const router = express.Router();
const mockAiService = require('../utils/mockAiService');

router.get('/:jobId', (req, res) => {
    const { jobId } = req.params;
    
    const statusInfo = mockAiService.getJobStatus(jobId);
    
    if (!statusInfo) {
        return res.status(404).json({ error: 'Job not found or expired.' });
    }

    res.json(statusInfo);
});

module.exports = router;
