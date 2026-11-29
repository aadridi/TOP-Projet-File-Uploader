import { prisma } from '../lib/prisma.js';

function isAuthenticated(req, res, next) {
	if (req.isAuthenticated()) {
		return next();
	}
	return res.redirect('/log-in');
}

function isNotAuthenticated(req, res, next) {
	if (!req.isAuthenticated()) {
		return next();
	}
	return res.redirect('/');
}

async function ensureFolderOwnership(req, res, next) {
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
		req.folder = searchedFolder;
		next();
	} catch (err) {
		next(err);
	}
}

export { isAuthenticated, isNotAuthenticated, ensureFolderOwnership };
