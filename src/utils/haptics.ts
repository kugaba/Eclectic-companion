// Android Haptic Feedback simulation utility
export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | number | number[];

export function triggerHaptic(pattern: HapticType = 'light') {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    try {
      if (typeof pattern === 'number') {
        navigator.vibrate(pattern);
      } else if (Array.isArray(pattern)) {
        navigator.vibrate(pattern);
      } else {
        switch (pattern) {
          case 'light':
            navigator.vibrate(12);
            break;
          case 'medium':
            navigator.vibrate(25);
            break;
          case 'heavy':
            navigator.vibrate([40, 30, 40]);
            break;
          case 'success':
            navigator.vibrate([15, 50, 20]);
            break;
          case 'warning':
            navigator.vibrate([30, 40, 30, 40]);
            break;
        }
      }
    } catch {
      // Ignore vibration error if not permitted
    }
  }
}
