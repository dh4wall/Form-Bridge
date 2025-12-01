import axios from 'axios';
import User from '../models/User.js';

export async function getValidAccessToken(userId) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }

    const now = new Date();
    const expiresAt = new Date(user.tokenExpiresAt);

    if (now < expiresAt) {
        return user.accessToken;
    }

    console.log('Token expired, refreshing...');

    try {
        const response = await axios.post('https://airtable.com/oauth2/v1/token', {
            grant_type: 'refresh_token',
            refresh_token: user.refreshToken,
            client_id: process.env.AIRTABLE_CLIENT_ID
        }, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            auth: {
                username: process.env.AIRTABLE_CLIENT_ID,
                password: process.env.AIRTABLE_CLIENT_SECRET
            }
        });

        user.accessToken = response.data.access_token;
        user.refreshToken = response.data.refresh_token;
        user.tokenExpiresAt = new Date(Date.now() + response.data.expires_in * 1000);
        await user.save();

        console.log('Token refreshed successfully');
        return user.accessToken;
    } catch (error) {
        console.error('Token refresh failed:', error.response?.data || error.message);
        throw new Error('Failed to refresh access token. User needs to re-authenticate.');
    }
}
