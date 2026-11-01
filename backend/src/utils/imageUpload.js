const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const resourcesDirectory = path.resolve(__dirname, '../../resources');
const maximumImageSize = 5 * 1024 * 1024;
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function ensureResourcesDirectory() {
  fs.mkdirSync(resourcesDirectory, { recursive: true });
}

function getImageExtension(fileName) {
  return path.extname(fileName).toLowerCase();
}

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    ensureResourcesDirectory();
    callback(null, resourcesDirectory);
  },
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomBytes(16).toString('hex')}${getImageExtension(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: maximumImageSize },
  fileFilter: (_req, file, callback) => {
    if (!allowedExtensions.has(getImageExtension(file.originalname))) {
      return callback(new Error('La imagen debe ser JPG, JPEG, PNG o WEBP.'));
    }
    return callback(null, true);
  },
});

function removeStoredImage(imageUrl) {
  if (!imageUrl || !imageUrl.startsWith('resources/')) return;

  const filePath = path.resolve(resourcesDirectory, path.basename(imageUrl));
  if (path.dirname(filePath) !== resourcesDirectory) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function handleImageUpload(req, res, next) {
  upload.single('imagen')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'La imagen no puede superar 5 MB.' });
    }
    return res.status(400).json({ error: error.message || 'No se pudo cargar la imagen.' });
  });
}

module.exports = {
  ensureResourcesDirectory,
  handleImageUpload,
  removeStoredImage,
};
