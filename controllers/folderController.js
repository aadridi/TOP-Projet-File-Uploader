import { prisma } from '../lib/prisma.js';
import { unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function postCreateFolder(req, res, next) {
	const folderName = req.body.folderName?.trim();
	if (!folderName) {
		return res.status(400).send('Folder name is required.');
	}
	try {
		await prisma.folder.create({
			data: {
				name: folderName,
				ownerId: req.user.id,
			},
		});
		res.redirect('/dashboard');
	} catch (err) {
		next(err);
	}
}

async function getFolder(req, res, next) {
	const folderId = Number(req.params.folderId);
	if (!Number.isInteger(folderId) || folderId <= 0) {
		return res.status(400).send('Invalid folder id.');
	}
	try {
		const searchedFolder = await prisma.folder.findFirst({
			where: {
				id: folderId,
				ownerId: req.user.id,
			},
		});
		if (!searchedFolder) {
			return res.status(404).send('Folder not found.');
		}
		const searchedFiles = await prisma.file.findMany({
			where: {
				folderId: searchedFolder.id,
			},
		});
		res.render('folder', { searchedFolder, searchedFiles });
	} catch (err) {
		next(err);
	}
}

async function postUploadFile(req, res, next) {
	try {
		if (!req.file) {
			return res.status(400).send('No file uploaded.');
		}
		await prisma.file.create({
			data: {
				name: req.file.originalname,
				storageName: req.file.filename,
				mimeType: req.file.mimetype,
				size: BigInt(req.file.size),
				folderId: req.folder.id,
			},
		});
	} catch (err) {
		try {
			await unlink(req.file.path);
		} catch (cleanUpError) {
			console.error(cleanUpError);
		}
		return next(err);
	}
	res.redirect(`/folders/${req.folder.id}`);
}

async function postRenameFolder(req, res, next) {
	const newFolderName = req.body.folderName?.trim();
	try {
		if (!newFolderName) {
			return res.status(400).send('New folder name can not be empty.');
		}
		await prisma.folder.update({
			where: {
				id: req.folder.id,
			},
			data: {
				name: newFolderName,
			},
		});
		res.redirect(`/folders/${req.folder.id}`);
	} catch (err) {
		next(err);
	}
}

async function postDeleteFolder(req, res, next) {
	try {
		const filesToDelete = await prisma.file.findMany({
			where: {
				folderId: req.folder.id,
			},
		});
		for (const file of filesToDelete) {
			const filepath = join(__dirname, '..', 'uploads', file.storageName);
			try {
				await unlink(filepath);
			} catch (err) {
				if (err.code === 'ENOENT') {
					continue;
				} else {
					throw err;
				}
			}
		}
		await prisma.folder.delete({
			where: {
				id: req.folder.id,
			},
		});
		res.redirect('/dashboard');
	} catch (err) {
		next(err);
	}
}

export { postCreateFolder, getFolder, postUploadFile, postRenameFolder, postDeleteFolder };
