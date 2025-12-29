export class AudioManager {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);

        this.currentSource = null;
        this.nextSource = null;
        this.isPlaying = false;

        this.context = null;
        this.energy = 'medium';

        // Oscillators map for demo (Context -> Frequency base)
        this.freqMap = {
            'wedding': 261.63, // C4
            'housewarming': 293.66, // D4
            'devotional': 329.63, // E4
            'festive': 392.00 // G4
        };

        this.rhythmTimer = null;
    }

    async resume() {
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    setContext(context) {
        this.context = context;
        if (this.isPlaying) {
            this.crossfadeToNewTrack();
        }
    }

    setEnergy(energy) {
        this.energy = energy;
        if (this.isPlaying) {
            // Restart rhythm to pick up new tempo
            this.startRhythm();
            // Modify current sound based on energy
            if (this.currentSource) {
                this.crossfadeToNewTrack();
            }
        }
    }

    async play() {
        this.isPlaying = true;
        this.playTone();
    }

    pause() {
        this.isPlaying = false;
        this.stopRhythm();
        if (this.currentSource) {
            this.currentSource.stop();
            this.currentSource = null;
        }
    }

    // DEMO: Play a synthesized tone instead of loading a file
    playTone() {
        if (!this.context) return;

        // Stop any existing source to prevent stacking during rapid clicks (if crossfade logic isn't blocking)
        // But crossfade handles it.

        const baseFreq = this.freqMap[this.context] || 440;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Main Drone / Melody layer
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq, this.ctx.currentTime);

        // Energy affects harmonic richness and volume
        let volume = 0.3; // Boosted from 0.1
        if (this.energy === 'low') {
            osc.type = 'sine';
            volume = 0.2; // Boosted from 0.05
        } else if (this.energy === 'medium') {
            osc.type = 'triangle';
            volume = 0.3; // Boosted from 0.1
        } else if (this.energy === 'high') {
            osc.type = 'sawtooth'; // More aggressive
            volume = 0.4; // Boosted from 0.15
        }

        osc.connect(gain);
        gain.connect(this.masterGain);

        // Continuous Drone
        gain.gain.setValueAtTime(0, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 1);

        osc.start();
        this.currentSource = osc;
        this.currentGain = gain;

        // Start Rhythm
        this.startRhythm();
    }

    startRhythm() {
        this.stopRhythm();
        // Simple lookahead scheduler could go here, but for demo we'll use setInterval

        const tempo = this.energy === 'high' ? 120 : (this.energy === 'medium' ? 90 : 60);
        const beatInterval = (60 / tempo) * 1000; // ms per beat

        // Play the first beat immediately
        this.playBeat(this.ctx.currentTime);
        console.log(`[Audio] Rhythm started. Tempo: ${tempo} BPM`);

        this.rhythmTimer = setInterval(() => {
            if (!this.isPlaying) return;
            this.playBeat(this.ctx.currentTime);
        }, beatInterval);
    }

    stopRhythm() {
        if (this.rhythmTimer) {
            clearInterval(this.rhythmTimer);
            this.rhythmTimer = null;
        }
    }

    playBeat(time) {
        // Kerala Chenda Approximation
        // 'Valanthala' (Bass) - Low booming sound
        // 'Edanthala' (Treble) - sharp crack

        const now = time;

        // Bass hit (Chenda Left)
        const oscLow = this.ctx.createOscillator();
        const gainLow = this.ctx.createGain();
        oscLow.connect(gainLow);
        gainLow.connect(this.masterGain);

        oscLow.frequency.setValueAtTime(150, now);
        oscLow.frequency.exponentialRampToValueAtTime(0.01, now + 0.5);

        gainLow.gain.setValueAtTime(1, now);
        gainLow.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

        oscLow.start(now);
        oscLow.stop(now + 0.5);

        // Treble hit (Chenda Right) - Only on medium/high energy
        if (this.energy !== 'low') {
            // Play on off-beats or specific pattern
            // For demo, we play a lighter 'tak' slightly after
            const oscHigh = this.ctx.createOscillator();
            const gainHigh = this.ctx.createGain();
            oscHigh.connect(gainHigh);
            gainHigh.connect(this.masterGain);

            oscHigh.type = 'square';
            oscHigh.frequency.setValueAtTime(800, now + 0.25);
            oscHigh.frequency.exponentialRampToValueAtTime(0.01, now + 0.35);

            gainHigh.gain.setValueAtTime(0.2, now + 0.25);
            gainHigh.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

            oscHigh.start(now + 0.25);
            oscHigh.stop(now + 0.35);
        }
    }

    crossfadeToNewTrack() {
        // Stop old rhythm
        this.stopRhythm();

        // Simple stop/start for demo
        if (this.currentSource) {
            const oldGain = this.currentGain;
            oldGain.gain.cancelScheduledValues(this.ctx.currentTime);
            oldGain.gain.setValueAtTime(oldGain.gain.value, this.ctx.currentTime);
            oldGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1); // Fade out 1s
            setTimeout(() => { if (oldGain) oldGain.disconnect(); }, 1200);
            this.currentSource.stop(this.ctx.currentTime + 1.2);
        }
        this.playTone();
    }
}
