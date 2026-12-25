const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Charger les projets depuis le fichier JSON
const projectsFile = path.join(__dirname, 'data', 'projects.json');
let projects = [];

try {
  projects = JSON.parse(fs.readFileSync(projectsFile, 'utf-8'));
} catch (err) {
  console.error('Erreur chargement projets:', err.message);
  projects = [];
}

// ============ ROUTES API ============

// GET tous les projets
app.get('/api/projects', (req, res) => {
  res.json(projects);
});

// GET un projet par id
app.get('/api/projects/:id', (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.id));
  if (!project) return res.status(404).json({ error: 'Projet non trouvé' });
  res.json(project);
});

// POST nouveau projet
app.post('/api/projects', (req, res) => {
  const { title, description, technologies, image, link } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Title et description requis' });
  }
  const newProject = {
    id: projects.length ? Math.max(...projects.map(p => p.id)) + 1 : 1,
    title,
    description,
    technologies: technologies || [],
    image: image || '',
    link: link || ''
  };
  projects.push(newProject);
  fs.writeFileSync(projectsFile, JSON.stringify(projects, null, 2));
  res.status(201).json(newProject);
});

// DELETE un projet
app.delete('/api/projects/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) return res.status(404).json({ error: 'Projet non trouvé' });
  projects.splice(index, 1);
  fs.writeFileSync(projectsFile, JSON.stringify(projects, null, 2));
  res.json({ message: 'Projet supprimé' });
});

// Infos du profil
app.get('/api/profile', (req, res) => {
  res.json({
    name: "Ariel Nzapanda",
    title: "Étudiant en Mathématiques et Informatique à l'UNIKIN",
    bio: "Je m'appelle Ariel Nzapanda, étudiant à l'Université de Kinshasa (UNIKIN), au département de Mathématiques et Informatique (Math-Info). Passionné par les nouvelles technologies, la programmation et le monde du numérique, je suis une personne curieuse qui aime apprendre, explorer de nouvelles idées et développer continuellement ses compétences.",
    email: "contact@example.com",
    phone: "+2439704866308",
    social: {
      instagram: "https://www.instagram.com/a_riel234",
      facebook: "https://www.facebook.com/ariel.koyakamba"
    }
  });
});

// Route par défaut
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Démarrage
app.listen(PORT, () => {
  console.log(`🚀 Serveur portfolio démarré sur http://localhost:${PORT}`);
});