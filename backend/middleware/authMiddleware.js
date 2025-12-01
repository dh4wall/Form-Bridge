import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    // Try to get token from Authorization header first, then fall back to cookies
    let token = req.cookies.token;
    
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7); // Remove 'Bearer ' prefix
    }
    
    if (!token) return res.status(401).json({ error: 'Access Denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        res.status(403).json({ error: 'Invalid Token' });
    }
};

export const optionalAuth = (req, res, next) => {
    // Try to get token from Authorization header first, then fall back to cookies
    let token = req.cookies.token;
    
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7); // Remove 'Bearer ' prefix
    }
    
    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded;
        } catch (err) {
            req.user = null;
        }
    }
    next();
};