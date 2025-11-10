const express = require('express');
const router = express.Router();
const {
    registerUser,
    loginUser,
    updateUser,
    deleteUser,
    getUserById,
    getAllUsers
} = require('../controllers/usersController');

const protect = require('../middlewares/auth');

// Route pour s'enregistrer
router.post('/register', registerUser);

// Route pour se connecter
router.post('/login', loginUser);

router.put('/:id', protect, updateUser);
router.delete('/:id', protect, deleteUser);
router.get('/:id', protect, getUserById);
router.get('/', protect, getAllUsers);

module.exports = router;
