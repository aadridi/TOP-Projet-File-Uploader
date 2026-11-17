import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';

// Passport LocalStrategy
passport.use(
	new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
		try {
			const user = await prisma.user.findUnique({
				where: {
					email: email,
				},
			});
			if (!user) {
				return done(null, false, { message: 'Incorrect username/email' });
			}
			const match = await bcrypt.compare(password, user.password);
			if (!match) {
				return done(null, false, { message: 'Incorrect email or password.' });
			}
			return done(null, {
				id: user.id,
				email: user.email,
				firstName: user.firstName,
				lastName: user.lastName,
			});
		} catch (err) {
			return done(err);
		}
	}),
);

passport.serializeUser((user, done) => {
	done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
	try {
		if (typeof id !== 'number') {
			return done(new Error('Invalid user ID'));
		}
		const user = await prisma.user.findUnique({
			where: {
				id: id,
			},
			select: {
				id: true,
				email: true,
				firstName: true,
				lastName: true,
			},
		});
		if (user) {
			done(null, user);
		} else {
			done(null, false);
		}
	} catch (err) {
		done(err);
	}
});

export default passport;
