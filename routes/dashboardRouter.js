import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import { isAuthenticated } from '../middlewares/authMiddleware.js';

const dashboardRouter = Router();

dashboardRouter.get('/', isAuthenticated, getDashboard);

export { dashboardRouter };
