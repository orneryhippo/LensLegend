export interface GroundingSource {
  uri: string;
  title: string;
}

export interface LandmarkInfo {
  name: string;
  description: string;
  sources: GroundingSource[];
}

export interface AppState {
  step: 'intro' | 'capture' | 'analyzing' | 'result' | 'error';
  image: string | null; // base64
  landmarkInfo: LandmarkInfo | null;
  audioBuffer: AudioBuffer | null;
  errorMessage: string | null;
}

export enum AnalysisStage {
  IDENTIFYING = 'Identifying landmark...',
  RESEARCHING = 'Fetching history...',
  GENERATING_AUDIO = 'Creating narration...',
}