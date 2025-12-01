import axios from 'axios';
import Form from '../models/Form.js';
import Response from '../models/Response.js';
import User from '../models/User.js';
import { shouldShowQuestion } from '../utils/logicEngine.js';
import { getValidAccessToken } from '../utils/tokenRefresh.js';

export const submitResponse = async (req, res) => {
    try {
        const { formId } = req.params;
        const { answers, submitterName, submitterEmail } = req.body;
        
        const form = await Form.findById(formId);
        if (!form) {
            return res.status(404).json({ error: 'Form not found' });
        }

        const fieldsToSend = {};
        
        for (const question of form.questions) {
            const isVisible = shouldShowQuestion(question.conditionalRules, answers);
            
            if (isVisible) {
                const answer = answers[question.questionKey];

                const isEmpty = answer === undefined || 
                               answer === null || 
                               answer === '' || 
                               (Array.isArray(answer) && answer.length === 0);

                if (question.required && isEmpty) {
                    return res.status(400).json({ 
                        error: `Missing required field: ${question.label}`,
                        fieldId: question.questionKey 
                    });
                }

                if (!isEmpty) {
                    if (question.type === 'multipleAttachments' && Array.isArray(answer)) {
                        fieldsToSend[question.airtableFieldId] = answer.map(file => ({
                            url: file.url
                        }));
                    } else if (question.type === 'singleSelect') {
                        fieldsToSend[question.airtableFieldId] = answer;
                    } else if (question.type === 'multipleSelects') {
                        const values = Array.isArray(answer) ? answer : [answer];
                        fieldsToSend[question.airtableFieldId] = values;
                    } else {
                        fieldsToSend[question.airtableFieldId] = answer;
                    }
                }
            }
        }

        const accessToken = await getValidAccessToken(form.userId);
        
        const atRes = await axios.post(`https://api.airtable.com/v0/${form.baseId}/${form.tableId}`, 
            { fields: fieldsToSend }, 
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );

        const response = new Response({
            formId: form._id,
            airtableRecordId: atRes.data.id,
            answers,
            submitterName: submitterName || 'Anonymous',
            submitterEmail: submitterEmail || null,
            submittedByUserId: req.user?._id || null
        });
        
        await response.save();

        res.json({ success: true, id: atRes.data.id });

    } catch (e) {
        res.status(500).json({ error: e.response?.data?.error?.message || e.message });
    }
};

export const getResponses = async (req, res) => {
    try {
        const responses = await Response.find({ formId: req.params.formId }).sort({ submittedAt: -1 });
        res.json(responses);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};