import { Track } from './types';

export const TRACKS: Track[] = [
  {
    id: '1',
    title: 'Pulse of the Machine',
    artist: 'SynthWave AI',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=300&h=300&auto=format&fit=crop',
    color: '#00ccff', // Cyan
  },
  {
    id: '2',
    title: 'Neon Horizon',
    artist: 'CyberBeat AI',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?q=80&w=300&h=300&auto=format&fit=crop',
    color: '#ff00ff', // Magenta
  },
  {
    id: '3',
    title: 'Data Drift',
    artist: 'GlitchCore AI',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=300&h=300&auto=format&fit=crop',
    color: '#39ff14', // Lime
  },
];

export const GRID_SIZE = 20;
export const INITIAL_SPEED = 150;
export const SPEED_INCREMENT = 2;
