import { Router } from 'express';
import { getSignUp, postSignUp, getLogIn, postLogIn, postLogOut } from '../controllers/authController.js';

const authRouter = Router();

// Sign-Up
authRouter.get('/sign-up', getSignUp);
authRouter.post('/sign-up', postSignUp);

// Authentification / Log-In / Log-Out
authRouter.get('/log-in', getLogIn);
authRouter.post('/log-in', postLogIn);
authRouter.post('/log-out', postLogOut);

export { authRouter };
