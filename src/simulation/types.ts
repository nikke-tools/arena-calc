import type { Character } from '@/models/types';
import { WeaponType } from '@/models/types';
import type { CharacterConfig } from '@/simulation/chargeSpeedCalculator.ts';

// Strategy pattern for charge calculation
export interface ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent>;
}

export type ChargeEvent = {
  frame: number;
  charge: number;
  // Shot information
  sourcePosition: Position;
  targetPositions: Array<{
    position: Position;
    hitCount: number;
  }>;
  weaponType: WeaponType;
  side: Side;
};

export enum Position {
  P1,
  P2,
  P3,
  P4,
  P5,
}

export enum Side {
  Attacker,
  Defender,
}

export interface SkillEvent {
  frame: number;
  skillIndex: number;
  characterId: string;
  characterName: string;
}
