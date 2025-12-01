import mongoose from 'mongoose';

const formSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    baseId: { type: String, required: true },
    tableId: { type: String, required: true },
    title: { type: String, default: 'Untitled Form' },
    questions: [{
        questionKey: String,
        airtableFieldId: String,
        label: String,
        originalName: String,
        type: { 
            type: String, 
            enum: ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelects', 'multipleAttachments', 'url'] 
        },
        options: [{ 
            value: String,
            label: String
        }], 
        required: { type: Boolean, default: false },
        conditionalRules: {
            logic: { type: String, enum: ['AND', 'OR'], default: 'AND' },
            conditions: [{
                questionKey: String,
                operator: { type: String, enum: ['equals', 'notEquals', 'contains'] },
                value: mongoose.Schema.Types.Mixed
            }]
        }
    }],
    webhookId: String,
    webhookLastCalled: { type: Date },
    webhookCallCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Form', formSchema);