const mongoose = require('mongoose'); // On importe mongoose pour créer le modèle

// Définir la structure d'un utilisateur
const userSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: [true, 'Le nom est obligatoire'] // Le nom est obligatoire
    },
    email: {
        type: String,
        required: [true, 'L\'email est obligatoire'], // L'email est obligatoire
        unique: true, // L'email doit être unique
        match: [/.+\@.+\..+/, 'Email invalide'] // Vérifie le format de l'email
    },
    password: {
        type: String,
        required: [true, 'Le mot de passe est obligatoire'], // Mot de passe obligatoire
        minlength: [6, 'Le mot de passe doit avoir au moins 6 caractères'] // Minimum 6 caractères
    },
    role: {
        type: String,
        enum: ['user', 'admin'], // Seul 'user' ou 'admin' sont autorisés
        default: 'user' // Par défaut, un nouvel utilisateur est 'user'
    },
    dateCreation: {
        type: Date,
        default: Date.now // Date de création automatique
    }
});

// Création du modèle Mongoose
const User = mongoose.model('User', userSchema);

module.exports = User; // On exporte le modèle pour l'utiliser ailleurs
