import express from 'express';
import { handleAirtableWebhook, checkWebhookStatus } from '../controllers/webhookController.js';

const router = express.Router();

router.post('/:formId', handleAirtableWebhook);
router.get('/status/:formId', checkWebhookStatus);

export default router;