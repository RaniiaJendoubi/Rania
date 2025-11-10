const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/usersController');
const protect = require('../middlewares/auth');
const User = require('../models/user');

// Route pour s'enregistrer
router.post('/register', registerUser);

// Route pour se connecter
router.post('/login', loginUser);


// Route pour voir tous les utilisateurs (protégée)
router.get('/', protect, async (req, res) => {
    const users = await User.find().select('-password'); // On ne montre pas les passwords
    res.json(users);
});

module.exports = router;
