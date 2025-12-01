import axios from 'axios';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';

const pkceStore = new Map();

const encodeBase64URL = (str) => {
    return str.toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=/g, '');
};

const generateSHA256 = (buffer) => {
    return crypto.createHash('sha256').update(buffer).digest();
};

export const login = (req, res) => {
    const state = crypto.randomBytes(16).toString('hex');
    const codeVerifier = encodeBase64URL(crypto.randomBytes(32));
    const codeChallenge = encodeBase64URL(generateSHA256(codeVerifier));

    pkceStore.set(state, codeVerifier);

    const protocol = req.protocol;
    const host = req.get('host');
    const redirectUri = `${protocol}://${host}/api/v1/auth/callback`;

    const authParams = new URLSearchParams({
        client_id: process.env.AIRTABLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'data.records:read data.records:write schema.bases:read webhook:manage',
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
    });

    res.redirect(`https://airtable.com/oauth2/v1/authorize?${authParams.toString()}`);
};

export const callback = async (req, res) => {
    const { code, state, error } = req.query;

    if (error) {
        return res.status(400).send(error);
    }
    
    const codeVerifier = pkceStore.get(state);
    if (!codeVerifier) {
        return res.status(400).send('Invalid state');
    }
    pkceStore.delete(state);

    try {
        const protocol = req.protocol;
        const host = req.get('host');
        const redirectUri = `${protocol}://${host}/api/v1/auth/callback`;

        const authHeader = Buffer.from(
            `${process.env.AIRTABLE_CLIENT_ID}:${process.env.AIRTABLE_CLIENT_SECRET}`
        ).toString('base64');
        
        const tokenResponse = await axios.post(
            'https://airtable.com/oauth2/v1/token', 
            new URLSearchParams({
                code,
                redirect_uri: redirectUri,
                grant_type: 'authorization_code',
                code_verifier: codeVerifier
            }), 
            {
                headers: { Authorization: `Basic ${authHeader}` }
            }
        );

        const { access_token, refresh_token, expires_in } = tokenResponse.data;
        
        const whoamiResponse = await axios.get('https://api.airtable.com/v0/meta/whoami', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const airtableUserId = whoamiResponse.data.id;
        
        let user = await User.findOne({ airtableUserId });

        if (!user) {
            user = new User({ 
                airtableUserId, 
                email: whoamiResponse.data.email 
            });
        }
        
        user.accessToken = access_token;
        user.refreshToken = refresh_token;
        user.tokenExpiresAt = new Date(Date.now() + expires_in * 1000);
        await user.save();

        const jwtToken = jwt.sign(
            { userId: user._id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        const redirectUrl = `${process.env.CLIENT_URL}/auth-success?token=${jwtToken}`;

        res.redirect(redirectUrl);

    } catch (e) {
        res.status(500).send('Authentication failed');
    }
};

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select('-accessToken -refreshToken');
        res.json({ user });
    } catch (e) {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

export const logout = (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out' });
};
