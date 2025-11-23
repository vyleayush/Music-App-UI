// Enhanced Music Streaming App JavaScript

class MusicStreamingApp {
    constructor() {
        this.currentSection = 'home';
        this.currentMood = null;
        this.isPlaying = false;
        this.currentVolume = 75;
        this.currentSpeed = 1.0;
        this.sleepTimer = null;
        this.sleepTimerInterval = null;
        this.voiceListening = false;

        // App data
        this.data = {
            currentSong: {
                title: "Kya Hua Tera Vada",
                artist: "Sushma Shrestha, Mohammed Rafi, R. D. Burman",
                album: "Hum Kisise Kum Naheen",
                duration: "4:17",
                progress: "2:51"
            },
            playlists: [
                {name: "Peace", tracks: 12, duration: "45 min", cover: "🌅", collaborative: false},
                {name: "Songs", tracks: 184, duration: "11h 45m", cover: "🌊", collaborative: true},
                {name: "One Love", tracks: 8, duration: "32 min", cover: "💜", collaborative: false},
                {name: "Energetic Bollywood", tracks: 23, duration: "1h 28m", cover: "🧡", collaborative: false},
                {name: "Nostalgic Hindi", tracks: 45, duration: "3h 12m", cover: "🌸", collaborative: true}
            ],
            moodOptions: [
                {id: "happy", name: "Happy", icon: "😊", color: "#FFD700"},
                {id: "sad", name: "Sad", icon: "😢", color: "#87CEEB"},  
                {id: "energetic", name: "Energetic", icon: "⚡", color: "#FF6B6B"},
                {id: "calm", name: "Calm", icon: "🧘", color: "#98FB98"},
                {id: "focus", name: "Focus", icon: "🎯", color: "#DDA0DD"},
                {id: "party", name: "Party", icon: "🎉", color: "#FF1493"}
            ],
            aiRecommendations: {
                happy: [
                    {title: "Watermelon Sugar", artist: "Harry Styles", reason: "Upbeat and cheerful to match your mood"},
                    {title: "Good as Hell", artist: "Lizzo", reason: "Feel-good vibes that boost happiness"},
                    {title: "Can't Stop the Feeling", artist: "Justin Timberlake", reason: "Infectious positivity"}
                ],
                sad: [
                    {title: "Someone Like You", artist: "Adele", reason: "Emotional depth for reflection"},
                    {title: "Hurt", artist: "Johnny Cash", reason: "Beautiful melancholy"},
                    {title: "Mad World", artist: "Gary Jules", reason: "Contemplative and moving"}
                ],
                energetic: [
                    {title: "Blinding Lights", artist: "The Weeknd", reason: "Perfect energetic vibe"},
                    {title: "Levitating", artist: "Dua Lipa", reason: "High energy dance vibes"},
                    {title: "Pump It", artist: "Black Eyed Peas", reason: "Gets your blood pumping"}
                ],
                calm: [
                    {title: "Weightless", artist: "Marconi Union", reason: "Scientifically designed to relax"},
                    {title: "River", artist: "Joni Mitchell", reason: "Peaceful and soothing"},
                    {title: "Clair de Lune", artist: "Claude Debussy", reason: "Serene classical beauty"}
                ],
                focus: [
                    {title: "Ludovico Einaudi - Nuvole Bianche", artist: "Ludovico Einaudi", reason: "Perfect for concentration"},
                    {title: "Brain Food", artist: "Various", reason: "Instrumental focus music"},
                    {title: "Forest Sounds", artist: "Nature", reason: "Natural white noise"}
                ],
                party: [
                    {title: "Uptown Funk", artist: "Bruno Mars", reason: "Ultimate party anthem"},
                    {title: "I Gotta Feeling", artist: "Black Eyed Peas", reason: "Classic party starter"},
                    {title: "Dancing Queen", artist: "ABBA", reason: "Timeless dance floor filler"}
                ]
            },
            friendsActivity: [
                {name: "Sarah", track: "Shape of You", artist: "Ed Sheeran", time: "2 min ago", avatar: "👩‍🦱"},
                {name: "Mike", track: "Bohemian Rhapsody", artist: "Queen", time: "5 min ago", avatar: "👨‍🦲"},
                {name: "Emma", track: "Dancing Queen", artist: "ABBA", time: "12 min ago", avatar: "👩‍🦰"}
            ],
            listeningStats: {
                totalHours: 127,
                topGenre: "Pop",
                topArtist: "Arijit Singh",
                songsPlayed: 1543,
                genreBreakdown: [
                    {genre: "Bollywood", percentage: 35},
                    {genre: "Pop", percentage: 25}, 
                    {genre: "Rock", percentage: 20},
                    {genre: "Classical", percentage: 10},
                    {genre: "Electronic", percentage: 10}
                ]
            },
            discoveryContent: [
                {title: "New Music Friday", description: "Fresh tracks just for you", type: "playlist"},
                {title: "Acoustic Covers", description: "Stripped down versions", type: "genre"},
                {title: "Indie Rock Rising", description: "Up-and-coming artists", type: "discovery"}
            ]
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderMoodSelector();
        this.renderFriendsActivity();
        this.renderPlaylists();
        this.renderDiscoveryItems();
        this.updatePlayerInfo();
        this.showStatsChart();
        this.startFriendsActivityUpdates();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.target.dataset.section;
                this.showSection(section);
            });
        });

        // Player controls
        document.getElementById('playBtn').addEventListener('click', () => this.togglePlay());
        document.getElementById('prevBtn').addEventListener('click', () => this.previousTrack());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextTrack());
        document.getElementById('volumeSlider').addEventListener('input', (e) => this.setVolume(e.target.value));

        // Modal controls
        this.setupModalListeners();

        // Advanced controls
        document.getElementById('equalizerBtn').addEventListener('click', () => this.showModal('equalizerModal'));
        document.getElementById('effectsBtn').addEventListener('click', () => this.showModal('effectsModal'));
        document.getElementById('sleepTimerBtn').addEventListener('click', () => this.showModal('sleepTimerModal'));

        // Header controls
        document.getElementById('voiceBtn').addEventListener('click', () => this.showModal('voiceModal'));
        document.getElementById('themeBtn').addEventListener('click', () => this.showModal('themeModal'));

        // FAB
        document.getElementById('fabBtn').addEventListener('click', () => this.showAIFeatures());

        // Listening party
        document.getElementById('startPartyBtn').addEventListener('click', () => this.startListeningParty());

        // Mix buttons
        document.querySelectorAll('.mix-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.generateSmartMix(e.target.textContent));
        });

        // Genre stations
        document.querySelectorAll('.station-card').forEach(card => {
            card.addEventListener('click', (e) => this.playGenreStation(e.target.dataset.genre));
        });
    }

    setupModalListeners() {
        // Modal close buttons and overlays
        document.querySelectorAll('.modal-close, .modal-overlay').forEach(element => {
            element.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) this.hideModal(modal.id);
            });
        });

        // Equalizer controls
        document.querySelectorAll('.eq-preset').forEach(preset => {
            preset.addEventListener('click', (e) => this.setEQPreset(e.target.dataset.preset));
        });

        document.querySelectorAll('.eq-input').forEach(slider => {
            slider.addEventListener('input', (e) => this.updateEQValue(e.target));
        });

        // Effects controls
        document.querySelectorAll('.effect-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => this.toggleEffect(e.target.dataset.effect, e.target.checked));
        });

        document.getElementById('speedSlider').addEventListener('input', (e) => this.setPlaybackSpeed(e.target.value));

        // Timer buttons
        document.querySelectorAll('.timer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setSleepTimer(e.target.dataset.minutes));
        });

        document.getElementById('cancelTimer').addEventListener('click', () => this.cancelSleepTimer());

        // Theme customizer
        document.getElementById('primaryColorPicker').addEventListener('change', (e) => this.updatePrimaryColor(e.target.value));

        document.querySelectorAll('input[name="layout"]').forEach(radio => {
            radio.addEventListener('change', (e) => this.updateLayout(e.target.value));
        });
    }

    showSection(sectionId) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

        // Show section
        document.querySelectorAll('.content-section').forEach(section => section.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');

        this.currentSection = sectionId;

        // Load section-specific content
        if (sectionId === 'stats') {
            setTimeout(() => this.showStatsChart(), 100);
        }
    }

    renderMoodSelector() {
        const container = document.getElementById('moodSelector');
        container.innerHTML = this.data.moodOptions.map(mood => `
            <div class="mood-option" data-mood="${mood.id}" style="--mood-color: ${mood.color}">
                <div class="mood-icon">${mood.icon}</div>
                <div class="mood-name">${mood.name}</div>
            </div>
        `).join('');

        // Add click listeners
        document.querySelectorAll('.mood-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const moodId = e.currentTarget.dataset.mood;
                this.selectMood(moodId);
            });
        });
    }

    selectMood(moodId) {
        // Update UI
        document.querySelectorAll('.mood-option').forEach(option => option.classList.remove('active'));
        document.querySelector(`[data-mood="${moodId}"]`).classList.add('active');

        this.currentMood = moodId;

        // Update theme based on mood
        const mood = this.data.moodOptions.find(m => m.id === moodId);
        if (mood) {
            this.updateMoodTheme(mood.color);
        }

        // Generate AI recommendations
        this.renderAIRecommendations(moodId);

        // Show notification
        this.showNotification(`Mood set to ${mood.name}! Generating recommendations...`);
    }

    updateMoodTheme(color) {
        document.documentElement.style.setProperty('--color-primary', color);
        
        // Add subtle animation
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    renderAIRecommendations(moodId) {
        const container = document.getElementById('aiRecommendations');
        const recommendations = this.data.aiRecommendations[moodId] || [];

        container.innerHTML = recommendations.map((rec, index) => `
            <div class="recommendation-card" data-track="${index}">
                <h4>${rec.title}</h4>
                <p>${rec.artist}</p>
                <p class="recommendation-reason">${rec.reason}</p>
            </div>
        `).join('');

        // Add click listeners
        document.querySelectorAll('.recommendation-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const trackIndex = e.currentTarget.dataset.track;
                this.playRecommendation(recommendations[trackIndex]);
            });
        });
    }

    playRecommendation(track) {
        this.data.currentSong.title = track.title;
        this.data.currentSong.artist = track.artist;
        this.updatePlayerInfo();
        this.isPlaying = true;
        this.updatePlayButton();
        this.showNotification(`Now playing: ${track.title}`);
    }

    renderFriendsActivity() {
        const container = document.getElementById('friendsList');
        container.innerHTML = this.data.friendsActivity.map(friend => `
            <div class="friend-activity">
                <div class="friend-avatar">${friend.avatar}</div>
                <div class="friend-info">
                    <h4>${friend.name}</h4>
                    <p>${friend.track} • ${friend.artist}</p>
                    <p>${friend.time}</p>
                </div>
            </div>
        `).join('');
    }

    startFriendsActivityUpdates() {
        // Simulate real-time updates
        setInterval(() => {
            this.data.friendsActivity.forEach(friend => {
                const timeMatch = friend.time.match(/(\d+) min ago/);
                if (timeMatch) {
                    const minutes = parseInt(timeMatch[1]) + 1;
                    friend.time = `${minutes} min ago`;
                }
            });
            this.renderFriendsActivity();
        }, 60000); // Update every minute
    }

    renderPlaylists() {
        const container = document.getElementById('playlistsGrid');
        container.innerHTML = this.data.playlists.map((playlist, index) => `
            <div class="playlist-card" data-playlist="${index}">
                <div class="playlist-cover" style="background: var(--color-bg-${(index % 8) + 1})">${playlist.cover}</div>
                <div class="playlist-info">
                    <h4>${playlist.name}</h4>
                    <div class="playlist-meta">
                        <span>${playlist.tracks} tracks</span>
                        <span>${playlist.duration}</span>
                    </div>
                    ${playlist.collaborative ? '<span class="collaborative-indicator">Collaborative</span>' : ''}
                </div>
            </div>
        `).join('');

        // Add click listeners
        document.querySelectorAll('.playlist-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const playlistIndex = e.currentTarget.dataset.playlist;
                this.openPlaylist(this.data.playlists[playlistIndex]);
            });
        });
    }

    openPlaylist(playlist) {
        this.showNotification(`Opening ${playlist.name} playlist`);
        // Here you would typically navigate to playlist view
    }

    renderDiscoveryItems() {
        const container = document.getElementById('discoveryItems');
        const items = this.data.discoveryContent;
        
        items.forEach((item, index) => {
            const angle = (index * (360 / items.length)) * (Math.PI / 180);
            const radius = 120;
            const x = 150 + radius * Math.cos(angle) - 30;
            const y = 150 + radius * Math.sin(angle) - 30;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'radar-item';
            itemEl.style.left = `${x}px`;
            itemEl.style.top = `${y}px`;
            itemEl.textContent = item.title;
            itemEl.addEventListener('click', () => this.exploreDiscovery(item));
            
            container.appendChild(itemEl);
        });
    }

    exploreDiscovery(item) {
        this.showNotification(`Exploring ${item.title}: ${item.description}`);
    }

    showStatsChart() {
        const ctx = document.getElementById('genreChart');
        if (!ctx) return;

        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: this.data.listeningStats.genreBreakdown.map(g => g.genre),
                datasets: [{
                    data: this.data.listeningStats.genreBreakdown.map(g => g.percentage),
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: getComputedStyle(document.documentElement).getPropertyValue('--color-text'),
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    // Player controls
    togglePlay() {
        this.isPlaying = !this.isPlaying;
        this.updatePlayButton();
        this.showNotification(this.isPlaying ? 'Playing' : 'Paused');
    }

    updatePlayButton() {
        const playBtn = document.getElementById('playBtn');
        playBtn.textContent = this.isPlaying ? '⏸️' : '▶️';
    }

    previousTrack() {
        this.showNotification('Previous track');
        // Simulate track change
        this.data.currentSong.progress = "0:00";
        this.updatePlayerInfo();
    }

    nextTrack() {
        this.showNotification('Next track');
        // Simulate track change
        this.data.currentSong.progress = "0:00";
        this.updatePlayerInfo();
    }

    setVolume(volume) {
        this.currentVolume = volume;
        document.getElementById('volumeBtn').textContent = volume > 0 ? '🔊' : '🔇';
    }

    updatePlayerInfo() {
        document.getElementById('songTitle').textContent = this.data.currentSong.title;
        document.getElementById('songArtist').textContent = this.data.currentSong.artist;
        document.getElementById('songAlbum').textContent = this.data.currentSong.album;
        document.getElementById('currentTime').textContent = this.data.currentSong.progress;
        document.getElementById('totalTime').textContent = this.data.currentSong.duration;
    }

    // Modal management
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            
            // Special handling for voice modal
            if (modalId === 'voiceModal') {
                this.startVoiceListening();
            }
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            
            // Special handling for voice modal
            if (modalId === 'voiceModal') {
                this.stopVoiceListening();
            }
        }
    }

    // Equalizer controls
    setEQPreset(preset) {
        document.querySelectorAll('.eq-preset').forEach(p => p.classList.remove('active'));
        document.querySelector(`[data-preset="${preset}"]`).classList.add('active');
        
        const presets = {
            flat: [0, 0, 0],
            rock: [3, -1, 2],
            pop: [1, 2, 1],
            classical: [-1, 1, 2]
        };
        
        const values = presets[preset] || [0, 0, 0];
        ['bass', 'mid', 'treble'].forEach((freq, index) => {
            const slider = document.querySelector(`[data-freq="${freq}"]`);
            const valueDisplay = slider.parentElement.querySelector('.eq-value');
            slider.value = values[index];
            valueDisplay.textContent = values[index];
        });
        
        this.showNotification(`EQ preset: ${preset}`);
    }

    updateEQValue(slider) {
        const valueDisplay = slider.parentElement.querySelector('.eq-value');
        valueDisplay.textContent = slider.value;
    }

    // Effects controls
    toggleEffect(effect, enabled) {
        this.showNotification(`${effect} ${enabled ? 'enabled' : 'disabled'}`);
    }

    setPlaybackSpeed(speed) {
        this.currentSpeed = parseFloat(speed);
        document.querySelector('.speed-value').textContent = `${speed}x`;
        this.showNotification(`Playback speed: ${speed}x`);
    }

    // Sleep timer
    setSleepTimer(minutes) {
        this.cancelSleepTimer(); // Cancel any existing timer
        
        document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-minutes="${minutes}"]`).classList.add('active');
        
        const totalSeconds = parseInt(minutes) * 60;
        this.sleepTimer = totalSeconds;
        
        document.querySelector('.timer-options').style.display = 'none';
        document.querySelector('.timer-display').classList.remove('hidden');
        
        this.sleepTimerInterval = setInterval(() => {
            this.sleepTimer--;
            const mins = Math.floor(this.sleepTimer / 60);
            const secs = this.sleepTimer % 60;
            document.getElementById('countdown').textContent = 
                `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            
            if (this.sleepTimer <= 0) {
                this.cancelSleepTimer();
                this.isPlaying = false;
                this.updatePlayButton();
                this.hideModal('sleepTimerModal');
                this.showNotification('Sleep timer finished - music paused');
            }
        }, 1000);
        
        this.showNotification(`Sleep timer set for ${minutes} minutes`);
    }

    cancelSleepTimer() {
        if (this.sleepTimerInterval) {
            clearInterval(this.sleepTimerInterval);
            this.sleepTimerInterval = null;
        }
        
        document.querySelector('.timer-options').style.display = 'grid';
        document.querySelector('.timer-display').classList.add('hidden');
        document.querySelectorAll('.timer-btn').forEach(btn => btn.classList.remove('active'));
    }

    // Voice commands
    startVoiceListening() {
        this.voiceListening = true;
        document.getElementById('voiceStatus').innerHTML = `
            <div class="voice-indicator">🎤</div>
            <p>Listening... Say a command!</p>
        `;
        
        // Simulate voice recognition
        setTimeout(() => {
            if (this.voiceListening) {
                this.processVoiceCommand('play music');
            }
        }, 3000);
    }

    stopVoiceListening() {
        this.voiceListening = false;
    }

    processVoiceCommand(command) {
        if (!this.voiceListening) return;
        
        command = command.toLowerCase();
        
        if (command.includes('play')) {
            this.isPlaying = true;
            this.updatePlayButton();
            this.showNotification('Voice command: Playing music');
        } else if (command.includes('pause')) {
            this.isPlaying = false;
            this.updatePlayButton();
            this.showNotification('Voice command: Pausing music');
        } else if (command.includes('next')) {
            this.nextTrack();
            this.showNotification('Voice command: Next track');
        } else if (command.includes('previous')) {
            this.previousTrack();
            this.showNotification('Voice command: Previous track');
        } else if (command.includes('stats')) {
            this.hideModal('voiceModal');
            this.showSection('stats');
            this.showNotification('Voice command: Showing stats');
        } else if (command.includes('volume up')) {
            this.setVolume(Math.min(100, this.currentVolume + 10));
            this.showNotification('Voice command: Volume up');
        } else if (command.includes('volume down')) {
            this.setVolume(Math.max(0, this.currentVolume - 10));
            this.showNotification('Voice command: Volume down');
        }
        
        this.hideModal('voiceModal');
    }

    // Theme customization
    updatePrimaryColor(color) {
        document.documentElement.style.setProperty('--color-primary', color);
        this.showNotification('Theme color updated');
    }

    updateLayout(layout) {
        document.body.classList.toggle('compact-layout', layout === 'compact');
        this.showNotification(`Layout changed to ${layout}`);
    }

    // Social features
    startListeningParty() {
        this.showNotification('Starting listening party! Invite friends to join.');
        document.getElementById('startPartyBtn').textContent = 'Party Active 🎉';
        document.getElementById('startPartyBtn').disabled = true;
        
        // Re-enable after 5 seconds for demo
        setTimeout(() => {
            document.getElementById('startPartyBtn').textContent = 'Start Party';
            document.getElementById('startPartyBtn').disabled = false;
        }, 5000);
    }

    generateSmartMix(type) {
        this.showNotification(`Generating ${type} smart mix...`);
        
        // Simulate loading
        setTimeout(() => {
            this.showNotification(`${type} smart mix ready! Added to your library.`);
        }, 2000);
    }

    playGenreStation(genre) {
        this.showNotification(`Playing ${genre} radio station`);
        this.data.currentSong.title = `${genre} Radio`;
        this.data.currentSong.artist = 'Various Artists';
        this.updatePlayerInfo();
        this.isPlaying = true;
        this.updatePlayButton();
    }

    // AI features via FAB
    showAIFeatures() {
        const features = [
            'Generate mood playlist',
            'Find similar artists',
            'Discover new genres',
            'Create workout mix',
            'Smart radio station'
        ];
        
        const randomFeature = features[Math.floor(Math.random() * features.length)];
        this.showNotification(`AI Feature: ${randomFeature}`);
    }

    // Notifications
    showNotification(message) {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 24px;
            background: var(--color-surface);
            border: 1px solid var(--color-border);
            border-radius: var(--radius-base);
            padding: var(--space-12) var(--space-16);
            box-shadow: var(--shadow-lg);
            z-index: 3000;
            max-width: 300px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.musicApp = new MusicStreamingApp();
    
    // Add some additional interactive behaviors
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                window.musicApp.togglePlay();
                break;
            case 'ArrowRight':
                e.preventDefault();
                window.musicApp.nextTrack();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                window.musicApp.previousTrack();
                break;
            case 'KeyM':
                e.preventDefault();
                if (e.shiftKey) {
                    window.musicApp.showSection('stats');
                }
                break;
        }
    });
    
    // Progress bar interaction
    document.querySelector('.progress-bar').addEventListener('click', (e) => {
        const rect = e.target.getBoundingClientRect();
        const percentage = (e.clientX - rect.left) / rect.width;
        const fill = document.querySelector('.progress-fill');
        fill.style.width = `${percentage * 100}%`;
        
        // Update time display
        const totalSeconds = 4 * 60 + 17; // 4:17
        const currentSeconds = Math.floor(totalSeconds * percentage);
        const mins = Math.floor(currentSeconds / 60);
        const secs = currentSeconds % 60;
        document.getElementById('currentTime').textContent = 
            `${mins}:${secs.toString().padStart(2, '0')}`;
    });
    
    // Add hover effects for better UX
    document.querySelectorAll('.mood-option, .recommendation-card, .playlist-card').forEach(element => {
        element.addEventListener('mouseenter', (e) => {
            e.target.style.transform = 'translateY(-2px)';
        });
        
        element.addEventListener('mouseleave', (e) => {
            e.target.style.transform = '';
        });
    });
    
    // Simulate progress bar animation
    setInterval(() => {
        if (window.musicApp.isPlaying) {
            const progressFill = document.querySelector('.progress-fill');
            const currentWidth = parseFloat(progressFill.style.width) || 66;
            if (currentWidth < 100) {
                progressFill.style.width = `${currentWidth + 0.1}%`;
            }
        }
    }, 1000);
    
    console.log('Enhanced Music Streaming App initialized successfully! 🎵');
});