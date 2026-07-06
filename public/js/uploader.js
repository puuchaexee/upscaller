document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const startBtn = document.getElementById('start-btn');
    const workspaceGrid = document.querySelector('.workspace-grid');
    const resultView = document.getElementById('result-view');
    const processingOverlay = document.getElementById('processing-overlay');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    
    let selectedFile = null;

    // --- Drag & Drop Handlers ---
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
            handleFileSelection(fileInput.files[0]);
        }
    });

    function handleFileSelection(file) {
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Invalid file format. Please upload JPG, PNG, or WEBP.');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            alert('File exceeds 10MB limit.');
            return;
        }

        selectedFile = file;
        
        // Update UI to show selection
        const reader = new FileReader();
        reader.onload = (e) => {
            dropZone.innerHTML = `
                <img src="${e.target.result}" style="max-height: 200px; border-radius: 8px; object-fit: contain;">
                <p style="margin-top: 1rem; font-weight: 500;">${file.name}</p>
                <button class="btn btn-secondary btn-sm" style="margin-top: 1rem;" onclick="document.getElementById('file-input').click(event); event.stopPropagation();">Change Image</button>
            `;
            // Enable start button
            startBtn.disabled = false;

            // Set original image in slider prematurely
            document.getElementById('img-original').src = e.target.result;
            // Generate stats mock
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                const mbSize = (file.size / (1024*1024)).toFixed(2);
                document.getElementById('stat-orig-res').innerText = `${img.width}x${img.height} • ${mbSize}MB`;
                
                // Estimate enhanced stats based on selected multiplier
                const mult = parseInt(document.querySelector('.multiplier-btn.active').dataset.val);
                document.getElementById('stat-enh-res').innerText = `${img.width * mult}x${img.height * mult} • ~${(mbSize * mult * 1.5).toFixed(2)}MB`;
            };
        };
        reader.readAsDataURL(file);
    }

    // --- Processing & API Simulation ---
    startBtn.addEventListener('click', async () => {
        if (!selectedFile) return;

        // Show processing overlay
        processingOverlay.classList.remove('hidden');
        dropZone.style.pointerEvents = 'none';
        startBtn.disabled = true;

        const multiplier = document.querySelector('.multiplier-btn.active').dataset.val;
        const faceEnhance = document.getElementById('face-enhance').checked;
        const bgEnhance = document.getElementById('bg-enhance').checked;

        try {
            // NOTE: In a real app with Node installed, we would use FormData and POST to /api/upload.
            // Since Node is not installed on the user's system, we simulate the backend entirely in the frontend for demonstration purposes!
            
            simulateBackendProcessing(selectedFile, multiplier);

        } catch (error) {
            console.error(error);
            alert("An error occurred during processing.");
            processingOverlay.classList.add('hidden');
            startBtn.disabled = false;
        }
    });

    function simulateBackendProcessing(file, multiplier) {
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.floor(Math.random() * 15) + 5;
            if (progress >= 100) progress = 100;
            
            updateProgressText(progress);

            if (progress >= 100) {
                clearInterval(interval);
                
                setTimeout(() => {
                    processingOverlay.classList.add('hidden');
                    showResults(file);
                }, 500);
            }
        }, 800);
    }

    function updateProgressText(progress) {
        progressFill.style.width = `${progress}%`;
        progressPercent.innerText = `${progress}%`;
        
        let tx = document.querySelector('.processing-text');
        if (progress > 30) tx.innerText = "Enhancing details...";
        if (progress > 60) tx.innerText = "Applying AI filters...";
        if (progress > 90) tx.innerText = "Finalizing image...";
    }

    function showResults(originalFile) {
        workspaceGrid.classList.add('hidden');
        resultView.classList.remove('hidden');

        const reader = new FileReader();
        reader.onload = (e) => {
            const resultImg = document.getElementById('img-enhanced');
            resultImg.src = e.target.result;
            // Fake the high-res look via CSS contrast/brightness for the demo
            resultImg.style.filter = "contrast(1.1) brightness(1.05) saturate(1.2)";
            
            // Setup download button
            const downloadBtn = document.getElementById('download-btn');
            
            // Create a canvas to bake the CSS filter into a downloadable image
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.filter = "contrast(1.1) brightness(1.05) saturate(1.2)";
                ctx.drawImage(img, 0, 0);
                
                // Set the href to the new filtered image
                downloadBtn.href = canvas.toDataURL(originalFile.type);
                downloadBtn.download = `Enhanced_${originalFile.name}`;
            };
            img.src = e.target.result;
            
            // Re-init slider
            if(window.initSlider) window.initSlider();
        };
        reader.readAsDataURL(originalFile);
    }

    // Reset Flow
    document.getElementById('reset-btn').addEventListener('click', () => {
        selectedFile = null;
        resultView.classList.add('hidden');
        workspaceGrid.classList.remove('hidden');
        
        // Reset dropzone
        dropZone.innerHTML = `
            <div class="upload-content">
                <div class="upload-icon">
                    <i class="fa-regular fa-image"></i>
                    <div class="upload-icon-overlay"><i class="fa-solid fa-plus"></i></div>
                </div>
                <h3>Drag & Drop your image</h3>
                <p>or click to browse from your computer</p>
                <span class="file-limits">Supports: JPG, PNG, WEBP (Max 10MB)</span>
            </div>
        `;
        dropZone.style.pointerEvents = 'auto';
        startBtn.disabled = true;
        progressFill.style.width = '0%';
        progressPercent.innerText = '0%';
        document.querySelector('.processing-text').innerText = 'AI is working its magic...';
    });
});
