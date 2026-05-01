const fs = require('fs');
const path = require('path');

let db = {
    users: { 
        'Na4uki': { password: 'ddlcTop', isAdmin: true, stars: 10000, verified: true, premium: 'super' } 
    },
    chats: {},
    channels: {
        'istok_info': { id: 'istok_info', name: '📢 IStok Информация', verified: true, subscribers: [], posts: [] }
    },
    bots: {
        'support_bot': { id: 'support_bot', name: '🆘 Поддержка', isSupport: true }
    }
};

module.exports = async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') return res.status(200).end();
    
    const { method, query, body } = req;
    const action = query.action || 'root';
    
    try {
        if (action === 'login' || req.url?.includes('login')) {
            const { username, password } = body;
            const user = db.users[username];
            if (!user) return res.json({ error: 'Не найден' });
            if (user.password !== password) return res.json({ error: 'Пароль' });
            return res.json({ user: { username, isAdmin: user.isAdmin, stars: user.stars, verified: user.verified, premium: user.premium } });
        }
        
        if (action === 'register' || req.url?.includes('register')) {
            const { username, password } = body;
            if (db.users[username]) return res.json({ error: 'Существует' });
            db.users[username] = { password, stars: 100 };
            return res.json({ status: 'ok' });
        }
        
        if (action === 'users' || req.url?.includes('users')) {
            const users = Object.entries(db.users).map(([u, d]) => ({ 
                username: u, isAdmin: d.isAdmin, verified: d.verified, 
                stars: d.stars, premium: d.premium 
            }));
            return res.json({ users });
        }
        
        if (action === 'send' || req.url?.includes('send')) {
            const { to, text } = body;
            const from = body.from || 'user';
            const chatId = [from, to].sort().join('_');
            if (!db.chats[chatId]) db.chats[chatId] = { messages: [] };
            db.chats[chatId].messages.push({ 
                from, text, 
                time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) 
            });
            return res.json({ status: 'ok' });
        }
        
        if (action === 'chat' || req.url?.includes('chat')) {
            const chatId = query.id || query.chat_id;
            return res.json(db.chats[chatId] || { messages: [] });
        }
        
        if (action === 'channels' || req.url?.includes('channels')) {
            return res.json({ channels: Object.values(db.channels) });
        }
        
        if (action === 'bots' || req.url?.includes('bots')) {
            return res.json({ bots: Object.values(db.bots) });
        }
        
        return res.json({ status: 'IStok API', version: 'Vercel' });
    } catch(e) {
        return res.json({ error: 'Ошибка' });
    }
};