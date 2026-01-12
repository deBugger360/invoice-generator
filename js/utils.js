// js/utils.js
export const compressImage = (file) => {
    return new Promise((resolve, reject) => {
        // Validation: Ensure it's actually an image
        if (!file.type.startsWith('image/')) {
            reject('File is not an image');
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;

            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 300; // Standardize logo width
                const scale = MAX_WIDTH / img.width;
                
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scale;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                // Convert to WebP for superior compression, fallback to JPEG
                const compressedDataUrl = canvas.toDataURL('image/webp', 0.7);
                
                // Final Check: Is it under 1MB?
                const sizeInBytes = Math.round((compressedDataUrl.length * 3) / 4);
                if (sizeInBytes > 1024 * 1024) {
                    reject("Image still too large after compression.");
                } else {
                    console.log(`Image compressed: ${Math.round(sizeInBytes/1024)}KB`);
                    resolve(compressedDataUrl);
                }
            };
        };
        reader.onerror = (err) => reject(err);
    });
};