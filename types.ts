
export enum TreeState {
  FORMED = 0,
  CHAOS = 1
}

export interface HandData {
  isOpen: boolean;
  x: number;
  y: number;
  detected: boolean;
}

export const COLORS = {
  emerald: '#043927',
  gold: '#D4AF37',
  luxuryGold: '#FFD700',
  deepRed: '#8B0000',
  white: '#FFFFFF'
};

export const CONFIG = {
  needleCount: 15000,
  ornamentCount: 120,
  giftCount: 30,
  photoCount: 12,
  chaosRadius: 15,
  treeHeight: 12,
  treeRadius: 5
};
