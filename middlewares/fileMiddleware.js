import { prisma } from "../lib/prisma.js";

async function ensureFileBelongsToFolder(req, res, next) {
	const fileId = Number(req.params.fileId);
	if (!Number.isInteger(fileId) || fileId <= 0) {
		return res.status(400).send('Invalid file id.');
	}
	try {
		const searchedFile = await prisma.file.findFirst({
			where: {
				id: fileId,
				folderId: req.folder.id,
			},
		});
		if (!searchedFile) {
			return res.status(404).send('File not found.');
		}
		req.fileRecord = searchedFile;
		next();
	} catch (err) {
		next(err);
	}
}

export { ensureFileBelongsToFolder };
