import express from 'express';
import { submitResponse, getResponses } from '../controllers/submissionController.js';
import { verifyToken, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:formId', optionalAuth, submitResponse);
router.get('/:formId/responses', verifyToken, getResponses);

export default router;