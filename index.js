import express from 'express';
import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import session from 'express-session';
import { PrismaSessionStore } from '@quixo3/prisma-session-store';
import { prisma } from './lib/prisma.js';
import passport from './config/passport.js';
import { indexRouter } from './routes/indexRouter.js';
import { authRouter } from './routes/authRouter.js';
import { isAuthenticated } from './middlewares/authMiddleware.js';
import { dashboardRouter } from './routes/dashboardRouter.js';
import { folderRouter } from './routes/folderRouter.js';

const app = express();
app.use(express.urlencoded({ extended: false }));

// Views config
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
app.set('view engine', 'ejs');
app.set('views', join(__dirname, 'views'));

// Session info
app.use(
	session({
		cookie: {
			maxAge: 7 * 24 * 60 * 60 * 1000,
			httpOnly: true,
			sameSite: 'lax',
			secure: false,
		},
		secret: process.env.SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
		store: new PrismaSessionStore(prisma, {
			checkPeriod: 2 * 60 * 1000, //ms - 2 minutes
			dbRecordIdIsSessionId: true,
		}),
	}),
);

// Passport Authentification config
app.use(passport.initialize());
app.use(passport.session());

// Middleware to make user object available for all views
app.use((req, res, next) => {
	res.locals.currentUser = req.user;
	next();
});

// Test authentification route
app.get('/test-auth', isAuthenticated, (req, res) => {
	console.log(req.user);
	res.send('Check the terminal');
});

app.use('/dashboard', dashboardRouter);
app.use('/folders', folderRouter);
app.use('/', indexRouter);
app.use('/', authRouter);

const PORT = 3000;
app.listen(PORT, () => {
	console.log(`Server running on PORT ${PORT}.`);
});
