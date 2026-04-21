FROM node:18

# Installation système de FFmpeg (HD & 60 FPS garantis)
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

# Dossier de l'application
WORKDIR /app

# Installation des dépendances
COPY package*.json ./
RUN npm install

# Copie du code source
COPY . .

# Préparation des dossiers temporaires
RUN mkdir -p uploads outputs

# Port pour Render
EXPOSE 3000

# Commande de démarrage
CMD ["npm", "start"]
