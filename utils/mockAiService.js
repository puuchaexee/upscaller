const fs = require('fs');
const path = require('path');

// Simulated job store
const jobs = new Map();

async function processImage(jobId, inputFileData, options = {}) {
    // options: { upscaleMultiplier, faceEnhance, backgroundEnhance }
    jobs.set(jobId, { status: 'processing', progress: 0, fileId: jobId });

    // Simulate progress updates
    for (let i = 1; i <= 5; i++) {
        await new Promise(resolve => setTimeout(resolve, 800)); // 800ms per 20%
        if (jobs.has(jobId)) {
            jobs.set(jobId, { ...jobs.get(jobId), progress: i * 20 });
        }
    }

    const outputDir = path.join(__dirname, '..', 'output');
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputFileName = `enhanced_${jobId}${path.extname(inputFileData.originalname)}`;
    const outputPath = path.join(outputDir, outputFileName);
    
    // As a mock, copy the uploaded file (we pretend it was upscaled)
    try {
        fs.copyFileSync(inputFileData.path, outputPath);
    } catch (e) {
        console.error("Failed to copy mock output file", e);
    }

    // Update job status to completed
    if (jobs.has(jobId)) {
        jobs.set(jobId, { 
            status: 'completed', 
            progress: 100, 
            resultUrl: `/output/${outputFileName}` 
        });
    }

    // Auto-delete the original uploaded file to save space
    fs.unlink(inputFileData.path, (err) => {
        if (err) console.error(`Error deleting temp file: ${inputFileData.path}`, err);
    });

    // Auto-delete job and result after 10 minutes
    setTimeout(() => {
        jobs.delete(jobId);
        fs.unlink(outputPath, () => {});
    }, 10 * 60 * 1000);
}

function getJobStatus(jobId) {
    if (!jobs.has(jobId)) {
        return null;
    }
    return jobs.get(jobId);
}

module.exports = {
    processImage,
    getJobStatus
};
