import express from 'express';
import { getBases, getTables, createForm, getFormById, getMyForms, deleteForm, checkWebhookStatus } from '../controllers/formController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my-forms', verifyToken, getMyForms);
router.get('/bases', verifyToken, getBases);
router.get('/tables/:baseId', verifyToken, getTables);
router.post('/create', verifyToken, createForm);
router.get('/:id', getFormById);
router.get('/:id/webhook-status', checkWebhookStatus);
router.delete('/:id', verifyToken, deleteForm);

export default router;