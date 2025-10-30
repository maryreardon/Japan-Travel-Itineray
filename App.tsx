
import React, { useState, useCallback } from 'react';
import { generateItinerary, ItineraryParams } from './services/geminiService';
import { INTERESTS } from './constants';
import { CherryBlossomIcon, PaperAirplaneIcon } from './components/icons';

const Header: React.FC = () => (
  <header className="w-full text-center p-6 bg-white/80 backdrop-blur-sm sticky top-0 z-20 shadow-sm">
    <div className="flex items-center justify-center gap-3">
      <CherryBlossomIcon className="w-10 h-10 text-pink-500" />
      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">
        Japan Travel Itinerary AI
      </h1>
    </div>
    <p className="text-gray-500 mt-1">Your personal AI guide to the Land of the Rising Sun</p>
  </header>
);

const ItineraryDisplay: React.FC<{ itinerary: string }> = ({ itinerary }) => {
  const formatContent = (text: string) => {
    return text
      .split('\n')
      .map((line, index) => {
        if (line.startsWith('### ')) {
          return <h3 key={index} className="text-2xl font-bold text-gray-800 mt-6 mb-3">{line.substring(4)}</h3>;
        }
        if (line.startsWith('* ')) {
          const boldedLine = line.substring(2).replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>');
          return <li key={index} className="ml-5 list-disc" dangerouslySetInnerHTML={{ __html: boldedLine }} />;
        }
        return <p key={index} className="my-2">{line}</p>;
      });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mt-6 w-full">
      <h2 className="text-3xl font-bold text-pink-600 mb-4">Your Custom Itinerary</h2>
      <div className="prose prose-lg max-w-none text-gray-600">
        {formatContent(itinerary)}
      </div>
    </div>
  );
};


const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4 p-8">
    <div className="w-16 h-16 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin"></div>
    <p className="text-gray-600 font-medium">Crafting your perfect Japan adventure...</p>
  </div>
);

const ErrorAlert: React.FC<{ message: string }> = ({ message }) => (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-md" role="alert">
        <p className="font-bold">Oops! Something went wrong.</p>
        <p>{message}</p>
    </div>
);

const App: React.FC = () => {
  const [params, setParams] = useState<ItineraryParams>({
    destination: 'Tokyo',
    duration: 7,
    interests: ['food', 'history'],
  });
  const [itinerary, setItinerary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleInterestChange = (interestId: string) => {
    setParams(prev => {
      const newInterests = prev.interests.includes(interestId)
        ? prev.interests.filter(i => i !== interestId)
        : [...prev.interests, interestId];
      return { ...prev, interests: newInterests };
    });
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (params.interests.length === 0) {
        setError("Please select at least one interest.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setItinerary(null);
    const result = await generateItinerary(params);
    if (result.startsWith('Error:')) {
      setError(result);
    } else {
      setItinerary(result);
    }
    setIsLoading(false);
  }, [params]);

  return (
    <div className="min-h-screen bg-pink-50/50 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-6 max-w-4xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800">Plan Your Dream Trip</h2>
            <p className="text-gray-500">Tell us your preferences and we'll create a magical itinerary.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
              <input
                type="text"
                id="destination"
                value={params.destination}
                onChange={(e) => setParams({ ...params, destination: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 transition"
                placeholder="e.g., Kyoto, Hokkaido"
                required
              />
            </div>
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">Trip Duration (days)</label>
              <input
                type="number"
                id="duration"
                value={params.duration}
                min="1"
                max="30"
                onChange={(e) => setParams({ ...params, duration: parseInt(e.target.value, 10) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-pink-500 focus:border-pink-500 transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {INTERESTS.map((interest) => (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => handleInterestChange(interest.id)}
                  className={`px-4 py-3 text-sm rounded-lg border-2 text-left transition-all duration-200 ${
                    params.interests.includes(interest.id)
                      ? 'bg-pink-500 border-pink-500 text-white font-semibold shadow-md'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-pink-300 hover:bg-pink-50'
                  }`}
                >
                  {interest.label}
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="mt-8">
            {isLoading && <LoadingSpinner />}
            {error && <ErrorAlert message={error} />}
            {itinerary && !isLoading && <ItineraryDisplay itinerary={itinerary} />}
        </div>
      </main>
      
      {/* Sticky CTA for Mobile */}
      <div className="sticky bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-sm border-t border-gray-200 md:hidden z-10">
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-pink-600 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-transform transform active:scale-95 disabled:bg-pink-300 disabled:cursor-not-allowed"
        >
          {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating...</span>
              </>
          ) : (
              <>
                <PaperAirplaneIcon className="w-5 h-5" />
                <span>Generate Itinerary</span>
              </>
          )}
        </button>
      </div>
      
      {/* CTA for Desktop */}
      <div className="hidden md:flex justify-center p-6">
         <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="flex items-center justify-center gap-3 bg-pink-600 text-white font-bold py-4 px-8 rounded-xl shadow-lg hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-transform transform hover:scale-105 active:scale-100 disabled:bg-pink-300 disabled:cursor-not-allowed text-lg"
        >
          {isLoading ? (
              <>
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating Your Adventure...</span>
              </>
          ) : (
              <>
                <PaperAirplaneIcon className="w-6 h-6" />
                <span>Generate My Itinerary</span>
              </>
          )}
        </button>
      </div>

    </div>
  );
};

export default App;
