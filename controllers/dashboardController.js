import { prisma } from '../lib/prisma.js';

async function getDashboard(req, res) {
	const currentUser = req.user;
	const folders = await prisma.folder.findMany({
		where: { ownerId: currentUser.id }
	});
	res.render('dashboard', { currentUser, folders });
}

export { getDashboard };
