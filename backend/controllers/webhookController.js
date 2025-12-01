import axios from 'axios';
import Form from '../models/Form.js';
import Response from '../models/Response.js';
import { getValidAccessToken } from '../utils/tokenRefresh.js';

export const handleAirtableWebhook = async (req, res) => {
    const { formId } = req.params;
    
    res.status(200).send('OK');
    
    try {
        const form = await Form.findById(formId);
        if (!form || !form.webhookId) return;
        
        form.webhookLastCalled = new Date();
        form.webhookCallCount = (form.webhookCallCount || 0) + 1;
        await form.save();
        
        const accessToken = await getValidAccessToken(form.userId);
        
        let cursor = null;
        let mightHaveMore = true;

        while (mightHaveMore) {
            const url = `https://api.airtable.com/v0/bases/${form.baseId}/webhooks/${form.webhookId}/payloads`;
            const params = cursor ? { cursor } : {};
            
            const { data } = await axios.get(url, {
                headers: { Authorization: `Bearer ${accessToken}` },
                params
            });

            const payloads = data.payloads || [];
            cursor = data.cursor;
            mightHaveMore = data.mightHaveMore || false;

            for (const payload of payloads) {
                if (payload.changedTablesById && payload.changedTablesById[form.tableId]) {
                    const tableChanges = payload.changedTablesById[form.tableId];
                    
                    if (tableChanges.changedRecordsById) {
                        for (const [recordId, changes] of Object.entries(tableChanges.changedRecordsById)) {
                            const response = await Response.findOne({ airtableRecordId: recordId });
                            
                            if (!response) continue;
                            
                            if (changes.current && changes.current.cellValuesByFieldId) {
                                const updatedAnswers = {};
                                if (response.answers instanceof Map) {
                                    response.answers.forEach((value, key) => {
                                        updatedAnswers[key] = value;
                                    });
                                } else {
                                    Object.assign(updatedAnswers, response.answers);
                                }
                                
                                for (const [airtableFieldId, fieldValue] of Object.entries(changes.current.cellValuesByFieldId)) {
                                    const question = form.questions.find(q => q.airtableFieldId === airtableFieldId);
                                    if (question) {
                                        updatedAnswers[question.questionKey] = fieldValue;
                                    }
                                }
                                
                                response.answers = updatedAnswers;
                                await response.save();
                            }
                        }
                    }
                    
                    if (tableChanges.destroyedRecordIds && tableChanges.destroyedRecordIds.length > 0) {
                        for (const recordId of tableChanges.destroyedRecordIds) {
                            await Response.findOneAndUpdate(
                                { airtableRecordId: recordId },
                                { isDeletedInAirtable: true }
                            );
                        }
                    }
                }

                if (payload.destroyedRecordIds && payload.destroyedRecordIds.length > 0) {
                    for (const recordId of payload.destroyedRecordIds) {
                        await Response.findOneAndUpdate(
                            { airtableRecordId: recordId },
                            { isDeletedInAirtable: true }
                        );
                    }
                }
            }
        }

        if (cursor) {
            await axios.post(
                `https://api.airtable.com/v0/bases/${form.baseId}/webhooks/${form.webhookId}/refresh?cursor=${cursor}`,
                {},
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
        }

    } catch (e) {
    }
};

export const checkWebhookStatus = async (req, res) => {
    try {
        const { formId } = req.params;
        const form = await Form.findById(formId);
        
        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        const accessToken = await getValidAccessToken(form.userId);
        
        if (!form.webhookId) {
            return res.json({ 
                status: 'no_webhook',
                message: 'No webhook configured for this form'
            });
        }

        const { data } = await axios.get(
            `https://api.airtable.com/v0/bases/${form.baseId}/webhooks/${form.webhookId}`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const payloadsData = await axios.get(
            `https://api.airtable.com/v0/bases/${form.baseId}/webhooks/${form.webhookId}/payloads`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        res.json({
            status: 'active',
            webhook: {
                id: data.id,
                isHookEnabled: data.isHookEnabled,
                cursorLastUpdated: data.cursorLastUpdated,
                lastNotificationResult: data.lastNotificationResult,
                expirationTime: data.expirationTime
            },
            payloads: {
                total: payloadsData.data.payloads?.length || 0,
                cursor: payloadsData.data.cursor,
                mightHaveMore: payloadsData.data.mightHaveMore
            }
        });

    } catch (e) {
        res.status(500).json({ 
            error: e.message,
            details: e.response?.data 
        });
    }
};
