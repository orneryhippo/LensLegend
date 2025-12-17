import React from 'react';
import { AnalysisStage } from '../types';

interface LoadingOverlayProps {
  stage: AnalysisStage;
  image: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ stage, image }) => {
  return (
    <div className="relative h-screen w-full flex flex-col items-center justify-center bg-black">
        {/* Background blurred image */}
        <img 
            src={`data:image/jpeg;base64,${image}`} 
            className="absolute inset-0 w-full h-full object-cover opacity-30 blur-xl"
            alt="Analyzing"
        />
        
        <div className="z-10 flex flex-col items-center space-y-6">
            <div className="relative">
                 {/* Spinner rings */}
                <div className="w-24 h-24 rounded-full border-4 border-t-blue-500 border-r-transparent border-b-purple-500 border-l-transparent animate-spin"></div>
                <div className="absolute inset-0 w-24 h-24 rounded-full border-4 border-t-transparent border-r-blue-300/30 border-b-transparent border-l-purple-300/30 animate-spin-slow"></div>
                
                {/* Center Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
            </div>

            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-white tracking-wide animate-pulse">
                    Thinking...
                </h2>
                <p className="text-blue-300 font-medium">
                    {stage}
                </p>
            </div>
        </div>
    </div>
  );
};

export default LoadingOverlay;