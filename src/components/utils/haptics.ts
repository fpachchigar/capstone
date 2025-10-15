/**
 * Haptic Feedback & Sound Effects Utilities
 * 
 * This file provides haptic feedback for mobile devices and placeholder functions for sound effects.
 * 
 * HAPTIC FEEDBACK:
 * - Works automatically on devices that support the Vibration API
 * - No additional setup required
 * - Gracefully degrades on unsupported devices
 * 
 * SOUND EFFECTS - HOW TO ADD REAL SOUNDS:
 * 
 * 1. Create a /public/sounds directory in your project root
 * 
 * 2. Add audio files:
 *    - success.mp3 (for successful actions)
 *    - click.mp3 (for button clicks)
 *    - celebration.mp3 (for major achievements)
 *    - notification.mp3 (for alerts)
 * 
 * 3. Uncomment the code in the sounds.play() function below
 * 
 * 4. Optional: Adjust volume levels (currently set to 0.5)
 * 
 * RECOMMENDED SOUND TYPES:
 * - Use short, pleasant sounds (< 1 second)
 * - Soft, baby-friendly tones
 * - Consider using baby-themed sounds (gentle chimes, soft bells, etc.)
 * 
 * FREE SOUND RESOURCES:
 * - Freesound.org
 * - Zapsplat.com
 * - Mixkit.co/free-sound-effects
 */

export const haptics = {
  // Light tap feedback
  light: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  },

  // Medium feedback for button presses
  medium: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate(20);
    }
  },

  // Strong feedback for success actions
  success: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([20, 10, 20]);
    }
  },

  // Error feedback
  error: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([50, 50, 50]);
    }
  },

  // Celebration pattern
  celebration: () => {
    if ('vibrate' in navigator) {
      navigator.vibrate([30, 20, 30, 20, 50]);
    }
  }
};

// Sound effect utilities
// Note: To add real sounds, place audio files in a /public/sounds directory
// and uncomment the code below

export const sounds = {
  play: (soundName: 'success' | 'click' | 'celebration' | 'notification') => {
    // Uncomment to enable sounds:
    /*
    const audio = new Audio(`/sounds/${soundName}.mp3`);
    audio.volume = 0.5;
    audio.play().catch(err => console.log('Audio play failed:', err));
    */
    
    // For now, just log
    console.log(`🔊 Sound: ${soundName}`);
  }
};