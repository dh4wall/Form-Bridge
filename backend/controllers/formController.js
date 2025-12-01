import axios from 'axios';
import Form from '../models/Form.js';
import User from '../models/User.js';
import Response from '../models/Response.js';
import { getValidAccessToken } from '../utils/tokenRefresh.js';

export const getMyForms = async (req, res) => {
    try {
        const forms = await Form.find({ userId: req.user.userId }).sort({ createdAt: -1 });
        res.json(forms);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getBases = async (req, res) => {
    try {
        const accessToken = await getValidAccessToken(req.user.userId);
        const { data } = await axios.get('https://api.airtable.com/v0/meta/bases', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        res.json(data.bases);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const getTables = async (req, res) => {
    try {
        const accessToken = await getValidAccessToken(req.user.userId);
        const { baseId } = req.params;
        const { data } = await axios.get(`https://api.airtable.com/v0/meta/bases/${baseId}/tables`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        res.json(data.tables);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const createForm = async (req, res) => {
    try {
        const { baseId, tableId, title, questions } = req.body;
        
        if (!baseId || !tableId || !questions || questions.length === 0) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const accessToken = await getValidAccessToken(req.user.userId);
        
        const supportedTypes = ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelects', 'multipleAttachments', 'url'];
        
        for (const q of questions) {
            if (!supportedTypes.includes(q.type)) {
                return res.status(400).json({ 
                    error: `Unsupported field type: ${q.type}` 
                });
            }
        }

        const processedQuestions = questions.map((q, index) => {
            let options = [];
            if (q.type === 'singleSelect' || q.type === 'multipleSelects') {
                if (q.options && q.options.length > 0) {
                    options = q.options.map(opt => {
                        if (opt.label && opt.value) return opt;
                        if (opt.name) return { label: opt.name, value: opt.name };
                        if (typeof opt === 'string') return { label: opt, value: opt };
                        return opt;
                    });
                }
            }

            return {
                questionKey: q.questionKey || `q${index}`,
                airtableFieldId: q.airtableFieldId,
                label: q.label,
                originalName: q.originalName || q.label,
                type: q.type,
                options,
                required: q.required || false,
                conditionalRules: q.conditionalRules || { logic: 'AND', conditions: [] }
            };
        });

        const form = new Form({ 
            userId: req.user.userId,
            baseId,
            tableId,
            title: title || 'Untitled Form',
            questions: processedQuestions
        });
        
        await form.save();
        
        try {
            const baseUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
            const hookUrl = `${baseUrl}/api/v1/webhooks/${form._id}`;
            
            const body = { 
                notificationUrl: hookUrl, 
                specification: { 
                    options: { 
                        filters: { 
                            dataTypes: ['tableData'], 
                            recordChangeScope: tableId 
                        } 
                    } 
                } 
            };
            
            const webhookRes = await axios.post(
                `https://api.airtable.com/v0/bases/${baseId}/webhooks`, 
                body, 
                { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
            );

            form.webhookId = webhookRes.data.id;
            await form.save();
        } catch (webhookErr) {
            // Webhook setup failed, but form still works
        }
        
        res.json({ success: true, form });
        
    } catch (e) {
        res.status(500).json({ error: e.response?.data?.error?.message || e.message });
    }
};

export const getFormById = async (req, res) => {
    try {
        const form = await Form.findById(req.params.id);
        if (!form) return res.status(404).json({ error: 'Form not found' });
        res.json(form);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const checkWebhookStatus = async (req, res) => {
    try {
        const form = await Form.findById(req.params.id);
        if (!form) return res.status(404).json({ error: 'Form not found' });
        
        res.json({
            hasWebhook: !!form.webhookId,
            webhookId: form.webhookId,
            lastCalled: form.webhookLastCalled,
            callCount: form.webhookCallCount || 0,
            webhookUrl: form.webhookId ? `${process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`}/api/v1/webhooks/${form._id}` : null
        });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

export const deleteForm = async (req, res) => {
    try {
        const form = await Form.findOneAndDelete({ 
            _id: req.params.id, 
            userId: req.user.userId 
        });
        
        if (!form) return res.status(404).json({ error: 'Form not found' });
        
        if (form.webhookId) {
            try {
                const accessToken = await getValidAccessToken(req.user.userId);
                await axios.delete(
                    `https://api.airtable.com/v0/bases/${form.baseId}/webhooks/${form.webhookId}`,
                    { headers: { Authorization: `Bearer ${accessToken}` } }
                );
            } catch (webhookErr) {
            }
        }
        
        await Response.deleteMany({ formId: form._id });
        
        res.json({ message: 'Form deleted successfully' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};
