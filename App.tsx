import React, { useState } from 'react';
import CameraCapture from './components/CameraCapture';
import ARView from './components/ARView';
import LoadingOverlay from './components/LoadingOverlay';
import { AppState, AnalysisStage } from './types';
import { identifyLandmark, getLandmarkHistory, generateNarration } from './services/geminiService';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'intro', // Using 'intro' to show the capture screen initially
    image: null,
    landmarkInfo: null,
    audioBuffer: null,
    errorMessage: null,
  });

  const [loadingStage, setLoadingStage] = useState<AnalysisStage>(AnalysisStage.IDENTIFYING);

  const handleImageCaptured = async (base64Image: string) => {
    setState(prev => ({ ...prev, step: 'analyzing', image: base64Image, errorMessage: null }));
    
    try {
      // 1. Identify
      setLoadingStage(AnalysisStage.IDENTIFYING);
      const landmarkName = await identifyLandmark(base64Image);
      console.log("Identified:", landmarkName);

      if (landmarkName === "Unknown") {
        throw new Error("Could not identify a landmark. Please try getting closer or adjusting the angle.");
      }

      // 2. Fetch History
      setLoadingStage(AnalysisStage.RESEARCHING);
      const historyData = await getLandmarkHistory(landmarkName);
      console.log("History:", historyData);

      // 3. Generate Audio
      setLoadingStage(AnalysisStage.GENERATING_AUDIO);
      const audioBuffer = await generateNarration(historyData.description);
      console.log("Audio generated");

      setState(prev => ({
        ...prev,
        step: 'result',
        landmarkInfo: historyData,
        audioBuffer: audioBuffer
      }));

    } catch (error: any) {
      console.error(error);
      setState(prev => ({
        ...prev,
        step: 'error',
        errorMessage: error.message || "Something went wrong during analysis."
      }));
    }
  };

  const handleReset = () => {
    setState({
      step: 'intro',
      image: null,
      landmarkInfo: null,
      audioBuffer: null,
      errorMessage: null
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white overflow-hidden">
      
      {state.step === 'intro' && (
        <CameraCapture onImageCaptured={handleImageCaptured} />
      )}

      {state.step === 'analyzing' && state.image && (
        <LoadingOverlay stage={loadingStage} image={state.image} />
      )}

      {state.step === 'result' && state.image && state.landmarkInfo && (
        <ARView 
          image={state.image} 
          landmarkInfo={state.landmarkInfo} 
          audioBuffer={state.audioBuffer} 
          onReset={handleReset} 
        />
      )}

      {state.step === 'error' && (
        <div className="flex flex-col items-center justify-center h-screen p-8 text-center bg-black/90">
            <div className="bg-red-500/10 p-4 rounded-full mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
          <h2 className="text-xl font-bold text-white mb-2">Oops!</h2>
          <p className="text-gray-400 mb-8">{state.errorMessage}</p>
          <button 
            onClick={handleReset}
            className="px-6 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

export default App;