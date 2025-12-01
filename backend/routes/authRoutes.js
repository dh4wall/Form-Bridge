import express from 'express';
import { login, callback, getMe, logout} from '../controllers/authController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/login', login);
router.get('/callback', callback);
router.get('/me', verifyToken, getMe);
router.post('/logout', logout);

export default router;