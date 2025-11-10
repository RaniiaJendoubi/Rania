const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/user');

// Middleware pour protéger les routes
const protect = asyncHandler(async (req, res, next) => {
    let token;

    console.log('Headers reçus :', req.headers);

    // Vérifie si le header Authorization existe et commence par "Bearer"
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Récupérer le token
            token = req.headers.authorization.split(' ')[1];

            console.log('Token reçu :', token);

            // Vérifier le token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Ajouter l'utilisateur au req (sans le mot de passe)
            req.user = await User.findById(decoded.id).select('-password');

            next(); // Passer à la route suivante
        } catch (error) {
            console.error('Erreur JWT :', error.message);
            res.status(401);
            throw new Error('Non autorisé, token invalide');
        }
    }

    if (!token) {
        console.log('Aucun token trouvé');
        res.status(401);
        throw new Error('Non autorisé, token manquant');
    }
});

module.exports = protect;
