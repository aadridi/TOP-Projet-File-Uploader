import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function getFileDetails(req, res) {
	res.render('file-details', { folder: req.folder, fileRecord: req.fileRecord });
}

function downloadFile(req, res, next) {
	const filepath = join(__dirname, '..', 'uploads', req.fileRecord.storageName);

	res.download(filepath, req.fileRecord.name, (err) => {
		if (err) {
			return next(err);
		}
	});
}

export { getFileDetails, downloadFile };
