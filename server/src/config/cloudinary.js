const cloudinary = require('cloudinary').v2;
const env = require('./env');
const ApiError = require('../utils/ApiError');

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
});

/**
 * Uploads a single Multer memory buffer to Cloudinary.
 */
function uploadBuffer(buffer, folder = 'nammafix/complaints') {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    throw new ApiError(500, 'Cloudinary credentials are not configured on the server.');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(new ApiError(502, `Image upload failed: ${error.message}`));
        return resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

/**
 * Uploads an array of Multer files to Cloudinary.
 */
async function uploadImages(files = [], folder = 'nammafix/complaints') {
  if (!files || files.length === 0) return [];
  return Promise.all(files.map((file) => uploadBuffer(file.buffer, folder)));
}

module.exports = { cloudinary, uploadImages };
