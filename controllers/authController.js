import { prisma } from '../lib/prisma.js';
import bcrypt from 'bcryptjs';
import passport from '../config/passport.js';

function getSignUp(req, res) {
	res.render('sign-up-form');
}

async function postSignUp(req, res) {
	const { email, firstName, lastName, password, passwordConfirmation } = req.body;
	if (password !== passwordConfirmation) {
		return res.status(400).send("Password and Password confirmation don't match!");
	}
	try {
		const user = await prisma.user.findUnique({
			where: { email },
		});

		if (user) {
			return res.status(400).send('User already exists!');
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const newUser = await prisma.user.create({
			data: {
				email: email,
				firstName: firstName,
				lastName: lastName,
				password: hashedPassword,
			},
		});
		console.log('User created!');
		return res.redirect('/');
	} catch (err) {
		console.error(err);
		res.status(500).send('Server error!');
	}
}

function getLogIn(req, res) {
	return res.render('log-in-form');
}

function postLogIn(req, res, next) {
	const middleware = passport.authenticate('local', {
		successRedirect: '/',
		failureRedirect: '/log-in',
		failureMessage: true,
	});
	middleware(req, res, next);
}

function postLogOut(req, res, next) {
	req.logout((err) => {
		if (err) {
			return next(err);
		}
		res.redirect('/');
	});
}

export { getSignUp, postSignUp, getLogIn, postLogIn, postLogOut };
