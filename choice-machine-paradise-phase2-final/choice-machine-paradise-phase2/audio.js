// 오디오 시스템
const AudioSystem = {
    enabled: true,
    context: null,
    
    // 오디오 컨텍스트 초기화
    init() {
        try {
            this.context = new (window.AudioContext || window.webkitAudioContext)();
            this.loadSettings();
        } catch (e) {
            console.warn('Web Audio API not supported', e);
        }
    },

    // 설정 로드
    loadSettings() {
        const saved = localStorage.getItem('audioEnabled');
        if (saved !== null) {
            this.enabled = saved === 'true';
        }
        this.updateUI();
    },

    // 설정 저장
    saveSettings() {
        localStorage.setItem('audioEnabled', this.enabled);
    },

    // 토글
    toggle() {
        this.enabled = !this.enabled;
        this.saveSettings();
        this.updateUI();
        
        if (this.enabled) {
            this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
    },

    // UI 업데이트
    updateUI() {
        const btn = document.getElementById('soundToggle');
        if (btn) {
            btn.textContent = this.enabled ? '🔊' : '🔇';
            btn.title = this.enabled ? '소리 끄기' : '소리 켜기';
        }
    },

    // 배경음악 재생
    playBackgroundMusic() {
        if (!this.enabled || !this.context) return;
        
        // 간단한 배경음악 생성 (실제로는 파일 사용 권장)
        const melody = [
            { freq: 523.25, duration: 0.3 }, // C5
            { freq: 587.33, duration: 0.3 }, // D5
            { freq: 659.25, duration: 0.3 }, // E5
            { freq: 783.99, duration: 0.3 }, // G5
            { freq: 659.25, duration: 0.3 }, // E5
            { freq: 587.33, duration: 0.3 }, // D5
        ];

        let currentTime = this.context.currentTime;
        
        const playMelody = () => {
            if (!this.enabled) return;
            
            melody.forEach((note, index) => {
                const oscillator = this.context.createOscillator();
                const gainNode = this.context.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(this.context.destination);
                
                oscillator.frequency.value = note.freq;
                oscillator.type = 'sine';
                
                const startTime = currentTime + (index * note.duration);
                
                gainNode.gain.setValueAtTime(0.1, startTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + note.duration);
                
                oscillator.start(startTime);
                oscillator.stop(startTime + note.duration);
            });
            
            currentTime = this.context.currentTime + (melody.length * 0.3);
            
            if (this.enabled) {
                setTimeout(playMelody, melody.length * 300);
            }
        };
        
        playMelody();
    },

    // 배경음악 정지
    stopBackgroundMusic() {
        // 실제 구현에서는 오디오 요소를 정지
    },

    // 효과음 재생
    playSound(type) {
        if (!this.enabled || !this.context) return;

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);
        
        const now = this.context.currentTime;
        
        switch (type) {
            case 'click':
                oscillator.frequency.value = 800;
                oscillator.type = 'square';
                gainNode.gain.setValueAtTime(0.3, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
                oscillator.start(now);
                oscillator.stop(now + 0.1);
                break;
                
            case 'win':
                // 승리 효과음 - 상승하는 화음
                [523.25, 659.25, 783.99].forEach((freq, i) => {
                    const osc = this.context.createOscillator();
                    const gain = this.context.createGain();
                    osc.connect(gain);
                    gain.connect(this.context.destination);
                    
                    osc.frequency.value = freq;
                    osc.type = 'sine';
                    gain.gain.setValueAtTime(0.3, now + i * 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
                    
                    osc.start(now + i * 0.1);
                    osc.stop(now + i * 0.1 + 0.3);
                });
                break;
                
            case 'lose':
                // 실패 효과음 - 하강하는 음
                [400, 300, 200].forEach((freq, i) => {
                    const osc = this.context.createOscillator();
                    const gain = this.context.createGain();
                    osc.connect(gain);
                    gain.connect(this.context.destination);
                    
                    osc.frequency.value = freq;
                    osc.type = 'sawtooth';
                    gain.gain.setValueAtTime(0.2, now + i * 0.1);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
                    
                    osc.start(now + i * 0.1);
                    osc.stop(now + i * 0.1 + 0.2);
                });
                break;
                
            case 'spin':
                // 회전 효과음
                const spinOsc = this.context.createOscillator();
                const spinGain = this.context.createGain();
                spinOsc.connect(spinGain);
                spinGain.connect(this.context.destination);
                
                spinOsc.type = 'sawtooth';
                spinOsc.frequency.setValueAtTime(200, now);
                spinOsc.frequency.exponentialRampToValueAtTime(800, now + 1);
                
                spinGain.gain.setValueAtTime(0.2, now);
                spinGain.gain.exponentialRampToValueAtTime(0.01, now + 1);
                
                spinOsc.start(now);
                spinOsc.stop(now + 1);
                break;
                
            case 'coin':
                // 코인 효과음
                [1046.50, 1318.51].forEach((freq, i) => {
                    const osc = this.context.createOscillator();
                    const gain = this.context.createGain();
                    osc.connect(gain);
                    gain.connect(this.context.destination);
                    
                    osc.frequency.value = freq;
                    osc.type = 'sine';
                    gain.gain.setValueAtTime(0.3, now + i * 0.05);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.05 + 0.1);
                    
                    osc.start(now + i * 0.05);
                    osc.stop(now + i * 0.05 + 0.1);
                });
                break;
                
            case 'perfect':
                // 완벽한 타이밍 효과음
                [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
                    const osc = this.context.createOscillator();
                    const gain = this.context.createGain();
                    osc.connect(gain);
                    gain.connect(this.context.destination);
                    
                    osc.frequency.value = freq;
                    osc.type = 'sine';
                    gain.gain.setValueAtTime(0.4, now + i * 0.08);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.2);
                    
                    osc.start(now + i * 0.08);
                    osc.stop(now + i * 0.08 + 0.2);
                });
                break;
        }
    },

    // 버튼 클릭음
    click() {
        this.playSound('click');
    },

    // 승리음
    win() {
        this.playSound('win');
    },

    // 실패음
    lose() {
        this.playSound('lose');
    },

    // 회전음
    spin() {
        this.playSound('spin');
    },

    // 코인음
    coin() {
        this.playSound('coin');
    },

    // 퍼펙트음
    perfect() {
        this.playSound('perfect');
    }
};

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    AudioSystem.init();
    
    // 사운드 토글 버튼
    const soundToggle = document.getElementById('soundToggle');
    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            AudioSystem.toggle();
        });
    }

    // 사용자 인터랙션 후 오디오 컨텍스트 시작
    document.addEventListener('click', () => {
        if (AudioSystem.context && AudioSystem.context.state === 'suspended') {
            AudioSystem.context.resume();
        }
    }, { once: true });
});
