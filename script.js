document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const browseBtn = document.getElementById('browse-btn');
    const uploadContent = document.querySelector('.upload-content');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const fileNameDisplay = document.getElementById('file-name');
    const removeBtn = document.getElementById('remove-btn');
    
    const formatSelect = document.getElementById('format-select');
    const qualityGroup = document.getElementById('quality-group');
    const qualitySlider = document.getElementById('quality-slider');
    const qualityValue = document.getElementById('quality-value');
    const convertBtn = document.getElementById('convert-btn');
    
    const resultSection = document.getElementById('result-section');
    const downloadLink = document.getElementById('download-link');

    let currentFile = null;

    // --- Event Listeners for File Selection ---

    browseBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // Drag and Drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-active');
    });

    ['dragleave', 'dragend'].forEach(type => {
        dropZone.addEventListener(type, (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-active');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-active');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // --- File Handling ---

    function handleFile(file) {
        if (!file.type.match('image.*')) {
            alert('Please select a valid image file (PNG, JPG, WEBP).');
            return;
        }

        currentFile = file;
        fileNameDisplay.textContent = file.name;

        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            
            // UI Updates
            uploadContent.classList.add('hidden');
            previewContainer.classList.remove('hidden');
            convertBtn.disabled = false;
            resultSection.classList.add('hidden'); // Hide result if previously shown
            
            // Automatically suggest format based on input, or default to a change
            updateQualityVisibility();
        };
        reader.readAsDataURL(file);
    }

    // Remove Image
    removeBtn.addEventListener('click', () => {
        currentFile = null;
        fileInput.value = '';
        imagePreview.src = '';
        uploadContent.classList.remove('hidden');
        previewContainer.classList.add('hidden');
        convertBtn.disabled = true;
        resultSection.classList.add('hidden');
    });

    // --- Controls ---

    formatSelect.addEventListener('change', () => {
        updateQualityVisibility();
        resultSection.classList.add('hidden'); // Reset result when format changes
    });

    qualitySlider.addEventListener('input', (e) => {
        qualityValue.textContent = e.target.value;
    });

    function updateQualityVisibility() {
        const format = formatSelect.value;
        if (format === 'image/jpeg' || format === 'image/webp') {
            qualityGroup.style.display = 'flex';
        } else {
            qualityGroup.style.display = 'none';
        }
    }

    // --- Conversion Logic ---

    convertBtn.addEventListener('click', () => {
        if (!currentFile) return;

        // Visual feedback
        const originalText = convertBtn.textContent;
        convertBtn.textContent = 'Converting...';
        convertBtn.disabled = true;

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');

            // Draw image to canvas
            ctx.drawImage(img, 0, 0);

            // Get target format and quality
            const targetFormat = formatSelect.value;
            let quality = undefined;
            if (targetFormat === 'image/jpeg' || targetFormat === 'image/webp') {
                quality = parseFloat(qualitySlider.value);
            }

            // Perform conversion to Blob
            canvas.toBlob((blob) => {
                if (!blob) {
                    alert('Conversion failed. Please try a different image.');
                    convertBtn.textContent = originalText;
                    convertBtn.disabled = false;
                    return;
                }

                const url = URL.createObjectURL(blob);
                
                // Construct new filename
                const originalName = currentFile.name;
                const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
                let extension = 'png';
                if (targetFormat === 'image/jpeg') extension = 'jpg';
                if (targetFormat === 'image/webp') extension = 'webp';
                
                const newFilename = `${nameWithoutExt}-converted.${extension}`;

                // Update download link
                downloadLink.href = url;
                downloadLink.download = newFilename;

                // Show result section
                resultSection.classList.remove('hidden');
                
                // Reset button
                convertBtn.textContent = originalText;
                convertBtn.disabled = false;

            }, targetFormat, quality);
        };
        
        // Handle cross-origin issues if any (usually fine for local files read via FileReader)
        img.src = imagePreview.src;
    });
});
