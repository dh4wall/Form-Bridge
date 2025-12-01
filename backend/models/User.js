import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    airtableUserId: { type: String, required: true, unique: true },
    email: String,
    accessToken: String,
    refreshToken: String,
    tokenExpiresAt: Date
});

export default mongoose.model('User', userSchema);