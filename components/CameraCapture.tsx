import React, { useRef } from 'react';

interface CameraCaptureProps {
  onImageCaptured: (base64: string) => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onImageCaptured }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const result = reader.result as string;
        const base64 = result.split(',')[1]; 
        onImageCaptured(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerCamera = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-6 text-center space-y-8 animate-fade-in">
      <div className="space-y-4 max-w-md">
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
          LensLegend
        </h1>
        <p className="text-gray-300 text-lg">
          Point your camera at a landmark to hear its story.
        </p>
      </div>

      <div className="relative group cursor-pointer" onClick={triggerCamera}>
        <div className="absolute -inset-1 bg-gradient-to-r from-pink-600 to-violet-600 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
        <button className="relative px-8 py-8 bg-black rounded-full leading-none flex items-center divide-x divide-gray-600">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        </button>
      </div>
      
      <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold">
        Tap to Scan
      </p>

      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
    </div>
  );
};

export default CameraCapture;