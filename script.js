// ============================================================================
// MGJ SECTEUR QUARTIER MUTOSHI - APPLICATION PRINCIPALE
// VERSION CORRIGÉE AVEC FALLBACK
// ============================================================================

// ============================================================================
// 1. CONFIGURATION GLOBALE
// ============================================================================

const APP_CONFIG = {
    youtube: {
        channelId: 'UCWQi307OsX3_nvuVxVX8EZw',
        liveVideoId: '',
        apiKey: 'AIzaSyAc5pOjt3fJAZPyT0WGeLq4ZrCq7gT9dh8',
        channelUrl: 'https://www.youtube.com/channel/UCWQi307OsX3_nvuVxVX8EZw',
        channelName: 'MGJ Secteur Quartier Mutoshi',
        // Vidéos de fallback (IDs de vraies vidéos de votre chaîne)
        fallbackVideos: []
    },
    
    church: {
        name: 'MGJ Secteur Quartier Mutoshi',
        email: 'quartiermutoshimgj@gmail.com',
        phone: '+243 97 51 11 541',
        address: 'Kolwezi, RDC',
        mobilePayments: {
            mpesa: '+243 97 51 11 541',
            airtel: '+243 97 51 11 541',
            orange: '+243 97 51 11 541'
        }
    },
    
    admin: {
        username: 'admin',
        password: 'admin123'
    },
    
    goals: {
        monthlyDonation: 1000
    }
};

const WEEKLY_PROGRAM = [
    {
        day: 'Lundi',
        dayIndex: 1,
        programs: [
            { time: '15h30 - 19h00', name: 'Culte Hebdomadaire', type: 'culte' }
        ]
    },
    {
        day: 'Mardi',
        dayIndex: 2,
        programs: [
            { time: 'Journée', name: '60 Minutes avec Jésus Christ', type: 'special' }
        ]
    },
    {
        day: 'Mercredi',
        dayIndex: 3,
        programs: [
            { time: 'Journée', name: 'Culte de Délivrance', type: 'delivrance' },
            { time: 'Après-midi', name: 'Réception Pastorale', type: 'reception' }
        ]
    },
    {
        day: 'Jeudi',
        dayIndex: 4,
        programs: [
            { time: '15h30 - 19h00', name: 'Culte Hebdomadaire', type: 'culte' }
        ]
    },
    {
        day: 'Vendredi',
        dayIndex: 5,
        programs: [
            { time: 'Journée', name: 'Culte de Délivrance', type: 'delivrance' },
            { time: 'Après-midi', name: 'Réception Pastorale', type: 'reception' }
        ]
    },
    {
        day: 'Samedi',
        dayIndex: 6,
        programs: [
            { time: '08h00 - 12h00', name: 'Culte des Femmes Dynamiques', type: 'femmes' }
        ]
    },
    {
        day: 'Dimanche',
        dayIndex: 0,
        programs: [
            { time: '17h00 - 19h00', name: 'Culte Francophone', type: 'principal' }
        ]
    }
];

// ============================================================================
// 2. VARIABLES D'ÉTAT
// ============================================================================

let state = {
    player: null,
    isPlaying: false,
    isMuted: false,
    currentVolume: 100,
    streamStartTime: null,
    isLive: false,
    currentLiveVideoId: null,
    durationInterval: null,
    isAdminLoggedIn: false,
    selectedAmount: 50,
    donationType: 'once',
    paymentMethod: 'mobile',
    mobileProvider: 'mpesa',
    donations: [],
    subscribers: [],
    messages: [],
    currentAdminSection: 'dashboard',
    videosLoaded: false,
    apiError: false,
    apiErrorMessage: ''
};

// ============================================================================
// 3. INITIALISATION
// ============================================================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎬 MGJ Mutoshi TV - Démarrage...');
    
    initializeApp();
    initMobileMenu();
    initScrollEffects();
    initDonationForm();
    initAdminPanel();
    loadProgramDisplay();
    loadSavedData();
    loadSavedConfig();
    
    // Charger les vidéos avec méthode alternative si API échoue
    loadVideosWithFallback();
    
    console.log('✅ Application initialisée');
});

function initializeApp() {
    const savedConfig = localStorage.getItem('appConfig');
    if (savedConfig) {
        try {
            const config = JSON.parse(savedConfig);
            Object.assign(APP_CONFIG.church, config.church || {});
            Object.assign(APP_CONFIG.goals, config.goals || {});
        } catch (e) {
            console.error('Erreur chargement config:', e);
        }
    }
    
    updateYouTubeLinks();
    updateChurchInfo();
}

function loadSavedConfig() {
    const savedYT = localStorage.getItem('youtubeConfig');
    if (savedYT) {
        try {
            const config = JSON.parse(savedYT);
            if (config.channelId) APP_CONFIG.youtube.channelId = config.channelId;
            if (config.liveVideoId) APP_CONFIG.youtube.liveVideoId = config.liveVideoId;
            if (config.apiKey) APP_CONFIG.youtube.apiKey = config.apiKey;
            if (config.fallbackVideos) APP_CONFIG.youtube.fallbackVideos = config.fallbackVideos;
        } catch (e) {
            console.error('Erreur config YouTube:', e);
        }
    }
}

function loadSavedData() {
    try {
        const savedDonations = localStorage.getItem('donations');
        if (savedDonations) state.donations = JSON.parse(savedDonations);
        
        const savedSubscribers = localStorage.getItem('subscribers');
        if (savedSubscribers) state.subscribers = JSON.parse(savedSubscribers);
        
        const savedMessages = localStorage.getItem('messages');
        if (savedMessages) state.messages = JSON.parse(savedMessages);
    } catch (e) {
        console.error('Erreur chargement données:', e);
    }
    
    updateDonationStats();
}

function saveData() {
    try {
        localStorage.setItem('donations', JSON.stringify(state.donations));
        localStorage.setItem('subscribers', JSON.stringify(state.subscribers));
        localStorage.setItem('messages', JSON.stringify(state.messages));
    } catch (e) {
        console.error('Erreur sauvegarde:', e);
    }
}

// ============================================================================
// 4. CHARGEMENT DES VIDÉOS - MÉTHODE ALTERNATIVE
// ============================================================================

async function loadVideosWithFallback() {
    console.log('📹 Tentative de chargement des vidéos...');
    
    const grid = document.getElementById('replayGrid');
    if (!grid) return;
    
    // Méthode 1: Essayer l'API YouTube
    const apiSuccess = await tryYouTubeAPI(grid);
    
    if (!apiSuccess) {
        console.log('⚠️ API YouTube non disponible, utilisation de la méthode alternative...');
        
        // Méthode 2: Charger via RSS/Embed
        const rssSuccess = await tryYouTubeRSS(grid);
        
        if (!rssSuccess) {
            // Méthode 3: Afficher les vidéos sauvegardées ou démo
            displaySavedOrDemoVideos(grid);
        }
    }
    
    // Vérifier le live
    checkLiveStatusAlternative();
}

async function tryYouTubeAPI(grid) {
    if (!APP_CONFIG.youtube.apiKey || !APP_CONFIG.youtube.channelId) {
        console.log('❌ Clé API ou ID chaîne manquant');
        return false;
    }
    
    try {
        const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${APP_CONFIG.youtube.channelId}&type=video&order=date&maxResults=8&key=${APP_CONFIG.youtube.apiKey}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.error) {
            console.error('❌ Erreur API YouTube:', data.error.message);
            state.apiError = true;
            state.apiErrorMessage = data.error.message;
            
            // Afficher le message d'erreur à l'utilisateur
            showAPIErrorMessage(data.error);
            return false;
        }
        
        if (!data.items || data.items.length === 0) {
            console.log('⚠️ Aucune vidéo trouvée via API');
            return false;
        }
        
        // Succès - Afficher les vidéos
        console.log(`✅ ${data.items.length} vidéos chargées via API`);
        displayYouTubeVideos(grid, data.items);
        
        // Sauvegarder pour fallback futur
        saveVideosForFallback(data.items);
        
        state.apiError = false;
        updateLiveStatusUI(false, 'Vidéos disponibles');
        
        return true;
        
    } catch (error) {
        console.error('❌ Erreur réseau API:', error);
        state.apiError = true;
        return false;
    }
}

async function tryYouTubeRSS(grid) {
    // Cette méthode utilise un proxy CORS ou les embeds directs
    console.log('🔄 Tentative via méthode alternative...');
    
    try {
        // On peut récupérer les vidéos via un service tiers ou embed
        // Pour l'instant, on utilise les vidéos sauvegardées
        const savedVideos = localStorage.getItem('cachedVideos');
        
        if (savedVideos) {
            const videos = JSON.parse(savedVideos);
            if (videos && videos.length > 0) {
                console.log(`✅ ${videos.length} vidéos chargées depuis le cache`);
                displayYouTubeVideos(grid, videos);
                updateLiveStatusUI(false, 'Vidéos en cache');
                return true;
            }
        }
        
        return false;
    } catch (error) {
        console.error('Erreur méthode alternative:', error);
        return false;
    }
}

function displaySavedOrDemoVideos(grid) {
    // Vérifier s'il y a des vidéos sauvegardées
    const savedVideos = localStorage.getItem('cachedVideos');
    
    if (savedVideos) {
        try {
            const videos = JSON.parse(savedVideos);
            if (videos && videos.length > 0) {
                displayYouTubeVideos(grid, videos);
                updateLiveStatusUI(false, 'Mode hors ligne');
                return;
            }
        } catch (e) {}
    }
    
    // Afficher les vidéos de démonstration
    displayDemoVideos(grid);
    updateLiveStatusUI(false, 'Mode démonstration');
}

function displayYouTubeVideos(grid, items) {
    grid.innerHTML = '';
    
    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'video-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        // Extraire les données
        const videoId = item.id?.videoId || item.videoId || '';
        const snippet = item.snippet || item;
        const title = snippet.title || 'Sans titre';
        const thumbnail = snippet.thumbnails?.high?.url || 
                         snippet.thumbnails?.medium?.url || 
                         snippet.thumbnail ||
                         `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
        const publishedAt = snippet.publishedAt || new Date().toISOString();
        
        card.innerHTML = `
            <div class="video-thumbnail">
                <img src="${thumbnail}" 
                     alt="${escapeHtml(title)}" 
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/400x225/1a1a2e/e94560?text=MGJ+Mutoshi'">
                <span class="duration">--:--</span>
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="video-info">
                <h3>${escapeHtml(title)}</h3>
                <p class="category">${escapeHtml(APP_CONFIG.youtube.channelName)}</p>
                <p class="meta"><i class="fas fa-clock"></i> ${getTimeAgo(new Date(publishedAt))}</p>
            </div>
        `;
        
        card.addEventListener('click', () => {
            if (videoId) {
                openVideoModal(videoId, title, snippet.description || '');
            } else {
                showToast('Vidéo non disponible', 'warning');
            }
        });
        
        grid.appendChild(card);
        
        // Animation d'apparition
        setTimeout(() => {
            card.classList.add('animate-in');
        }, index * 100);
    });
    
    state.videosLoaded = true;
}

function saveVideosForFallback(items) {
    try {
        const videosToSave = items.map(item => ({
            videoId: item.id?.videoId || item.videoId,
            snippet: {
                title: item.snippet?.title,
                description: item.snippet?.description,
                publishedAt: item.snippet?.publishedAt,
                thumbnails: item.snippet?.thumbnails,
                thumbnail: item.snippet?.thumbnails?.high?.url
            }
        }));
        
        localStorage.setItem('cachedVideos', JSON.stringify(videosToSave));
        localStorage.setItem('cachedVideosDate', new Date().toISOString());
        
        console.log('💾 Vidéos sauvegardées pour fallback');
    } catch (e) {
        console.error('Erreur sauvegarde cache:', e);
    }
}

function displayDemoVideos(grid) {
    console.log('📹 Affichage des vidéos de démonstration');
    
    const demos = [
        { 
            title: 'Culte Hebdomadaire - Lundi & Jeudi', 
            category: 'Culte', 
            duration: '3:30:00', 
            color: 'e94560',
            time: '15h30 - 19h00',
            days: 1 
        },
        { 
            title: '60 Minutes avec Jésus Christ', 
            category: 'Spécial', 
            duration: '1:00:00', 
            color: '16213e',
            time: 'Chaque Mardi',
            days: 2 
        },
        { 
            title: 'Culte de Délivrance', 
            category: 'Délivrance', 
            duration: '2:45:00', 
            color: '0f3460',
            time: 'Mercredi & Vendredi',
            days: 3 
        },
        { 
            title: 'Culte des Femmes Dynamiques', 
            category: 'Femmes', 
            duration: '4:00:00', 
            color: 'ff6b6b',
            time: 'Samedi 08h00 - 12h00',
            days: 5 
        },
        { 
            title: 'Culte Francophone du Dimanche', 
            category: 'Principal', 
            duration: '2:00:00', 
            color: 'e94560',
            time: '17h00 - 19h00',
            days: 7 
        },
        { 
            title: 'Réception Pastorale', 
            category: 'Pastoral', 
            duration: '1:30:00', 
            color: '16213e',
            time: 'Mercredi & Vendredi',
            days: 8 
        },
        { 
            title: 'Moments de Louange et Adoration', 
            category: 'Louange', 
            duration: '45:00', 
            color: '0f3460',
            time: 'Compilation',
            days: 10 
        },
        { 
            title: 'Enseignements Bibliques', 
            category: 'Enseignement', 
            duration: '1:15:00', 
            color: '1a1a2e',
            time: 'Collection',
            days: 12 
        }
    ];
    
    grid.innerHTML = demos.map((v, index) => `
        <div class="video-card animate-in" style="animation-delay: ${index * 0.1}s">
            <div class="video-thumbnail">
                <img src="https://via.placeholder.com/400x225/${v.color}/ffffff?text=${encodeURIComponent(v.category)}" 
                     alt="${v.title}"
                     loading="lazy">
                <span class="duration">${v.duration}</span>
                <div class="play-overlay"><i class="fas fa-play"></i></div>
            </div>
            <div class="video-info">
                <h3>${v.title}</h3>
                <p class="category">${v.time}</p>
                <p class="meta"><i class="fas fa-clock"></i> Il y a ${v.days} jour${v.days > 1 ? 's' : ''}</p>
            </div>
        </div>
    `).join('');
    
    // Ajouter les événements de clic
    grid.querySelectorAll('.video-card').forEach((card, index) => {
        card.addEventListener('click', () => {
            showToast('🎬 Regardez nos programmes sur YouTube !', 'info');
            setTimeout(() => {
                window.open(APP_CONFIG.youtube.channelUrl, '_blank');
            }, 1000);
        });
    });
}

function showAPIErrorMessage(error) {
    const errorCode = error.code || 'UNKNOWN';
    const errorMessage = error.message || 'Erreur inconnue';
    
    let userMessage = '';
    let solution = '';
    
    switch (errorCode) {
        case 403:
            userMessage = 'Quota API YouTube dépassé';
            solution = 'Le quota journalier est atteint. Réessayez demain ou utilisez une nouvelle clé API.';
            break;
        case 400:
            userMessage = 'Requête invalide';
            solution = 'Vérifiez l\'ID de la chaîne YouTube dans les paramètres.';
            break;
        case 401:
            userMessage = 'Clé API invalide';
            solution = 'Vérifiez votre clé API YouTube dans les paramètres.';
            break;
        case 404:
            userMessage = 'Chaîne non trouvée';
            solution = 'Vérifiez l\'ID de la chaîne YouTube.';
            break;
        default:
            userMessage = 'Erreur de connexion YouTube';
            solution = 'Vérifiez votre connexion internet et réessayez.';
    }
    
    console.warn(`⚠️ ${userMessage}: ${errorMessage}`);
    
    // Afficher une notification non intrusive
    showToast(`${userMessage}. Mode hors ligne activé.`, 'warning');
}

// ============================================================================
// 5. VÉRIFICATION DU LIVE - MÉTHODE ALTERNATIVE
// ============================================================================

async function checkLiveStatusAlternative() {
    console.log('🔍 Vérification du statut live...');
    
    // Si on a un ID de vidéo live configuré, l'utiliser directement
    if (APP_CONFIG.youtube.liveVideoId) {
        state.currentLiveVideoId = APP_CONFIG.youtube.liveVideoId;
        state.isLive = true;
        updateLiveStatusUI(true, 'Direct disponible');
        return;
    }
    
    // Sinon, essayer l'API
    if (!state.apiError && APP_CONFIG.youtube.apiKey) {
        try {
            const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${APP_CONFIG.youtube.channelId}&eventType=live&type=video&key=${APP_CONFIG.youtube.apiKey}`;
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (!data.error && data.items && data.items.length > 0) {
                state.currentLiveVideoId = data.items[0].id.videoId;
                state.isLive = true;
                updateLiveStatusUI(true, 'En direct maintenant !');
                updateProgramTitle(data.items[0].snippet.title);
                return;
            }
        } catch (e) {
            console.log('Pas de live détecté');
        }
    }
    
    // Pas de live
    state.isLive = false;
    updateLiveStatusUI(false, 'Pas de direct en cours');
    
    // Programmer selon l'heure actuelle
    checkScheduledProgram();
}

function checkScheduledProgram() {
    const now = new Date();
    const dayIndex = now.getDay();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const currentTime = hour * 60 + minute;
    
    const todayProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === dayIndex);
    
    if (todayProgram) {
        for (const prog of todayProgram.programs) {
            // Parser l'heure de début
            const timeMatch = prog.time.match(/(\d+)h(\d+)?/);
            if (timeMatch) {
                const startHour = parseInt(timeMatch[1]);
                const startMinute = parseInt(timeMatch[2] || 0);
                const progStartTime = startHour * 60 + startMinute;
                
                // Vérifier si on est dans la plage horaire (environ 3h)
                if (currentTime >= progStartTime && currentTime <= progStartTime + 180) {
                    updateLiveStatusUI(true, 'Programme en cours');
                    updateProgramTitle(prog.name);
                    return;
                }
            }
        }
    }
}

function updateLiveStatusUI(isLive, message) {
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.getElementById('liveStatusText');
    
    if (statusDot) {
        statusDot.classList.toggle('live', isLive);
    }
    if (statusText) {
        statusText.textContent = message;
    }
}

function updateProgramTitle(title) {
    const elements = ['currentProgramTitle', 'programNowTitle'];
    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el && title) el.textContent = title;
    });
}

// ============================================================================
// 6. STREAMING EN DIRECT
// ============================================================================

function startLiveStream() {
    const overlay = document.getElementById('playerOverlay');
    const playerContainer = document.getElementById('youtube-player');
    
    if (!playerContainer) {
        console.error('Container player non trouvé');
        return;
    }
    
    // Déterminer l'ID de la vidéo à jouer
    let videoId = state.currentLiveVideoId || APP_CONFIG.youtube.liveVideoId;
    
    // Si pas d'ID, utiliser le lien de la chaîne en live
    if (!videoId) {
        // Ouvrir YouTube directement
        showToast('Ouverture de YouTube...', 'info');
        window.open(APP_CONFIG.youtube.channelUrl + '/live', '_blank');
        return;
    }
    
    if (overlay) overlay.classList.add('hidden');
    
    const iframe = document.createElement('iframe');
    iframe.id = 'ytplayer';
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.allowFullscreen = true;
    iframe.style.cssText = 'width: 100%; height: 100%; border: none; position: absolute; top: 0; left: 0;';
    
    playerContainer.innerHTML = '';
    playerContainer.style.position = 'relative';
    playerContainer.appendChild(iframe);
    
    state.isPlaying = true;
    state.streamStartTime = new Date();
    updatePlayPauseButton();
    startDurationCounter();
    
    showToast(state.isLive ? '🔴 Direct lancé !' : '▶️ Lecture démarrée', 'success');
}

function startDurationCounter() {
    if (state.durationInterval) clearInterval(state.durationInterval);
    
    state.durationInterval = setInterval(() => {
        updateStreamDuration();
    }, 1000);
}

function updateStreamDuration() {
    if (!state.streamStartTime) return;
    
    const diff = Math.floor((new Date() - state.streamStartTime) / 1000);
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    const durationEl = document.getElementById('streamDuration');
    if (durationEl) {
        durationEl.textContent = hours > 0 
            ? `${hours}:${pad(minutes)}:${pad(seconds)}`
            : `${pad(minutes)}:${pad(seconds)}`;
    }
}

// Contrôles du player
function togglePlay() {
    state.isPlaying = !state.isPlaying;
    updatePlayPauseButton();
    showToast(state.isPlaying ? '▶️ Lecture' : '⏸️ Pause', 'info');
}

function updatePlayPauseButton() {
    const btn = document.getElementById('playPauseBtn');
    if (btn) {
        btn.innerHTML = state.isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    }
}

function toggleMute() {
    state.isMuted = !state.isMuted;
    const btn = document.getElementById('muteBtn');
    const slider = document.getElementById('volumeSlider');
    
    if (btn) {
        btn.innerHTML = state.isMuted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
    }
    if (slider) {
        slider.value = state.isMuted ? 0 : state.currentVolume;
    }
    
    showToast(state.isMuted ? '🔇 Son coupé' : '🔊 Son activé', 'info');
}

function setVolume(value) {
    state.currentVolume = parseInt(value);
    state.isMuted = state.currentVolume === 0;
    
    const btn = document.getElementById('muteBtn');
    if (btn) {
        const icon = state.currentVolume === 0 ? 'volume-mute' : 
                     state.currentVolume < 50 ? 'volume-down' : 'volume-up';
        btn.innerHTML = `<i class="fas fa-${icon}"></i>`;
    }
}

function toggleFullscreen() {
    const playerWrapper = document.querySelector('.youtube-player-wrapper');
    if (!playerWrapper) return;
    
    if (!document.fullscreenElement) {
        playerWrapper.requestFullscreen?.() || playerWrapper.webkitRequestFullscreen?.();
    } else {
        document.exitFullscreen?.();
    }
}

function openInYouTube() {
    const url = state.currentLiveVideoId 
        ? `https://www.youtube.com/watch?v=${state.currentLiveVideoId}`
        : APP_CONFIG.youtube.channelUrl + '/live';
    window.open(url, '_blank');
}

function openPopupPlayer() {
    const url = state.currentLiveVideoId 
        ? `https://www.youtube.com/watch?v=${state.currentLiveVideoId}`
        : APP_CONFIG.youtube.channelUrl + '/live';
    window.open(url, 'LiveStream', 'width=900,height=600,scrollbars=no,resizable=yes');
}

function copyStreamLink() {
    const url = state.currentLiveVideoId 
        ? `https://www.youtube.com/watch?v=${state.currentLiveVideoId}`
        : APP_CONFIG.youtube.channelUrl;
    
    copyToClipboard(url);
    showToast('📋 Lien copié !', 'success');
}

function shareStream() {
    const url = state.currentLiveVideoId 
        ? `https://www.youtube.com/watch?v=${state.currentLiveVideoId}`
        : APP_CONFIG.youtube.channelUrl;
    
    if (navigator.share) {
        navigator.share({
            title: APP_CONFIG.church.name + ' - En Direct',
            text: 'Regardez nos programmes en direct !',
            url: url
        }).catch(() => copyStreamLink());
    } else {
        copyStreamLink();
    }
}

function updateYouTubeLinks() {
    const links = {
        'youtubeDirectLink': APP_CONFIG.youtube.channelUrl + '/live',
        'footerYoutubeLink': APP_CONFIG.youtube.channelUrl,
        'subscribeBtn': APP_CONFIG.youtube.channelUrl + '?sub_confirmation=1',
        'viewAllVideos': APP_CONFIG.youtube.channelUrl + '/videos'
    };
    
    Object.entries(links).forEach(([id, url]) => {
        const el = document.getElementById(id);
        if (el) el.href = url;
    });
}

// ============================================================================
// 7. SYSTÈME DE DONATION
// ============================================================================

function initDonationForm() {
    // Boutons de montant
    document.querySelectorAll('.amount-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const amount = this.dataset.amount;
            const customContainer = document.getElementById('customAmountContainer');
            
            if (amount === 'custom') {
                if (customContainer) customContainer.style.display = 'block';
                state.selectedAmount = 0;
            } else {
                if (customContainer) customContainer.style.display = 'none';
                state.selectedAmount = parseInt(amount);
            }
        });
    });
    
    // Custom amount
    const customInput = document.getElementById('customAmount');
    if (customInput) {
        customInput.addEventListener('input', function() {
            state.selectedAmount = parseInt(this.value) || 0;
        });
    }
    
    // Type de don
    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            state.donationType = this.dataset.type;
        });
    });
    
    // Méthodes de paiement
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.payment-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            state.paymentMethod = this.dataset.method;
            
            document.querySelectorAll('.payment-details').forEach(d => d.style.display = 'none');
            const detailsId = this.dataset.method + 'Details';
            const details = document.getElementById(detailsId);
            if (details) details.style.display = 'block';
        });
    });
    
    // Fournisseurs Mobile Money
    document.querySelectorAll('.mobile-option').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.mobile-option').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            state.mobileProvider = this.dataset.provider;
            updatePaymentPhone();
        });
    });
}

function updatePaymentPhone() {
    const phoneEl = document.getElementById('paymentPhone');
    if (phoneEl) {
        phoneEl.textContent = APP_CONFIG.church.mobilePayments[state.mobileProvider] || APP_CONFIG.church.phone;
    }
}

function copyPhoneNumber() {
    const phone = document.getElementById('paymentPhone')?.textContent || APP_CONFIG.church.phone;
    copyToClipboard(phone);
    showToast('📋 Numéro copié !', 'success');
}

function submitDonation() {
    const amount = state.selectedAmount || parseInt(document.getElementById('customAmount')?.value) || 0;
    if (amount <= 0) {
        showToast('Veuillez sélectionner un montant', 'error');
        return;
    }
    
    const firstName = document.getElementById('donorFirstName')?.value.trim() || '';
    const lastName = document.getElementById('donorLastName')?.value.trim() || '';
    const email = document.getElementById('donorEmail')?.value.trim() || '';
    const phone = document.getElementById('donorPhone')?.value.trim() || '';
    const message = document.getElementById('donorMessage')?.value.trim() || '';
    
    if (!firstName || !lastName) {
        showToast('Veuillez entrer votre nom complet', 'error');
        return;
    }
    
    const donation = {
        id: generateId(),
        date: new Date().toISOString(),
        firstName,
        lastName,
        email,
        phone,
        amount,
        type: state.donationType,
        paymentMethod: state.paymentMethod,
        mobileProvider: state.mobileProvider,
        message,
        status: 'pending'
    };
    
    state.donations.push(donation);
    
    if (message) {
        state.messages.push({
            id: generateId(),
            date: new Date().toISOString(),
            name: `${firstName} ${lastName}`,
            email,
            type: 'prayer',
            message,
            read: false
        });
    }
    
    saveData();
    showDonationSuccess(amount, donation.id);
    resetDonationForm();
    updateDonationStats();
}

function resetDonationForm() {
    const fields = ['donorFirstName', 'donorLastName', 'donorEmail', 'donorPhone', 'donorMessage', 'customAmount'];
    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    
    state.selectedAmount = 50;
    document.querySelectorAll('.amount-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.amount === '50');
    });
    
    const customContainer = document.getElementById('customAmountContainer');
    if (customContainer) customContainer.style.display = 'none';
}

function showDonationSuccess(amount, refId) {
    const modal = document.getElementById('donationSuccessModal');
    if (!modal) return;
    
    const receiptAmount = document.getElementById('receiptAmount');
    const receiptRef = document.getElementById('receiptRef');
    
    if (receiptAmount) receiptAmount.textContent = '$' + amount;
    if (receiptRef) receiptRef.textContent = 'MGJ-' + refId.substring(0, 8).toUpperCase();
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeDonationSuccess() {
    const modal = document.getElementById('donationSuccessModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function updateDonationStats() {
    const now = new Date();
    const thisMonth = state.donations.filter(d => {
        const date = new Date(d.date);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
    
    const totalAmount = thisMonth.reduce((sum, d) => sum + (d.amount || 0), 0);
    const totalDonors = new Set(thisMonth.map(d => d.email || d.phone || d.id)).size;
    const prayerRequests = state.messages.filter(m => m.type === 'prayer').length;
    const goalPercent = Math.min(100, Math.round((totalAmount / APP_CONFIG.goals.monthlyDonation) * 100));
    
    const elements = {
        'totalDonors': totalDonors,
        'totalDonations': '$' + totalAmount,
        'donationGoal': goalPercent + '%',
        'prayerRequests': prayerRequests
    };
    
    Object.entries(elements).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    });
}

function scrollToDonation() {
    scrollToSection('donation');
}

// ============================================================================
// 8. PROGRAMME TV
// ============================================================================

function loadProgramDisplay() {
    loadMiniSchedule();
    loadCurrentProgram();
}

function loadMiniSchedule() {
    const container = document.getElementById('miniSchedule');
    if (!container) return;
    
    const today = new Date().getDay();
    const todayProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === today);
    
    if (todayProgram && todayProgram.programs.length > 0) {
        container.innerHTML = todayProgram.programs.map((prog, i) => `
            <div class="mini-schedule-item ${i === 0 ? 'current' : ''}">
                <span class="time">${prog.time}</span>
                <span class="title">${prog.name}</span>
            </div>
        `).join('');
    } else {
        // Afficher le prochain programme
        let nextDay = (today + 1) % 7;
        let nextProgram = null;
        
        for (let i = 0; i < 7; i++) {
            nextProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === nextDay);
            if (nextProgram && nextProgram.programs.length > 0) break;
            nextDay = (nextDay + 1) % 7;
        }
        
        if (nextProgram) {
            container.innerHTML = `
                <p style="padding: 10px; color: var(--text-gray); font-size: 0.9rem;">
                    Prochain programme: <strong>${nextProgram.day}</strong>
                </p>
                ${nextProgram.programs.map(prog => `
                    <div class="mini-schedule-item">
                        <span class="time">${prog.time}</span>
                        <span class="title">${prog.name}</span>
                    </div>
                `).join('')}
            `;
        }
    }
}

function loadCurrentProgram() {
    const today = new Date().getDay();
    const todayProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === today);
    
    const nowTitle = document.getElementById('programNowTitle');
    const nextTitle = document.getElementById('programNextTitle');
    
    if (todayProgram && todayProgram.programs.length > 0) {
        if (nowTitle) nowTitle.textContent = todayProgram.programs[0].name;
    } else {
        if (nowTitle) nowTitle.textContent = 'Pas de programme aujourd\'hui';
    }
    
    // Trouver le prochain programme
    const tomorrowIndex = (today + 1) % 7;
    const tomorrowProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === tomorrowIndex);
    
    if (nextTitle && tomorrowProgram && tomorrowProgram.programs.length > 0) {
        nextTitle.textContent = `${tomorrowProgram.day}: ${tomorrowProgram.programs[0].name}`;
    }
}

// ============================================================================
// 9. PANNEAU D'ADMINISTRATION
// ============================================================================

function initAdminPanel() {
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            if (section) switchAdminSection(section);
        });
    });
    
    // Charger les paramètres YouTube
    const adminChannelId = document.getElementById('adminChannelId');
    const adminApiKey = document.getElementById('adminApiKey');
    
    if (adminChannelId) adminChannelId.value = APP_CONFIG.youtube.channelId || '';
    if (adminApiKey) adminApiKey.value = APP_CONFIG.youtube.apiKey || '';
}

function openAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        if (state.isAdminLoggedIn) {
            const login = document.getElementById('adminLogin');
            const dashboard = document.getElementById('adminDashboard');
            if (login) login.style.display = 'none';
            if (dashboard) dashboard.style.display = 'flex';
            loadAdminDashboard();
        }
    }
}

function closeAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function adminLogin() {
    const username = document.getElementById('adminUsername')?.value || '';
    const password = document.getElementById('adminPassword')?.value || '';
    
    const savedCreds = localStorage.getItem('adminCredentials');
    let validUsername = APP_CONFIG.admin.username;
    let validPassword = APP_CONFIG.admin.password;
    
    if (savedCreds) {
        try {
            const creds = JSON.parse(savedCreds);
            validUsername = creds.username || validUsername;
            validPassword = creds.password || validPassword;
        } catch (e) {}
    }
    
    if (username === validUsername && password === validPassword) {
        state.isAdminLoggedIn = true;
        
        const login = document.getElementById('adminLogin');
        const dashboard = document.getElementById('adminDashboard');
        if (login) login.style.display = 'none';
        if (dashboard) dashboard.style.display = 'flex';
        
        loadAdminDashboard();
        showToast('✅ Connexion réussie', 'success');
    } else {
        showToast('❌ Identifiants incorrects', 'error');
    }
}

function adminLogout() {
    state.isAdminLoggedIn = false;
    
    const login = document.getElementById('adminLogin');
    const dashboard = document.getElementById('adminDashboard');
    if (login) login.style.display = 'flex';
    if (dashboard) dashboard.style.display = 'none';
    
    const usernameInput = document.getElementById('adminUsername');
    const passwordInput = document.getElementById('adminPassword');
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    
    showToast('Déconnexion réussie', 'info');
}

function switchAdminSection(section) {
    state.currentAdminSection = section;
    
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.section === section);
    });
    
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.toggle('active', sec.id === 'section-' + section);
    });
    
    switch (section) {
        case 'dashboard': loadAdminDashboard(); break;
        case 'donations': loadDonationsTable(); break;
        case 'programs': loadProgramsAdmin(); break;
        case 'messages': loadMessagesAdmin(); break;
        case 'subscribers': loadSubscribersTable(); break;
        case 'settings': loadSettingsAdmin(); break;
    }
}

function loadAdminDashboard() {
    const now = new Date();
    
    const thisMonth = state.donations.filter(d => {
        const date = new Date(d.date);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
    
    const totalAmount = thisMonth.reduce((sum, d) => sum + (d.amount || 0), 0);
    const totalDonors = new Set(thisMonth.map(d => d.email || d.phone || d.id)).size;
    
    const stats = {
        'dashTotalDonations': '$' + totalAmount,
        'dashTotalDonors': totalDonors,
        'dashTotalMessages': state.messages.length,
        'dashTotalSubscribers': state.subscribers.length
    };
    
    Object.entries(stats).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    });
    
    // Programme d'aujourd'hui
    const today = new Date().getDay();
    const todayProgram = WEEKLY_PROGRAM.find(p => p.dayIndex === today);
    const todayProgramEl = document.getElementById('todayProgram');
    
    if (todayProgramEl) {
        if (todayProgram && todayProgram.programs.length > 0) {
            todayProgramEl.innerHTML = todayProgram.programs.map(prog => `
                <div class="program-item-admin">
                    <span class="time">${prog.time}</span>
                    <span class="name">${prog.name}</span>
                </div>
            `).join('');
        } else {
            todayProgramEl.innerHTML = '<p style="color: var(--text-gray);">Pas de programme aujourd\'hui</p>';
        }
    }
    
    loadRecentActivities();
}

function loadRecentActivities() {
    const container = document.getElementById('recentActivities');
    if (!container) return;
    
    const activities = [];
    
    state.donations.slice(-5).reverse().forEach(d => {
        activities.push({
            icon: 'hand-holding-heart',
            text: `Don de $${d.amount} de ${d.firstName}`,
            time: getTimeAgo(new Date(d.date)),
            date: new Date(d.date)
        });
    });
    
    state.subscribers.slice(-3).reverse().forEach(s => {
        activities.push({
            icon: 'user-plus',
            text: `Nouvel abonné: ${s.email}`,
            time: getTimeAgo(new Date(s.date)),
            date: new Date(s.date)
        });
    });
    
    activities.sort((a, b) => b.date - a.date);
    
    container.innerHTML = activities.slice(0, 8).map(a => `
        <div class="activity-item">
            <i class="fas fa-${a.icon}"></i>
            <span>${escapeHtml(a.text)}</span>
            <small>${a.time}</small>
        </div>
    `).join('') || '<p style="padding: 10px; color: var(--text-gray);">Aucune activité récente</p>';
}

function loadDonationsTable() {
    const tbody = document.getElementById('donationsTable');
    if (!tbody) return;
    
    const now = new Date();
    
    const thisMonth = state.donations.filter(d => {
        const date = new Date(d.date);
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
    
    const thisWeek = state.donations.filter(d => {
        const date = new Date(d.date);
        const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
        return date >= weekAgo;
    });
    
    const today = state.donations.filter(d => {
        const date = new Date(d.date);
        return date.toDateString() === now.toDateString();
    });
    
    const monthlyEl = document.getElementById('monthlyDonations');
    const weeklyEl = document.getElementById('weeklyDonations');
    const dailyEl = document.getElementById('dailyDonations');
    
    if (monthlyEl) monthlyEl.textContent = '$' + thisMonth.reduce((s, d) => s + (d.amount || 0), 0);
    if (weeklyEl) weeklyEl.textContent = '$' + thisWeek.reduce((s, d) => s + (d.amount || 0), 0);
    if (dailyEl) dailyEl.textContent = '$' + today.reduce((s, d) => s + (d.amount || 0), 0);
    
    if (state.donations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">Aucune donation</td></tr>';
        return;
    }
    
    tbody.innerHTML = state.donations.slice().reverse().map(d => `
        <tr>
            <td>${formatDate(d.date)}</td>
            <td>${escapeHtml(d.firstName)} ${escapeHtml(d.lastName)}</td>
            <td><strong>$${d.amount}</strong></td>
            <td>${d.paymentMethod}</td>
            <td>
                <span class="status-badge ${d.status}">
                    ${d.status === 'confirmed' ? 'Confirmé' : 'En attente'}
                </span>
            </td>
            <td>
                <button class="btn-table-action" onclick="confirmDonation('${d.id}')" title="Confirmer">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn-table-action danger" onclick="deleteDonation('${d.id}')" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function confirmDonation(id) {
    const donation = state.donations.find(d => d.id === id);
    if (donation) {
        donation.status = 'confirmed';
        saveData();
        loadDonationsTable();
        updateDonationStats();
        showToast('✅ Donation confirmée', 'success');
    }
}

function deleteDonation(id) {
    if (confirm('Supprimer cette donation ?')) {
        state.donations = state.donations.filter(d => d.id !== id);
        saveData();
        loadDonationsTable();
        updateDonationStats();
        showToast('Donation supprimée', 'info');
    }
}

function exportDonations() {
    if (state.donations.length === 0) {
        showToast('Aucune donation à exporter', 'warning');
        return;
    }
    
    const csv = [
        'Date,Prénom,Nom,Email,Téléphone,Montant,Type,Méthode,Statut',
        ...state.donations.map(d => 
            `"${d.date}","${d.firstName}","${d.lastName}","${d.email}","${d.phone}","${d.amount}","${d.type}","${d.paymentMethod}","${d.status}"`
        )
    ].join('\n');
    
    downloadFile('donations_mgj.csv', csv);
    showToast('📥 Export téléchargé', 'success');
}

function loadProgramsAdmin() {
    const container = document.getElementById('programsList');
    if (!container) return;
    
    container.innerHTML = WEEKLY_PROGRAM.map(day => `
        <div class="admin-program-day">
            <div class="day-header-admin">
                <h4>${day.day}</h4>
            </div>
            <div class="day-programs">
                ${day.programs.map(prog => `
                    <div class="program-item-admin">
                        <span class="time">${prog.time}</span>
                        <span class="name">${prog.name}</span>
                        <span class="type-badge ${prog.type}">${prog.type}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

function loadMessagesAdmin() {
    const container = document.getElementById('messagesList');
    if (!container) return;
    
    if (state.messages.length === 0) {
        container.innerHTML = '<p style="padding: 20px; color: var(--text-gray); text-align: center;">Aucun message</p>';
        return;
    }
    
    container.innerHTML = state.messages.slice().reverse().map(m => `
        <div class="message-card ${m.read ? '' : 'unread'}">
            <div class="message-header">
                <span class="sender">${escapeHtml(m.name)}</span>
                <span class="date">${formatDate(m.date)}</span>
                <span class="type-badge ${m.type}">${m.type === 'prayer' ? 'Prière' : 'Message'}</span>
            </div>
            <div class="message-body">${escapeHtml(m.message)}</div>
            <div class="message-actions">
                <button onclick="markMessageRead('${m.id}')" class="btn-small">
                    <i class="fas fa-check"></i> Lu
                </button>
                <button onclick="deleteMessage('${m.id}')" class="btn-small danger">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function markMessageRead(id) {
    const msg = state.messages.find(m => m.id === id);
    if (msg) {
        msg.read = true;
        saveData();
        loadMessagesAdmin();
        showToast('Message marqué comme lu', 'success');
    }
}

function deleteMessage(id) {
    if (confirm('Supprimer ce message ?')) {
        state.messages = state.messages.filter(m => m.id !== id);
        saveData();
        loadMessagesAdmin();
        showToast('Message supprimé', 'info');
    }
}

function loadSubscribersTable() {
    const tbody = document.getElementById('subscribersTable');
    if (!tbody) return;
    
    if (state.subscribers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 20px;">Aucun abonné</td></tr>';
        return;
    }
    
    tbody.innerHTML = state.subscribers.slice().reverse().map(s => `
        <tr>
            <td>${escapeHtml(s.email)}</td>
            <td>${formatDate(s.date)}</td>
            <td>
                <button class="btn-table-action danger" onclick="deleteSubscriber('${s.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

function deleteSubscriber(id) {
    if (confirm('Supprimer cet abonné ?')) {
        state.subscribers = state.subscribers.filter(s => s.id !== id);
        saveData();
        loadSubscribersTable();
        showToast('Abonné supprimé', 'info');
    }
}

function exportSubscribers() {
    if (state.subscribers.length === 0) {
        showToast('Aucun abonné à exporter', 'warning');
        return;
    }
    
    const csv = ['Email,Date', ...state.subscribers.map(s => `"${s.email}","${s.date}"`)].join('\n');
    downloadFile('abonnes_mgj.csv', csv);
    showToast('📥 Export téléchargé', 'success');
}

function loadSettingsAdmin() {
    const settings = {
        'settingChurchName': APP_CONFIG.church.name,
        'settingEmail': APP_CONFIG.church.email,
        'settingPhone': APP_CONFIG.church.phone,
        'settingAddress': APP_CONFIG.church.address,
        'mpesaNumber': APP_CONFIG.church.mobilePayments.mpesa,
        'airtelNumber': APP_CONFIG.church.mobilePayments.airtel,
        'orangeNumber': APP_CONFIG.church.mobilePayments.orange,
        'donationGoalAmount': APP_CONFIG.goals.monthlyDonation,
        'adminChannelId': APP_CONFIG.youtube.channelId,
        'adminApiKey': APP_CONFIG.youtube.apiKey
    };
    
    Object.entries(settings).forEach(([id, value]) => {
        const el = document.getElementById(id);
        if (el) el.value = value || '';
    });
}

function saveChurchSettings() {
    APP_CONFIG.church.name = document.getElementById('settingChurchName')?.value || APP_CONFIG.church.name;
    APP_CONFIG.church.email = document.getElementById('settingEmail')?.value || APP_CONFIG.church.email;
    APP_CONFIG.church.phone = document.getElementById('settingPhone')?.value || APP_CONFIG.church.phone;
    APP_CONFIG.church.address = document.getElementById('settingAddress')?.value || APP_CONFIG.church.address;
    
    localStorage.setItem('appConfig', JSON.stringify(APP_CONFIG));
    updateChurchInfo();
    showToast('✅ Paramètres sauvegardés', 'success');
}

function saveMobileNumbers() {
    APP_CONFIG.church.mobilePayments.mpesa = document.getElementById('mpesaNumber')?.value || APP_CONFIG.church.mobilePayments.mpesa;
    APP_CONFIG.church.mobilePayments.airtel = document.getElementById('airtelNumber')?.value || APP_CONFIG.church.mobilePayments.airtel;
    APP_CONFIG.church.mobilePayments.orange = document.getElementById('orangeNumber')?.value || APP_CONFIG.church.mobilePayments.orange;
    
    localStorage.setItem('appConfig', JSON.stringify(APP_CONFIG));
    updatePaymentPhone();
    showToast('✅ Numéros sauvegardés', 'success');
}

function saveDonationGoal() {
    APP_CONFIG.goals.monthlyDonation = parseInt(document.getElementById('donationGoalAmount')?.value) || 1000;
    localStorage.setItem('appConfig', JSON.stringify(APP_CONFIG));
    updateDonationStats();
    showToast('✅ Objectif sauvegardé', 'success');
}

function changePassword() {
    const newPass = document.getElementById('newPassword')?.value || '';
    const confirmPass = document.getElementById('confirmPassword')?.value || '';
    
    if (!newPass || newPass.length < 6) {
        showToast('Minimum 6 caractères', 'error');
        return;
    }
    
    if (newPass !== confirmPass) {
        showToast('Les mots de passe ne correspondent pas', 'error');
        return;
    }
    
    localStorage.setItem('adminCredentials', JSON.stringify({
        username: APP_CONFIG.admin.username,
        password: newPass
    }));
    
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
    
    showToast('✅ Mot de passe changé', 'success');
}

function saveYouTubeSettings() {
    const channelId = document.getElementById('adminChannelId')?.value.trim() || '';
    const apiKey = document.getElementById('adminApiKey')?.value.trim() || '';
    
    if (channelId) APP_CONFIG.youtube.channelId = channelId;
    if (apiKey) APP_CONFIG.youtube.apiKey = apiKey;
    
    localStorage.setItem('youtubeConfig', JSON.stringify({
        channelId: APP_CONFIG.youtube.channelId,
        liveVideoId: APP_CONFIG.youtube.liveVideoId,
        apiKey: APP_CONFIG.youtube.apiKey
    }));
    
    updateYouTubeLinks();
    showToast('✅ Configuration sauvegardée. Rechargement...', 'success');
    
    // Recharger les vidéos
    setTimeout(() => {
        state.apiError = false;
        loadVideosWithFallback();
    }, 1000);
}

function updateChurchInfo() {
    document.querySelectorAll('[data-church-name]').forEach(el => {
        el.textContent = APP_CONFIG.church.name;
    });
}

// ============================================================================
// 10. CHAT
// ============================================================================

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const container = document.getElementById('chatMessages');
    
    if (!input || !container) return;
    
    const message = input.value.trim();
    if (!message) return;
    
    const msgDiv = document.createElement('div');
    msgDiv.className = 'chat-message';
    msgDiv.innerHTML = `
        <span class="chat-user">Vous</span>
        <span class="chat-text">${escapeHtml(message)}</span>
    `;
    container.appendChild(msgDiv);
    container.scrollTop = container.scrollHeight;
    input.value = '';
    
    setTimeout(() => {
        const responses = [
            'Amen ! 🙏',
            'Que Dieu vous bénisse !',
            'Gloire à Dieu !',
            'Soyez bénis ! ❤️',
            'Alléluia !',
            'Le Seigneur vous garde !'
        ];
        const response = responses[Math.floor(Math.random() * responses.length)];
        
        const replyDiv = document.createElement('div');
        replyDiv.className = 'chat-message';
        replyDiv.innerHTML = `
            <span class="chat-user">Modérateur</span>
            <span class="chat-text">${response}</span>
        `;
        container.appendChild(replyDiv);
        container.scrollTop = container.scrollHeight;
    }, 1000 + Math.random() * 1000);
}

// ============================================================================
// 11. ONGLETS
// ============================================================================

function switchTab(tabName) {
    const tabs = ['chat', 'info', 'program'];
    
    document.querySelectorAll('.tab-btn').forEach((btn, i) => {
        btn.classList.toggle('active', tabs[i] === tabName);
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const tabContent = document.getElementById(tabName + 'Tab');
    if (tabContent) tabContent.classList.add('active');
}

// ============================================================================
// 12. NEWSLETTER
// ============================================================================

function handleNewsletterSubmit(event) {
    event.preventDefault();
    
    const input = event.target.querySelector('input[type="email"]');
    const email = input?.value.trim() || '';
    
    if (!email) {
        showToast('Veuillez entrer votre email', 'error');
        return;
    }
    
    if (state.subscribers.some(s => s.email.toLowerCase() === email.toLowerCase())) {
        showToast('Vous êtes déjà abonné !', 'info');
        return;
    }
    
    state.subscribers.push({
        id: generateId(),
        email: email,
        date: new Date().toISOString()
    });
    
    saveData();
    input.value = '';
    
    showToast('✅ Inscription réussie !', 'success');
}

// ============================================================================
// 13. NAVIGATION & UI
// ============================================================================

function initMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    
    if (!menuToggle || !nav) return;
    
    let mobileMenu = document.querySelector('.mobile-menu');
    if (!mobileMenu) {
        mobileMenu = document.createElement('div');
        mobileMenu.className = 'mobile-menu';
        mobileMenu.innerHTML = nav.innerHTML;
        document.body.appendChild(mobileMenu);
    }
    
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        mobileMenu.classList.toggle('active');
    });
    
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
        });
    });
    
    document.addEventListener('click', (e) => {
        if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
            mobileMenu.classList.remove('active');
        }
    });
}

function initScrollEffects() {
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', () => {
        if (header) {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(22, 33, 62, 0.98)';
                header.style.boxShadow = '0 5px 30px rgba(0,0,0,0.3)';
            } else {
                header.style.background = 'rgba(22, 33, 62, 0.95)';
                header.style.boxShadow = 'none';
            }
        }
    });
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                e.preventDefault();
                scrollToSection(href.substring(1));
            }
        });
    });
    
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, { threshold: 0.1 });
        
        document.querySelectorAll('.video-card, .teaching-card, .teaching-item, .music-card, .donation-card, .schedule-day, .stat-card').forEach(el => {
            observer.observe(el);
        });
    }
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const header = document.querySelector('.header');
        const headerHeight = header ? header.offsetHeight : 70;
        const targetPosition = section.offsetTop - headerHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

function scrollToLive() {
    scrollToSection('direct');
}

// ============================================================================
// 14. MODALS
// ============================================================================

function showConfigModal() {
    const modal = document.getElementById('configModal');
    if (!modal) return;
    
    const channelIdInput = document.getElementById('channelIdInput');
    const liveUrlInput = document.getElementById('liveUrlInput');
    const apiKeyInput = document.getElementById('apiKeyInput');
    
    if (channelIdInput) channelIdInput.value = APP_CONFIG.youtube.channelId || '';
    if (liveUrlInput) liveUrlInput.value = APP_CONFIG.youtube.liveVideoId ? `https://www.youtube.com/watch?v=${APP_CONFIG.youtube.liveVideoId}` : '';
    if (apiKeyInput) apiKeyInput.value = APP_CONFIG.youtube.apiKey || '';
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeConfigModal() {
    const modal = document.getElementById('configModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function saveYouTubeConfig() {
    const channelId = document.getElementById('channelIdInput')?.value.trim() || '';
    const liveUrl = document.getElementById('liveUrlInput')?.value.trim() || '';
    const apiKey = document.getElementById('apiKeyInput')?.value.trim() || '';
    
    let videoId = '';
    if (liveUrl) {
        const match = liveUrl.match(/(?:v=|\/embed\/|youtu\.be\/|\/v\/)([a-zA-Z0-9_-]{11})/);
        if (match) videoId = match[1];
    }
    
    if (channelId) APP_CONFIG.youtube.channelId = channelId;
    if (videoId) {
        APP_CONFIG.youtube.liveVideoId = videoId;
        state.currentLiveVideoId = videoId;
    }
    if (apiKey) APP_CONFIG.youtube.apiKey = apiKey;
    
    localStorage.setItem('youtubeConfig', JSON.stringify({
        channelId: APP_CONFIG.youtube.channelId,
        liveVideoId: APP_CONFIG.youtube.liveVideoId,
        apiKey: APP_CONFIG.youtube.apiKey
    }));
    
    updateYouTubeLinks();
    closeConfigModal();
    showToast('✅ Configuration sauvegardée !', 'success');
    
    // Recharger
    setTimeout(() => {
        state.apiError = false;
        loadVideosWithFallback();
    }, 500);
}

function openVideoModal(videoId, title, description) {
    const modal = document.getElementById('videoModal');
    const playerContainer = document.getElementById('modalVideoPlayer');
    const titleEl = document.getElementById('modalVideoTitle');
    const descEl = document.getElementById('modalVideoDescription');
    
    if (!modal || !playerContainer) return;
    
    playerContainer.innerHTML = `
        <iframe 
            src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen
            style="width: 100%; height: 100%; border: none;">
        </iframe>
    `;
    
    if (titleEl) titleEl.textContent = title || 'Vidéo';
    if (descEl) descEl.textContent = description ? description.substring(0, 200) + '...' : '';
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const playerContainer = document.getElementById('modalVideoPlayer');
    
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    if (playerContainer) {
        playerContainer.innerHTML = '';
    }
}

// Fermeture des modals
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
        
        const videoPlayer = document.getElementById('modalVideoPlayer');
        if (videoPlayer) videoPlayer.innerHTML = '';
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
        
        const videoPlayer = document.getElementById('modalVideoPlayer');
        if (videoPlayer) videoPlayer.innerHTML = '';
        
        closeAdminPanel();
    }
});

// ============================================================================
// 15. UTILITAIRES
// ============================================================================

function showToast(message, type = 'info') {
    let container = document.getElementById('toastContainer');
    
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    
    toast.innerHTML = `
        <i class="fas fa-${icons[type] || 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    }, 4000);
}

function formatNumber(num) {
    num = parseInt(num) || 0;
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

function formatDuration(duration) {
    if (!duration) return '--:--';
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return '--:--';
    const h = parseInt(match[1] || 0);
    const m = parseInt(match[2] || 0);
    const s = parseInt(match[3] || 0);
    if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
    return `${m}:${pad(s)}`;
}

function formatDate(dateStr) {
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return dateStr;
    }
}

function getTimeAgo(date) {
    try {
        const seconds = Math.floor((new Date() - date) / 1000);
        if (seconds < 60) return 'À l\'instant';
        if (seconds < 3600) return `Il y a ${Math.floor(seconds / 60)} min`;
        if (seconds < 86400) return `Il y a ${Math.floor(seconds / 3600)} h`;
        if (seconds < 604800) {
            const days = Math.floor(seconds / 86400);
            return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
        }
        if (seconds < 2592000) {
            const weeks = Math.floor(seconds / 604800);
            return `Il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
        }
        if (seconds < 31536000) {
            const months = Math.floor(seconds / 2592000);
            return `Il y a ${months} mois`;
        }
        const years = Math.floor(seconds / 31536000);
        return `Il y a ${years} an${years > 1 ? 's' : ''}`;
    } catch (e) {
        return 'Récemment';
    }
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {
            fallbackCopyToClipboard(text);
        });
    } else {
        fallbackCopyToClipboard(text);
    }
}

function fallbackCopyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
        document.execCommand('copy');
    } catch (e) {
        console.error('Erreur copie:', e);
    }
    document.body.removeChild(textarea);
}

function downloadFile(filename, content) {
    try {
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    } catch (e) {
        console.error('Erreur téléchargement:', e);
        showToast('Erreur lors du téléchargement', 'error');
    }
}

// ============================================================================
// 16. FONCTIONS DE RAFRAÎCHISSEMENT
// ============================================================================

function refreshVideos() {
    showToast('🔄 Actualisation des vidéos...', 'info');
    state.apiError = false;
    loadVideosWithFallback();
}

function refreshLiveStatus() {
    showToast('🔄 Vérification du direct...', 'info');
    checkLiveStatusAlternative();
}

// Rafraîchir automatiquement toutes les 5 minutes
setInterval(() => {
    if (!state.apiError) {
        checkLiveStatusAlternative();
    }
}, 300000);

// ============================================================================
// 17. GESTION DES ERREURS GLOBALES
// ============================================================================

window.onerror = function(msg, url, lineNo, columnNo, error) {
    console.error('Erreur globale:', msg, 'à la ligne', lineNo);
    return false;
};

window.addEventListener('unhandledrejection', function(event) {
    console.error('Promise rejetée:', event.reason);
});

// ============================================================================
// 18. SERVICE WORKER (OPTIONNEL - Pour fonctionnement hors ligne)
// ============================================================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Vous pouvez ajouter un service worker pour le fonctionnement hors ligne
        // navigator.serviceWorker.register('/sw.js').then(...);
    });
}

// ============================================================================
// 19. DÉTECTION DE CONNEXION
// ============================================================================

window.addEventListener('online', () => {
    showToast('✅ Connexion rétablie', 'success');
    if (state.apiError) {
        setTimeout(() => {
            state.apiError = false;
            loadVideosWithFallback();
        }, 2000);
    }
});

window.addEventListener('offline', () => {
    showToast('⚠️ Connexion perdue - Mode hors ligne', 'warning');
});

// ============================================================================
// 20. INITIALISATION FINALE
// ============================================================================

console.log('🎬 MGJ Secteur Quartier Mutoshi - Script chargé !');
console.log('📺 Chaîne YouTube:', APP_CONFIG.youtube.channelId);
console.log('⛪ Église:', APP_CONFIG.church.name);
console.log('📍 Localisation:', APP_CONFIG.church.address);

// Exposer certaines fonctions globalement pour les boutons HTML
window.startLiveStream = startLiveStream;
window.togglePlay = togglePlay;
window.toggleMute = toggleMute;
window.setVolume = setVolume;
window.toggleFullscreen = toggleFullscreen;
window.openInYouTube = openInYouTube;
window.openPopupPlayer = openPopupPlayer;
window.copyStreamLink = copyStreamLink;
window.shareStream = shareStream;
window.scrollToLive = scrollToLive;
window.scrollToDonation = scrollToDonation;
window.switchTab = switchTab;
window.handleChatKeyPress = handleChatKeyPress;
window.sendChatMessage = sendChatMessage;
window.handleNewsletterSubmit = handleNewsletterSubmit;
window.copyPhoneNumber = copyPhoneNumber;
window.submitDonation = submitDonation;
window.closeDonationSuccess = closeDonationSuccess;
window.openAdminPanel = openAdminPanel;
window.closeAdminPanel = closeAdminPanel;
window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.confirmDonation = confirmDonation;
window.deleteDonation = deleteDonation;
window.exportDonations = exportDonations;
window.markMessageRead = markMessageRead;
window.deleteMessage = deleteMessage;
window.deleteSubscriber = deleteSubscriber;
window.exportSubscribers = exportSubscribers;
window.saveChurchSettings = saveChurchSettings;
window.saveMobileNumbers = saveMobileNumbers;
window.saveDonationGoal = saveDonationGoal;
window.changePassword = changePassword;
window.saveYouTubeSettings = saveYouTubeSettings;
window.showConfigModal = showConfigModal;
window.closeConfigModal = closeConfigModal;
window.saveYouTubeConfig = saveYouTubeConfig;
window.closeVideoModal = closeVideoModal;
window.refreshVideos = refreshVideos;
window.refreshLiveStatus = refreshLiveStatus;
window.showDemoVideoMessage = showDemoVideoMessage;