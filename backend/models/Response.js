import mongoose from 'mongoose';

const responseSchema = new mongoose.Schema({
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true },
    airtableRecordId: { type: String, required: true },
    answers: { type: Map, of: mongoose.Schema.Types.Mixed },
    submitterName: { type: String, default: 'Anonymous' },
    submitterEmail: { type: String, default: null },
    submittedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    submittedAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    isDeletedInAirtable: { type: Boolean, default: false }
});

responseSchema.pre('save', function() {
    this.updatedAt = new Date();
});

export default mongoose.model('Response', responseSchema);