import React from 'react';
import Svg, { G, Defs, Rect, Path, Line, Mask, Stop, Circle, Pattern, LinearGradient } from 'react-native-svg';

interface PanoramaLogoProps {
  size?: number;
}

const PanoramaLogo = ({ size = 64 }: PanoramaLogoProps) => (
  <Svg width={size} height={size} viewBox="177 177 670 670">
    <Defs>
      <LinearGradient id="pano-g" gradientUnits="userSpaceOnUse" x1="218" y1="218" x2="806" y2="806">
        <Stop offset="0" stopColor="#34e8a4" />
        <Stop offset="0.5" stopColor="#22d3c5" />
        <Stop offset="1" stopColor="#38b6f5" />
      </LinearGradient>
      <Pattern id="pano-dots" width="26" height="26" patternUnits="userSpaceOnUse">
        <Circle cx="13" cy="13" r="2.2" fill="#3a4150" />
      </Pattern>
      <Mask id="pano-ring">
        <Rect x="218" y="218" width="588" height="588" rx="110" fill="#fff" />
        <Rect x="300" y="300" width="424" height="424" rx="84" fill="#000" />
      </Mask>
    </Defs>
    <Rect x="218" y="218" width="588" height="588" rx="110" fill="#0d1117" />
    <Rect x="218" y="218" width="588" height="588" rx="110" fill="url(#pano-dots)" mask="url(#pano-ring)" />
    <Rect x="218" y="218" width="588" height="588" rx="110" fill="none" stroke="url(#pano-g)" strokeWidth={22} />
    <Rect x="300" y="300" width="424" height="424" rx="84" fill="none" stroke="url(#pano-g)" strokeWidth={18} />
    <G stroke="url(#pano-g)" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path d="M386 394 L460 458 L386 522" />
      <Line x1="488" y1="522" x2="562" y2="522" />
    </G>
    <G stroke="url(#pano-g)" strokeWidth={16} strokeLinecap="round" fill="none">
      <Line x1="396" y1="592" x2="614" y2="592" />
      <Line x1="396" y1="638" x2="518" y2="638" />
    </G>
  </Svg>
);

export default PanoramaLogo;
