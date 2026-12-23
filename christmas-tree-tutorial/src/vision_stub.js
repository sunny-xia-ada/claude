// Stand-in for MediaPipe during filming: the page's own gesture code runs unchanged,
// but reads the landmarks of our drawn hand (window.top.__lm) instead of a camera hand.
export const FilesetResolver = { forVisionTasks: async () => ({}) };
export const HandLandmarker = { createFromOptions: async () => ({ detectForVideo: () => ({ landmarks: window.top.__lm ? [window.top.__lm] : [] }) }) };
export const FaceLandmarker = { createFromOptions: async () => ({ detectForVideo: () => ({ faceLandmarks: [] }) }) };
