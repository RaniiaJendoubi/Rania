const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');

// Charger les variables d'environnement
dotenv.config();

// Connexion à la base MongoDB
connectDB();

// Initialiser Express
const app = express();
app.use(cors());
app.use(express.json()); // permet de lire le JSON dans les requêtes

// Route test
app.get('/', (req, res) => {
    res.send('Bienvenue dans le service utilisateurs ');
});

// Routes des utilisateurs
app.use('/api/users', userRoutes);

// Démarrage du serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Serveur lancé sur le port ${PORT}`));
