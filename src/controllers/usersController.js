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
        password: hashedPassword,
        role: req.body.role || 'user' // Par défaut, le rôle est 'user'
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



//  Mettre à jour un utilisateur
const updateUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('Utilisateur non trouvé');
    }
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Action non autorisée');
    }


    // Mettre à jour seulement les champs fournis
    user.nom = req.body.nom || user.nom;
    user.email = req.body.email || user.email;

    // Seul un admin peut changer le rôle
    if (req.user.role === 'admin' && req.body.role) {
        user.role = req.body.role;
    }

    const updatedUser = await user.save();
    const { password, ...userWithoutPassword } = updatedUser.toObject();
    res.json(userWithoutPassword);
});

// : Supprimer un utilisateur
const deleteUser = asyncHandler(async (req, res) => {
    //chercher l'utilisateur par ID 
    const user = await User.findById(req.params.id);

    if (!user) {
        res.status(404);
        throw new Error('Utilisateur non trouvé');
    }

    // Sécurité : seul l’utilisateur lui-même ou un admin peut supprimer
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Action non autorisée');
    }
    const userDeleted = await User.findByIdAndDelete(req.params.id);

    if (!userDeleted) {
        return res.status(404).json({ message: 'Utilisateur non trouvé ou déjà supprimé' });
    }

    res.json({ message: 'Utilisateur supprimé avec succès' });
});

// Récupérer le profil d’un utilisateur par ID
const getUserById = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id).select('-password'); // ne pas renvoyer le mot de passe

    if (!user) {
        res.status(404);
        throw new Error('Utilisateur non trouvé');
    }

    // Sécurité : seul l’utilisateur ou un admin peut voir
    if (req.user.id !== user.id && req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Action non autorisée');
    }

    res.json(user);
});

// Récupérer tous les utilisateurs (admin uniquement)
const getAllUsers = asyncHandler(async (req, res) => {
    if (req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Action non autorisée');
    }

    const users = await User.find().select('-password');
    res.json(users);
});


// Exporter les fonctions pour les utiliser dans les routes
module.exports = {
    registerUser,
    loginUser,
    updateUser,
    deleteUser,
    getUserById,
    getAllUsers
};  