import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import multer from 'multer';
import { randomUUID } from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const uploadDir = join(__dirname, '..', 'uploads');

// File validation
const allowedMimeTypes = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.pdf': 'application/pdf',
	'.txt': 'text/plain',
	'.doc': 'application/msword',
	'.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
	'.zip': 'application/zip',
};

const fileFilter = (req, file, cb) => {
	const fileExtension = extname(file.originalname).toLowerCase();

	const expectedMimeType = allowedMimeTypes[fileExtension];

	if (!expectedMimeType || file.mimetype !== expectedMimeType) {
		return cb(new Error('File type not allowed.'));
	}

	return cb(null, true);
};

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadDir);
	},
	filename: (req, file, cb) => {
		const uniqueId = randomUUID();
		const extensionName = extname(file.originalname).toLowerCase();
		const generatedFileName = `${uniqueId}${extensionName}`;
		cb(null, generatedFileName);
	},
});

const upload = multer({
	storage,
	limits: {
		fileSize: 10 * 1024 * 1024,
	},
	fileFilter,
});

export { upload };
