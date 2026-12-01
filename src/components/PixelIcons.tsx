import React from 'react';

interface PixelIconProps {
  className?: string;
}

// 1. Visual Communication Designer (Pixel Art Palette with Paintwells & Stylus)
export const PixelVisualDesignIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Palette Top Curve */}
    <rect x="4" y="2" width="7" height="1" />
    <rect x="2" y="3" width="10" height="1" />
    {/* Upper body with paint dab openings */}
    <rect x="1" y="4" width="3" height="3" />
    <rect x="6" y="4" width="3" height="3" />
    <rect x="11" y="4" width="2" height="3" />
    {/* Connecting bridges between dabs */}
    <rect x="4" y="5" width="2" height="2" />
    <rect x="9" y="5" width="2" height="2" />
    {/* Mid body */}
    <rect x="1" y="7" width="11" height="2" />
    {/* Lower body with thumb hole cutout at x=9..10 */}
    <rect x="1" y="9" width="7" height="2" />
    <rect x="12" y="9" width="2" height="2" />
    <rect x="2" y="11" width="7" height="1" />
    <rect x="11" y="11" width="2" height="1" />
    {/* Bottom edge */}
    <rect x="3" y="12" width="7" height="1" />
    <rect x="5" y="13" width="4" height="1" />
    {/* Paintbrush on top right */}
    <rect x="13" y="1" width="2" height="2" />
    <rect x="12" y="3" width="2" height="2" />
    <rect x="11" y="5" width="1" height="2" />
  </svg>
);

// 2. Digital Marketing (Pixel Megaphone / Bullhorn with Broadcast Audio Waves)
export const PixelDigitalMarketingIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Mouthpiece */}
    <rect x="1" y="6" width="2" height="3" />
    <rect x="3" y="6" width="1" height="3" />
    {/* Expanding Cone Body */}
    <rect x="4" y="5" width="2" height="5" />
    <rect x="6" y="4" width="2" height="7" />
    <rect x="8" y="3" width="2" height="9" />
    <rect x="10" y="2" width="2" height="11" />
    {/* Front Bell Rim */}
    <rect x="11" y="1" width="1" height="13" />
    {/* Grip Handle */}
    <rect x="5" y="10" width="2" height="4" />
    <rect x="4" y="13" width="2" height="2" />
    {/* Sound waves / broadcast rays */}
    <rect x="13" y="4" width="2" height="1" />
    <rect x="15" y="5" width="1" height="2" />
    <rect x="13" y="7" width="2" height="1" />
    <rect x="15" y="8" width="1" height="2" />
    <rect x="13" y="10" width="2" height="1" />
  </svg>
);

// 3. Artificial Intelligence (Pixel Robot Head & Neuro Beacon Antenna)
export const PixelAIIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Antenna beacon bulb & stalk */}
    <rect x="7" y="0" width="2" height="2" />
    <rect x="7" y="2" width="2" height="2" />
    {/* Head crown */}
    <rect x="4" y="4" width="8" height="1" />
    <rect x="3" y="5" width="10" height="2" />
    {/* Ears / Side Bolt Transceivers */}
    <rect x="1" y="7" width="2" height="4" />
    <rect x="13" y="7" width="2" height="4" />
    {/* Face upper part (transparent negative eye cutouts at x=4..5 & x=10..11) */}
    <rect x="3" y="7" width="1" height="2" />
    <rect x="6" y="7" width="4" height="2" />
    <rect x="12" y="7" width="1" height="2" />
    {/* Cheeks / below eyes */}
    <rect x="3" y="9" width="10" height="2" />
    {/* Mouth area: digital audio wave slits */}
    <rect x="3" y="11" width="2" height="2" />
    <rect x="6" y="11" width="1" height="2" />
    <rect x="9" y="11" width="1" height="2" />
    <rect x="11" y="11" width="2" height="2" />
    {/* Chin */}
    <rect x="4" y="13" width="8" height="1" />
    {/* Neck */}
    <rect x="6" y="14" width="4" height="1" />
  </svg>
);

// 4. Software Developer (Pixel Code Tag & Terminal Brackets </>)
export const PixelSoftwareDeveloperIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Left Bracket < */}
    <rect x="4" y="3" width="2" height="2" />
    <rect x="2" y="5" width="2" height="2" />
    <rect x="1" y="7" width="2" height="2" />
    <rect x="2" y="9" width="2" height="2" />
    <rect x="4" y="11" width="2" height="2" />

    {/* Center Slash / */}
    <rect x="10" y="2" width="2" height="3" />
    <rect x="8" y="5" width="2" height="3" />
    <rect x="7" y="8" width="2" height="3" />
    <rect x="5" y="11" width="2" height="3" />

    {/* Right Bracket > */}
    <rect x="11" y="3" width="2" height="2" />
    <rect x="13" y="5" width="2" height="2" />
    <rect x="14" y="7" width="2" height="2" />
    <rect x="13" y="9" width="2" height="2" />
    <rect x="11" y="11" width="2" height="2" />
  </svg>
);

// 5. Cloud Engineer (Pixel Cloud Infrastructure with Network Uplink)
export const PixelCloudIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Cloud Top Puff */}
    <rect x="6" y="2" width="4" height="2" />
    <rect x="5" y="4" width="7" height="2" />
    {/* Cloud Flanks & Body */}
    <rect x="2" y="6" width="12" height="2" />
    <rect x="1" y="8" width="14" height="3" />
    <rect x="2" y="11" width="12" height="1" />
    {/* Infrastructure Uplink Arrow */}
    <rect x="7" y="12" width="2" height="4" />
    <rect x="5" y="13" width="2" height="1" />
    <rect x="9" y="13" width="2" height="1" />
  </svg>
);

// 6. Cyber Security (Pixel Security Shield & Defense Keyhole)
export const PixelCyberSecurityIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Shield Top Header */}
    <rect x="2" y="1" width="12" height="2" />
    {/* Upper Shield Body */}
    <rect x="1" y="3" width="14" height="2" />
    {/* Keyhole Head Opening (transparent space at x=6..9) */}
    <rect x="1" y="5" width="5" height="2" />
    <rect x="10" y="5" width="5" height="2" />
    {/* Keyhole Slot (transparent space at x=7..8) */}
    <rect x="1" y="7" width="5" height="2" />
    <rect x="10" y="7" width="5" height="2" />
    {/* Shield Tapering Armor */}
    <rect x="2" y="9" width="12" height="2" />
    <rect x="3" y="11" width="10" height="2" />
    <rect x="5" y="13" width="6" height="1" />
    <rect x="7" y="14" width="2" height="1" />
  </svg>
);

// 7. System Administrator (Pixel Server Rack Stack & Blade Terminals)
export const PixelSystemAdminIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Outer Rack Frame */}
    <rect x="2" y="1" width="12" height="1" />
    <rect x="2" y="2" width="2" height="12" />
    <rect x="12" y="2" width="2" height="12" />
    <rect x="2" y="14" width="12" height="1" />
    {/* Server Unit 1 (y=2..5) */}
    <rect x="4" y="2" width="8" height="1" />
    <rect x="4" y="3" width="5" height="1" />
    <rect x="10" y="3" width="1" height="1" />
    <rect x="4" y="5" width="8" height="1" />
    {/* Server Unit 2 (y=6..9) */}
    <rect x="4" y="7" width="5" height="1" />
    <rect x="10" y="7" width="1" height="1" />
    <rect x="4" y="9" width="8" height="1" />
    {/* Server Unit 3 (y=10..13) */}
    <rect x="4" y="11" width="5" height="1" />
    <rect x="10" y="11" width="1" height="1" />
    <rect x="4" y="13" width="8" height="1" />
    {/* Bottom Rubber Feet */}
    <rect x="3" y="15" width="3" height="1" />
    <rect x="10" y="15" width="3" height="1" />
  </svg>
);

// 8. Internet of Things (Pixel Microcontroller Chip & Telemetry Pins)
export const PixelIoTIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Central Silicon Chip Border */}
    <rect x="4" y="4" width="8" height="1" />
    <rect x="4" y="11" width="8" height="1" />
    <rect x="4" y="5" width="1" height="6" />
    <rect x="11" y="5" width="1" height="6" />
    {/* Center Core Processing Die */}
    <rect x="7" y="7" width="2" height="2" />
    {/* Pins Top */}
    <rect x="5" y="1" width="1" height="3" />
    <rect x="7" y="1" width="2" height="3" />
    <rect x="10" y="1" width="1" height="3" />
    {/* Pins Bottom */}
    <rect x="5" y="12" width="1" height="3" />
    <rect x="7" y="12" width="2" height="3" />
    <rect x="10" y="12" width="1" height="3" />
    {/* Pins Left */}
    <rect x="1" y="5" width="3" height="1" />
    <rect x="1" y="7" width="3" height="2" />
    <rect x="1" y="10" width="3" height="1" />
    {/* Pins Right */}
    <rect x="12" y="5" width="3" height="1" />
    <rect x="12" y="7" width="3" height="2" />
    <rect x="12" y="10" width="3" height="1" />
  </svg>
);

// 9. Network Infrastructure (Pixel Radio Tower & Transmission Waves)
export const PixelNetworkInfrastructureIcon: React.FC<PixelIconProps> = ({ className = "w-6 h-6" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Top Beacon & Spire */}
    <rect x="7" y="1" width="2" height="3" />
    {/* Wireless Wave Left */}
    <rect x="4" y="2" width="1" height="2" />
    <rect x="2" y="1" width="1" height="4" />
    {/* Wireless Wave Right */}
    <rect x="11" y="2" width="1" height="2" />
    <rect x="13" y="1" width="1" height="4" />
    {/* Upper Crossarm */}
    <rect x="5" y="4" width="6" height="1" />
    {/* Spire shaft */}
    <rect x="7" y="5" width="2" height="2" />
    {/* Middle Crossarm */}
    <rect x="4" y="7" width="8" height="1" />
    {/* Diagonal legs & X-bracing */}
    <rect x="6" y="8" width="1" height="2" />
    <rect x="9" y="8" width="1" height="2" />
    <rect x="7" y="9" width="2" height="1" />
    {/* Lower Crossarm */}
    <rect x="3" y="10" width="10" height="1" />
    {/* Wide tower base legs */}
    <rect x="5" y="11" width="1" height="2" />
    <rect x="10" y="11" width="1" height="2" />
    <rect x="4" y="13" width="2" height="2" />
    <rect x="10" y="13" width="2" height="2" />
    <rect x="6" y="14" width="4" height="1" />
  </svg>
);

// 10. Pixel Heart / Love Icon (16x16 Crisp Pixel Art Heart)
export const PixelHeartIcon: React.FC<PixelIconProps> = ({ className = "w-4 h-4" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    {/* Pixel Heart shape */}
    <rect x="2" y="3" width="4" height="2" />
    <rect x="10" y="3" width="4" height="2" />
    <rect x="1" y="5" width="6" height="2" />
    <rect x="9" y="5" width="6" height="2" />
    <rect x="1" y="7" width="14" height="2" />
    <rect x="2" y="9" width="12" height="2" />
    <rect x="4" y="11" width="8" height="2" />
    <rect x="6" y="13" width="4" height="2" />
  </svg>
);

// 11. Pixel Folder / All Projects Icon (16x16 Crisp Pixel Art Folder)
export const PixelFolderIcon: React.FC<PixelIconProps> = ({ className = "w-4 h-4" }) => (
  <svg 
    viewBox="0 0 16 16" 
    fill="currentColor" 
    className={className} 
    style={{ shapeRendering: 'crispEdges' }}
  >
    <rect x="2" y="3" width="5" height="2" />
    <rect x="1" y="5" width="14" height="8" />
    <rect x="3" y="7" width="10" height="4" fill="#ffffff" />
    <rect x="5" y="8" width="6" height="2" />
  </svg>
);


