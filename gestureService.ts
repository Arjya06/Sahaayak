
import { Gesture } from '../types';

type Landmark = { x: number; y: number; z: number };

class GestureService {
  private readonly ASPECT_RATIO_THRESHOLD = 0.6; // For open/closed fist detection
  
  public recognizeGesture(landmarks: Landmark[][]): { gesture: Gesture | null; hand: string; confidence: number } {
    for (let i = 0; i < landmarks.length; i++) {
      const handLandmarks = landmarks[i];
      const result = this.analyzeHand(handLandmarks);
      if (result.gesture) {
        return { ...result, hand: i === 0 ? 'First' : 'Second' };
      }
    }
    return { gesture: null, hand: '', confidence: 0 };
  }

  private analyzeHand(lm: Landmark[]): { gesture: Gesture | null; confidence: number } {
    if (lm.length !== 21) return { gesture: null, confidence: 0 };

    const thumbIsOpen = lm[4].x < lm[3].x && lm[4].x < lm[2].x;
    const indexIsOpen = lm[8].y < lm[6].y;
    const middleIsOpen = lm[12].y < lm[10].y;
    const ringIsOpen = lm[16].y < lm[14].y;
    const pinkyIsOpen = lm[20].y < lm[18].y;

    // Gesture: "I Love You" (thumb, index, pinky up)
    if (thumbIsOpen && indexIsOpen && !middleIsOpen && !ringIsOpen && pinkyIsOpen) {
      return { gesture: Gesture.I_Love_You, confidence: 0.95 };
    }

    // Gesture: "Peace" (index and middle up)
    if (indexIsOpen && middleIsOpen && !ringIsOpen && !pinkyIsOpen && !thumbIsOpen) {
      return { gesture: Gesture.Peace, confidence: 0.9 };
    }

    // Gesture: "Hello" / "Open Palm" (all fingers up)
    if (thumbIsOpen && indexIsOpen && middleIsOpen && ringIsOpen && pinkyIsOpen) {
      return { gesture: Gesture.Hello, confidence: 0.85 };
    }

    // Gesture: "Please" (flat hand on chest - simplified by checking for open hand and position)
    const palmCenterY = lm[0].y;
    if (indexIsOpen && middleIsOpen && ringIsOpen && pinkyIsOpen && palmCenterY > 0.4) {
      return { gesture: Gesture.Please, confidence: 0.75 };
    }
    
    // Gesture: "Thank You" (flat hand from chin - simplified by open hand moving away)
    // This is hard to detect without motion, so we'll use a static pose as a proxy.
    if(thumbIsOpen && indexIsOpen && middleIsOpen && ringIsOpen && pinkyIsOpen && lm[0].y < 0.4) {
        return { gesture: Gesture.Thank_You, confidence: 0.70 };
    }

    // Gesture: "Yes" (nodding fist) - Simplified to just a fist
    const isFist = !indexIsOpen && !middleIsOpen && !ringIsOpen && !pinkyIsOpen;
    if (isFist) {
        // Distinguish Closed_Fist (mute) from Yes
        // For simplicity, any fist is Closed_Fist. 'Yes' would need motion tracking.
        return { gesture: Gesture.Closed_Fist, confidence: 0.9 };
    }
    
    // Gesture: "No" (index, middle, thumb together shaking) - Simplified to just index/middle/thumb closed
    if(!indexIsOpen && !middleIsOpen && ringIsOpen && pinkyIsOpen) {
        return { gesture: Gesture.No, confidence: 0.8 }
    }


    return { gesture: null, confidence: 0 };
  }
}

export const gestureService = new GestureService();
