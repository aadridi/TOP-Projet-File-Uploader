import { fileTypeFromFile } from 'file-type';
import { unlink } from 'node:fs/promises';

async function removeUploadedFile(filePath) {
	try {
		await unlink(filePath);
	} catch (cleanupError) {
		console.error('File cleanup failed:', cleanupError);
	}
}

async function validateFileContent(req, res, next) {
	if (!req.file) {
		return next();
	}

	try {
		const fileType = await fileTypeFromFile(req.file.path);

		if (!fileType || fileType.mime !== req.file.mimetype) {
			await removeUploadedFile(req.file.path);

			const error = new Error('File content does not match its declared type.');
			error.status = 400;

			return next(error);
		}

		return next();
	} catch (err) {
		await removeUploadedFile(req.file.path);
		return next(err);
	}
}

export { validateFileContent };
