const asyncHandler = require('express-async-handler'); // Pour gérer les erreurs async facilement
const User = require('../models/user'); // Notre modèle User
const bcrypt = require('bcryptjs'); // Pour hasher les mots de passe
const jwt = require('jsonwebtoken'); // Pour créer des tokens JWT(json web token) 

// Register : créer un nouvel utilisateur
const registerUser = asyncHandler(async (req, res) => {
    const { nom, email, password } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('Utilisateur déjà existant');
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Créer l'utilisateur
    const user = await User.create({
        nom,
        email,
        password: hashedPassword
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            nom: user.nom,
            email: user.email,
            role: user.role,
            token: generateToken(user._id) // Génération du JWT
        });
    } else {
        res.status(400);
        throw new Error('Données invalides');
    }
});

//  Login : authentifier un utilisateur
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
        res.json({
            _id: user._id,
            nom: user.nom,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });
    } else {
        res.status(401);
        throw new Error('Email ou mot de passe invalide');
    }
});

//  Générer un token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d' // Le token expire dans 30 jours
    });
};

// Exporter les fonctions pour les utiliser dans les routes
module.exports = {
    registerUser,
    loginUser
};
