const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE) || 2 * 1024 * 1024; // 2 MB

// Only these image types are accepted. The extension comes from this map,
// never from the user's original file name (blocks path traversal and .exe/.html etc.)
const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${ALLOWED[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED[file.mimetype]) {
      return cb(new AppError(400, 'Invalid file type. Only JPEG, PNG and WebP images are allowed.'));
    }
    return cb(null, true);
  },
});

// Check the file's real content (magic bytes) so a renamed non-image is rejected
function hasImageSignature(filePath, mimetype) {
  const buf = Buffer.alloc(12);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  if (mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mimetype === 'image/png') return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimetype === 'image/webp') return buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

// Middleware: single optional file in field "profile_picture"
function uploadProfilePicture(req, res, next) {
  upload.single('profile_picture')(req, res, (err) => {
    if (err) return next(err);
    if (req.file && !hasImageSignature(req.file.path, req.file.mimetype)) {
      removeFile(`/uploads/${req.file.filename}`);
      return next(new AppError(400, 'Invalid file content. The file is not a real JPEG, PNG or WebP image.'));
    }
    return next();
  });
}

// Delete a stored picture given its public path ("/uploads/<name>"). Safe against traversal.
function removeFile(publicPath) {
  if (!publicPath) return;
  const name = path.basename(publicPath);
  const full = path.join(UPLOAD_DIR, name);
  if (!full.startsWith(UPLOAD_DIR)) return;
  fs.unlink(full, () => {});
}

module.exports = { uploadProfilePicture, removeFile, UPLOAD_DIR, MAX_FILE_SIZE };
