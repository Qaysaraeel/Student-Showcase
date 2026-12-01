import React from 'react';

interface DTPTickerMarqueeProps {
  onTrackClick?: (trackName: string) => void;
}

export const DTP_MARQUEE_TRACKS = [
  'Network Infrastructure',
  'Visual Communication Designer',
  'Digital Marketing',
  'Artificial Intelligence',
  'Software Developer',
  'Cloud Engineer',
  'Cyber Security',
  'System Administrator',
  'Internet of Things'
];

export const DTPTickerMarquee: React.FC<DTPTickerMarqueeProps> = ({ onTrackClick }) => {
  // Render two duplicated sets for completely seamless infinite loop
  const duplicatedTracks = [...DTP_MARQUEE_TRACKS, ...DTP_MARQUEE_TRACKS];

  return (
    <section 
      aria-label="Digital Talent Program Tracks Marquee"
      className="relative w-full bg-[#E52535] border-y border-[#cf1d2d] overflow-hidden select-none py-2.5 sm:py-3"
    >
      {/* Ticker Track with Smooth Infinite Looping Animation */}
      <div className="animate-ticker flex items-center whitespace-nowrap">
        {duplicatedTracks.map((track, index) => (
          <div 
            key={`${track}-${index}`}
            className="inline-flex items-center group shrink-0"
          >
            <span 
              onClick={() => onTrackClick && onTrackClick(track)}
              className={`text-white text-xs sm:text-[13px] font-semibold tracking-normal transition-colors ${
                onTrackClick ? 'cursor-pointer hover:text-black' : 'cursor-default'
              }`}
            >
              {track}
            </span>
            {/* Black Square Pixel Dot Separator */}
            <span 
              className="w-1.5 h-1.5 bg-black inline-block shrink-0 mx-5 sm:mx-6 rounded-none" 
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
    </section>
  );
};
