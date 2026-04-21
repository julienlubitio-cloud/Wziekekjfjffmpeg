const express = require('express');
const ffmpeg = require('fluent-ffmpeg');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(cors());
app.use(express.json());

// Routes de diagnostic
app.get('/', (req, res) => {
    res.send(`🚀 API ClipForge en ligne ! Moteur FFmpeg prêt.`);
});

// Route principale de l'API
app.post('/api/cut', upload.single('video'), (req, res) => {
    if (!req.file) return res.status(400).send('Erreur : Vidéo manquante.');

    const settings = JSON.parse(req.body.settings);
    const outputPath = path.join(__dirname, 'outputs', `hd-clip-${Date.now()}.mp4`);

    console.log(`🎬 Traitement API : ${req.file.originalname} (Start: ${settings.start}s)`);

    ffmpeg(req.file.path)
        .setStartTime(settings.start)
        .setDuration(settings.duration)
        .videoCodec('libx264')
        .outputOptions([
            '-crf 18',        // Qualité maximale
            '-preset fast',   // Vitesse d'encodage
            '-pix_fmt yuv420p'// Format compatible TikTok/Mobile
        ])
        .on('error', (err) => {
            console.error('❌ FFmpeg Error:', err);
            res.status(500).send('Erreur lors du traitement HD.');
        })
        .on('end', () => {
            console.log('✅ Traitement terminé. Envoi du fichier...');
            res.download(outputPath, (err) => {
                // Nettoyage automatique des fichiers pour ne pas saturer le serveur
                if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
                if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
            });
        })
        .save(outputPath);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('============================================');
    console.log('🔥 CLIPFORGE API NATIVE DÉMARRÉE');
    console.log(`📍 Port : ${PORT}`);
    console.log(`🎥 Qualité : HD Native (libx264)`);
    console.log('============================================');
});