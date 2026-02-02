/**
 * =====================================================
 * MESSAGE VOCAL DE BIENVENUE - TODO-LIST
 * Se déclenche à CHAQUE connexion/inscription
 * =====================================================
 */

class WelcomeVoice {
    constructor() {
        this.init();
    }
    
    init() {
        // Attendre que la page soit complètement chargée
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.checkAndSpeak());
        } else {
            // Petit délai pour s'assurer que tout est chargé
            setTimeout(() => this.checkAndSpeak(), 500);
        }
    }
    
    checkAndSpeak() {
        // Vérifier si on doit parler (via paramètre URL)
        const urlParams = new URLSearchParams(window.location.search);
        const shouldWelcome = urlParams.get('welcome') === '1';
        
        if (shouldWelcome) {
            // Attendre un peu pour que la page se charge complètement
            setTimeout(() => {
                this.speak();
                // Nettoyer l'URL (enlever le paramètre welcome)
                this.cleanURL();
            }, 1000);
        }
    }
    
    cleanURL() {
        // Enlever le paramètre ?welcome=1 de l'URL sans recharger la page
        const url = new URL(window.location);
        url.searchParams.delete('welcome');
        url.searchParams.delete('new');
        window.history.replaceState({}, '', url);
    }
    
    speak() {
        // Vérifier si l'API Speech Synthesis est disponible
        if (!('speechSynthesis' in window)) {
            console.warn('❌ Speech Synthesis non supporté par ce navigateur');
            // Afficher quand même la notification visuelle
            const username = this.getUsername();
            if (username) {
                const message = this.createMessage(username);
                this.showVisualNotification(message);
            }
            return;
        }
        
        // Récupérer le nom d'utilisateur depuis le DOM
        const username = this.getUsername();
        
        if (!username) {
            console.warn('⚠️ Nom d\'utilisateur introuvable');
            return;
        }
        
        // Créer le message
        const message = this.createMessage(username);
        
        // Créer l'utterance (le message vocal)
        const utterance = new SpeechSynthesisUtterance(message);
        
        // Configuration de la voix
        utterance.lang = 'fr-FR';
        utterance.rate = 0.9; // Vitesse
        utterance.pitch = 1; // Tonalité
        utterance.volume = 1; // Volume max
        
        // Sélectionner une voix française
        this.setFrenchVoice(utterance);
        
        // Afficher une notification visuelle
        this.showVisualNotification(message);
        
        // Lire le message
        speechSynthesis.speak(utterance);
        
        console.log('🎤 Message vocal:', message);
        
        // Gestion des erreurs
        utterance.onerror = (event) => {
            console.error('❌ Erreur lors de la lecture vocale:', event);
        };
        
        utterance.onend = () => {
            console.log('✅ Message vocal terminé');
        };
    }
    
    getUsername() {
        // Méthode 1 : Depuis la sidebar (élément .user-name)
        const userNameElement = document.querySelector('.user-name');
        if (userNameElement) {
            const name = userNameElement.textContent.trim();
            if (name) return name;
        }
        
        // Méthode 2 : Depuis le header (texte "Bienvenue [nom] !")
        const pageSubtitle = document.querySelector('.page-subtitle');
        if (pageSubtitle) {
            const text = pageSubtitle.textContent.trim();
            const match = text.match(/Bienvenue\s+([^!]+)\s*!/);
            if (match && match[1]) {
                return match[1].trim();
            }
        }
        
        // Méthode 3 : Depuis l'email dans la sidebar
        const userEmail = document.querySelector('.user-email');
        if (userEmail) {
            const email = userEmail.textContent.trim();
            // Extraire le nom avant le @
            const username = email.split('@')[0];
            return username.charAt(0).toUpperCase() + username.slice(1);
        }
        
        return null;
    }
    
    createMessage(username) {
        // Déterminer le moment de la journée
        const hour = new Date().getHours();
        
        let greeting = '';
        if (hour < 12) {
            greeting = 'Bonjour';
        } else if (hour < 18) {
            greeting = 'Bon après-midi';
        } else {
            greeting = 'Bonsoir';
        }
        
        // Vérifier si c'est une nouvelle inscription
        const urlParams = new URLSearchParams(window.location.search);
        const isNewUser = urlParams.get('new') === '1';
        
        if (isNewUser) {
            return `${greeting} ${username}. Bienvenue sur votre gestionnaire de tâches ! Nous sommes ravis de vous compter parmi nous.`;
        } else {
            return `${greeting} ${username}. Heureux de vous revoir sur votre gestionnaire de tâches. `;
        }
    }
    
    setFrenchVoice(utterance) {
        const setVoice = () => {
            const voices = speechSynthesis.getVoices();
            
            if (voices.length === 0) {
                console.warn('⚠️ Aucune voix disponible');
                return;
            }
            
            // Chercher une voix française féminine
            let frenchVoice = voices.find(voice => 
                voice.lang.startsWith('fr') && 
                (voice.name.toLowerCase().includes('female') || 
                 voice.name.includes('Amélie') || 
                 voice.name.includes('Pauline') ||
                 voice.name.includes('Virginie'))
            );
            
            // Si pas de voix féminine, prendre n'importe quelle voix française
            if (!frenchVoice) {
                frenchVoice = voices.find(voice => voice.lang.startsWith('fr'));
            }
            
            // Sinon, prendre la première voix disponible
            if (!frenchVoice && voices.length > 0) {
                frenchVoice = voices[0];
            }
            
            if (frenchVoice) {
                utterance.voice = frenchVoice;
                console.log('🎤 Voix sélectionnée:', frenchVoice.name, '(' + frenchVoice.lang + ')');
            } else {
                console.warn('⚠️ Aucune voix française trouvée, utilisation de la voix par défaut');
            }
        };
        
        // Les voix peuvent ne pas être chargées immédiatement
        if (speechSynthesis.getVoices().length > 0) {
            setVoice();
        } else {
            speechSynthesis.addEventListener('voiceschanged', setVoice, { once: true });
        }
    }
    
    showVisualNotification(message) {
        // Créer une notification visuelle élégante
        const notification = document.createElement('div');
        notification.className = 'welcome-voice-notification';
        notification.innerHTML = `
            <div class="welcome-voice-content">
                <div class="welcome-voice-icon-wrapper">
                    <span class="welcome-voice-icon">🎤</span>
                </div>
                <div class="welcome-voice-text">
                    <div class="welcome-voice-title">Message vocal</div>
                    <p class="welcome-voice-message">${this.escapeHtml(message)}</p>
                </div>
                <button class="welcome-voice-close" onclick="this.parentElement.parentElement.remove()">✕</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animation d'apparition
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Retirer automatiquement après 7 secondes
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 7000);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Styles pour la notification visuelle
const voiceStyles = document.createElement('style');
voiceStyles.textContent = `
    .welcome-voice-notification {
        position: fixed;
        top: 90px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 20px;
        border-radius: 16px;
        box-shadow: 0 10px 40px rgba(102, 126, 234, 0.5);
        z-index: 99999;
        opacity: 0;
        transform: translateX(400px);
        transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        max-width: 420px;
        min-width: 350px;
    }
    
    .welcome-voice-notification.show {
        opacity: 1;
        transform: translateX(0);
    }
    
    .welcome-voice-content {
        display: flex;
        align-items: center;
        gap: 16px;
        position: relative;
    }
    
    .welcome-voice-icon-wrapper {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        padding: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 50px;
        height: 50px;
    }
    
    .welcome-voice-icon {
        font-size: 28px;
        animation: pulse 2s infinite;
    }
    
    .welcome-voice-text {
        flex: 1;
        padding-right: 10px;
    }
    
    .welcome-voice-title {
        font-size: 13px;
        font-weight: 600;
        opacity: 0.9;
        margin-bottom: 4px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }
    
    .welcome-voice-message {
        margin: 0;
        font-size: 15px;
        line-height: 1.5;
        font-weight: 400;
    }
    
    .welcome-voice-close {
        position: absolute;
        top: -5px;
        right: -5px;
        background: rgba(255, 255, 255, 0.3);
        border: none;
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }
    
    .welcome-voice-close:hover {
        background: rgba(255, 255, 255, 0.5);
        transform: scale(1.1);
    }
    
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.1);
        }
    }
    
    @media (max-width: 768px) {
        .welcome-voice-notification {
            top: 10px;
            right: 10px;
            left: 10px;
            max-width: none;
            min-width: auto;
        }
    }
`;
document.head.appendChild(voiceStyles);

// Initialisation automatique
console.log('🎤 Système de bienvenue vocale initialisé');
const welcomeVoice = new WelcomeVoice();