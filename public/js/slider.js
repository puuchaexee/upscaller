// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    
    // We expose initSlider globally so uploader.js can call it when image loads
    window.initSlider = function() {
        const container = document.getElementById('comparison-slider');
        const overlay = document.getElementById('comparison-overlay');
        const handle = document.getElementById('slider-handle');
        
        let isDragging = false;

        // Reset positions
        overlay.style.width = '50%';
        handle.style.left = '50%';

        // Ensure the overlay image maintains the exact wrapper dimensions to align with the background image
        const imgEnhanced = overlay.querySelector('img');
        const setDimensions = () => {
            const rect = container.getBoundingClientRect();
            imgEnhanced.style.width = `${rect.width}px`;
            imgEnhanced.style.height = `${rect.height}px`;
        };

        setDimensions();
        // Update on resize
        window.addEventListener('resize', setDimensions);

        // Core logic
        const slide = (e) => {
            if (!isDragging) return;
            
            let clientX = e.clientX || (e.touches && e.touches[0].clientX);
            if (!clientX) return;

            const rect = container.getBoundingClientRect();
            let xPos = clientX - rect.left;
            
            // Bounds check
            if (xPos < 0) xPos = 0;
            if (xPos > rect.width) xPos = rect.width;

            const percentage = (xPos / rect.width) * 100;
            
            overlay.style.width = `${percentage}%`;
            handle.style.left = `${percentage}%`;
        };

        // Event Listeners
        handle.addEventListener('mousedown', (e) => {
            isDragging = true;
            e.preventDefault(); 
        });
        
        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            slide(e);
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        window.addEventListener('mousemove', slide);

        // Touch support
        handle.addEventListener('touchstart', (e) => {
            isDragging = true;
        }, {passive: true});

        container.addEventListener('touchstart', (e) => {
            isDragging = true;
        }, {passive: true});

        window.addEventListener('touchend', () => {
            isDragging = false;
        });

        window.addEventListener('touchmove', slide, {passive: true});
    };

});
