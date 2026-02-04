# MGJ Secteur Quartier Mutoshi - Site Web Officiel

![MGJ Mutoshi TV](https://img.shields.io/badge/MGJ-Mutoshi%20TV-e94560?style=for-the-badge)
![Version](https://img.shields.io/badge/version-2.0-blue?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-green?style=for-the-badge)

## 📖 À Propos

Site web officiel de l'église **MGJ Secteur Quartier Mutoshi** à Kolwezi, République Démocratique du Congo. Une plateforme moderne pour diffuser en direct les cultes, partager des enseignements bibliques, et connecter la communauté.

## ✨ Fonctionnalités Principales

### 🎥 Streaming en Direct
- Diffusion en direct via YouTube
- Lecteur vidéo intégré avec contrôles personnalisés
- Chat en temps réel
- Statistiques de diffusion
- Mode picture-in-picture
- Partage facile sur les réseaux sociaux

### 💝 Système de Donations
- Interface intuitive et sécurisée
- Multiples méthodes de paiement:
  - Mobile Money (M-Pesa, Airtel Money, Orange Money)
  - Virement bancaire
  - Espèces
- Dons uniques ou mensuels
- Reçus automatiques
- Statistiques en temps réel
- Objectifs de donation avec progression

### 📺 Replays & Enseignements
- Bibliothèque de vidéos
- Catégorisation par type d'émission
- Recherche avancée
- Lecture optimisée
- Téléchargement (si activé)

### 📅 Programme Hebdomadaire
- **Lundi & Jeudi** : Culte Hebdomadaire (15h30 - 19h00)
- **Mardi** : 60 Minutes avec Jésus Christ (Journée)
- **Mercredi & Vendredi** : Culte de Délivrance + Réception Pastorale
- **Samedi** : Culte des Femmes Dynamiques (08h00 - 12h00)
- **Dimanche** : Culte Francophone (17h00 - 19h00)

### 🎵 Louange & Adoration
- Collection de chants
- Chorales et groupes de louange
- Lecteur audio intégré
- Paroles disponibles

### 🎛️ Panneau d'Administration
- Tableau de bord complet
- Gestion des donations
- Gestion des vidéos et émissions
- Messages et intentions de prière
- Abonnés newsletter
- Configuration YouTube
- Paramètres de l'église

## 🎨 Nouvelles Améliorations (v2.0)

### Design Moderne
✅ **Glassmorphism** - Effets de verre translucide  
✅ **Animations fluides** - Transitions et micro-interactions  
✅ **Parallax scrolling** - Effets de profondeur  
✅ **Gradient dynamiques** - Dégradés animés  
✅ **Dark mode** - Basculement thème sombre/clair  

### Performance
✅ **Lazy loading** - Chargement optimisé des images  
✅ **Code splitting** - JavaScript modulaire  
✅ **CSS optimisé** - Styles critiques en inline  
✅ **Compression** - Assets minifiés  
✅ **Cache intelligent** - Stratégie de mise en cache  

### Accessibilité
✅ **Keyboard navigation** - Navigation au clavier complète  
✅ **Screen readers** - Support des lecteurs d'écran  
✅ **ARIA labels** - Attributs d'accessibilité  
✅ **Contraste** - Ratios de contraste WCAG AA  
✅ **Reduced motion** - Respect des préférences utilisateur  

### Expérience Utilisateur
✅ **Scroll animations** - Animations au défilement  
✅ **Form validation** - Validation en temps réel  
✅ **Toast notifications** - Notifications élégantes  
✅ **Loading states** - États de chargement  
✅ **Error handling** - Gestion d'erreurs robuste  
✅ **Search functionality** - Recherche avancée  

## 🚀 Technologies Utilisées

- **HTML5** - Structure sémantique
- **CSS3** - Styles modernes et animations
- **JavaScript (ES6+)** - Fonctionnalités interactives
- **YouTube API** - Intégration streaming
- **Font Awesome** - Icônes
- **LocalStorage** - Stockage local des données

## 📁 Structure du Projet

```
webapp/
├── index.html              # Page principale
├── style.css              # Styles de base
├── improvements.css       # Améliorations CSS v2.0
├── script.js              # JavaScript principal
├── enhancements.js        # Fonctionnalités v2.0
└── README.md              # Documentation
```

## 🛠️ Installation & Configuration

### 1. Clone du projet
```bash
git clone https://github.com/Josue1502-hub/ministeres-generation-joel-secteur-quartier-mutoshi.git
cd ministeres-generation-joel-secteur-quartier-mutoshi
```

### 2. Configuration YouTube

1. Obtenir une clé API YouTube:
   - Aller sur [Google Cloud Console](https://console.cloud.google.com/)
   - Créer un projet
   - Activer l'API YouTube Data v3
   - Créer une clé API

2. Configurer dans le panneau admin:
   - Cliquer sur l'icône ⚙️ en haut à droite
   - Se connecter (admin / admin123)
   - Aller dans "Paramètres" > "Configuration YouTube"
   - Entrer votre ID de chaîne et clé API

### 3. Lancement

Le site est purement front-end, il suffit d'ouvrir `index.html` dans un navigateur ou de le déployer sur un hébergeur web.

## 🎯 Configuration du Panneau Admin

### Connexion par défaut
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Important**: Changez le mot de passe après la première connexion dans la section "Paramètres" > "Sécurité"

### Fonctionnalités Admin

#### 📊 Tableau de Bord
- Statistiques en temps réel
- Activités récentes
- Programme du jour

#### 💰 Gestion des Donations
- Liste complète des donations
- Filtrage et recherche
- Export des données
- Suivi mensuel/hebdomadaire/quotidien

#### 📹 Gestion des Vidéos
- Configuration API YouTube
- Ajout manuel de vidéos
- Modération

#### 📧 Messages
- Intentions de prière
- Messages de contact
- Réponses

#### 👥 Abonnés Newsletter
- Liste des abonnés
- Export pour emailing
- Statistiques

#### ⚙️ Paramètres
- Informations de l'église
- Numéros Mobile Money
- Objectifs de donation
- Changement de mot de passe

## 📱 Responsive Design

Le site est entièrement responsive et optimisé pour:
- 📱 Mobile (320px+)
- 📱 Tablette (768px+)
- 💻 Desktop (1024px+)
- 🖥️ Large Desktop (1440px+)

## 🎨 Personnalisation

### Couleurs

Les couleurs principales sont définies dans `:root` du fichier `style.css`:

```css
:root {
    --primary-color: #e94560;
    --secondary-color: #0f3460;
    --dark-bg: #1a1a2e;
    --darker-bg: #16213e;
    /* ... */
}
```

### Configuration

Tous les paramètres configurables sont dans `script.js`:

```javascript
const APP_CONFIG = {
    youtube: {
        channelId: 'YOUR_CHANNEL_ID',
        apiKey: 'YOUR_API_KEY',
        // ...
    },
    church: {
        name: 'MGJ Secteur Quartier Mutoshi',
        email: 'quartiermutoshimgj@gmail.com',
        phone: '+243 97 51 11 541',
        // ...
    }
};
```

## 🔒 Sécurité

- ✅ Validation des formulaires côté client
- ✅ Protection XSS sur les inputs
- ✅ Stockage local sécurisé
- ✅ Pas de données sensibles en clair
- ✅ HTTPS recommandé pour la production

⚠️ **Note**: Pour une sécurité maximale en production, utilisez un backend pour:
- Authentification admin
- Traitement des paiements
- Stockage des données sensibles

## 🌐 Déploiement

### GitHub Pages
```bash
# Le site est automatiquement déployé via GitHub Pages
https://josue1502-hub.github.io/ministeres-generation-joel-secteur-quartier-mutoshi/
```

### Autres hébergeurs
- **Netlify**: Drag & drop du dossier
- **Vercel**: Import depuis GitHub
- **Firebase Hosting**: `firebase deploy`

## 📈 Roadmap

### Version 2.1 (À venir)
- [ ] Application mobile (PWA)
- [ ] Mode hors ligne
- [ ] Notifications push
- [ ] Calendrier des événements
- [ ] Intégration paiement en ligne
- [ ] API backend REST

### Version 2.2
- [ ] Inscription membres
- [ ] Espace personnel
- [ ] Forum communautaire
- [ ] Demandes de prière
- [ ] Groupes de cellules

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer:

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📞 Contact

**MGJ Secteur Quartier Mutoshi**
- 📧 Email: quartiermutoshimgj@gmail.com
- 📱 Téléphone: +243 97 51 11 541
- 📍 Adresse: Kolwezi, République Démocratique du Congo
- 🌐 YouTube: [Chaîne MGJ Mutoshi](https://www.youtube.com/channel/UCWQi307OsX3_nvuVxVX8EZw)

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

Merci à tous ceux qui ont contribué à ce projet et à notre communauté MGJ Mutoshi pour leur soutien continu.

---

**Fait avec ❤️ pour la gloire de Dieu**  
*"Que tout ce qui respire loue l'Éternel!" - Psaume 150:6*
