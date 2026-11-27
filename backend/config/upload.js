const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

let upload;

if (hasCloudinary) {
  // ── Cloudinary storage ──────────────────────────────────────────────────────
  const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
      const isVideo = file.mimetype.startsWith('video/');
      const isPdf   = file.mimetype === 'application/pdf';
      const ext     = isPdf ? '.pdf' : '';
      return {
        folder: 'elearning',
        resource_type: isVideo ? 'video' : isPdf ? 'raw' : 'image',
        public_id: `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9]/g, '_')}${ext}`,
      };
    },
  });
  upload = multer({
    storage,
    limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
  });
} else {
  // ── Local disk storage fallback (no Cloudinary keys) ───────────────────────
  const path = require('path');
  const fs   = require('fs');
  const uploadDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const diskStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext  = path.extname(file.originalname);
      const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
      cb(null, `${Date.now()}-${base}${ext}`);
    },
  });

  upload = multer({ storage: diskStorage, limits: { fileSize: 200 * 1024 * 1024 } });
}

module.exports = upload;
module.exports.hasCloudinary = hasCloudinary;
