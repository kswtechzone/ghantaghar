import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.warn("Cloudinary configuration is missing. Image uploads will fail.");
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

/**
 * Uploads a file buffer to Cloudinary using a stream.
 * Includes validation for file size (max 5MB) and resource type.
 */
export const uploadToCloudinary = (
  fileBuffer: Buffer,
  folder: string = 'hourlyplace',
  options: { 
    filename?: string; 
    maxSize?: number; // bytes
    allowedTypes?: string[]; // e.g. ['.jpg', '.png', '.pdf']
  } = {}
): Promise<{ url: string; publicId: string }> => {
  const { 
    maxSize = 5 * 1024 * 1024, // Default 5MB
    allowedTypes = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'] 
  } = options;

  return new Promise((resolve, reject) => {
    // 1. Size Validation
    if (fileBuffer.byteLength > maxSize) {
      return reject(new Error(`File size exceeds the limit of ${maxSize / (1024 * 1024)}MB`));
    }

    // 2. Type Validation (by extension if filename provided)
    if (options.filename) {
      const ext = options.filename.toLowerCase().substring(options.filename.lastIndexOf('.'));
      if (!allowedTypes.includes(ext)) {
        return reject(new Error(`File type ${ext} is not allowed. Allowed: ${allowedTypes.join(', ')}`));
      }
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `hourlyplace/${folder}`,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary Upload Error:', error);
          return reject(error);
        }
        if (!result) {
          return reject(new Error('Cloudinary upload failed: No result returned'));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    // End the stream and pipe the buffer
    uploadStream.end(fileBuffer);
  });
};

export default cloudinary;
