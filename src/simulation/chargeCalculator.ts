import type { Character } from '@/models/types';
import { ServerRegion, WeaponType } from '@/models/types';
import type { CharacterConfig } from '@/simulation/chargeSpeedCalculator.ts';
import {
  calculateTotalChargeSpeedFromConfig,
  getFrameReduction,
} from '@/simulation/chargeSpeedCalculator.ts';
import type { ChargeCalculator, ChargeEvent } from '@/simulation/types';
import { Position, Side } from '@/simulation/types';

// Helper function to calculate projectile travel time based on position and side
function getProjectileTravelTime(character: Character, position: Position, side: Side): number {
  // Only apply to Rocket Launchers and Sniper Rifles
  if (character.weaponType !== WeaponType.RocketLauncher) {
    return 0;
  }

  if (character.id === '003') {
    // Cinderella has a special travel time
    return 10;
  }

  // Laplace has a special travel time
  if (character.id === '053T' || character.id === '053') {
    return 6;
  }

  // Calculate travel time based on position and side
  if (side === Side.Attacker) {
    // Attacker: P1, P2 = 16 frames, others = 14 frames
    return position === Position.P1 || position === Position.P2 ? 16 : 14;
  } else {
    // Defender: P1, P2 = 16 frames, P3, P4 = 14 frames, P5 = 12 frames
    if (position === Position.P1 || position === Position.P2) {
      return 16;
    } else if (position === Position.P3 || position === Position.P4) {
      return 14;
    } else {
      return 12; // P5
    }
  }
}

// Helper function to determine target positions based on weapon type, side, and shot number
function determineTargetPositions(
  character: Character,
  side: Side
): Array<{ position: Position; hitCount: number }> {
  const targetPositions: Array<{ position: Position; hitCount: number }> = [];
  const weaponType = character.weaponType;
  const hitsPerCharacter = character.hitsPerCharacter;

  if (side === Side.Attacker) {
    // Attacker side targeting logic
    if (weaponType === WeaponType.SniperRifle) {
      // SR always targets P5
      targetPositions.push({ position: Position.P5, hitCount: hitsPerCharacter });
    } else if (weaponType === WeaponType.RocketLauncher) {
      // RL always targets P1
      targetPositions.push({ position: Position.P1, hitCount: hitsPerCharacter });
      targetPositions.push({ position: Position.P2, hitCount: hitsPerCharacter });
    } else if (
      weaponType === WeaponType.SubmachineGun ||
      weaponType === WeaponType.MachineGun ||
      weaponType === WeaponType.Shotgun ||
      weaponType === WeaponType.AssaultRifle
    ) {
      targetPositions.push({ position: Position.P1, hitCount: hitsPerCharacter });
    }
  } else {
    // Defender side targeting logic
    if (weaponType === WeaponType.Shotgun) {
      // SG always targets P5
      targetPositions.push({ position: Position.P5, hitCount: hitsPerCharacter });
    } else if (weaponType === WeaponType.RocketLauncher) {
      // RL and SR always target P1
      targetPositions.push({ position: Position.P1, hitCount: hitsPerCharacter });
      targetPositions.push({ position: Position.P2, hitCount: hitsPerCharacter });
    } else if (weaponType === WeaponType.SniperRifle) {
      // SR always targets P1
      targetPositions.push({ position: Position.P1, hitCount: hitsPerCharacter });
    } else if (
      weaponType === WeaponType.SubmachineGun ||
      weaponType === WeaponType.MachineGun ||
      weaponType === WeaponType.AssaultRifle
    ) {
      targetPositions.push({ position: Position.P1, hitCount: hitsPerCharacter });
    }
  }

  return targetPositions;
}

function crosshairPosition(side: Side): Array<{ position: Position; hitCount: number }> {
  if (side === Side.Attacker) {
    return [
      { position: Position.P1, hitCount: 1 },
      { position: Position.P2, hitCount: 1 },
    ];
  } else {
    return [
      { position: Position.P4, hitCount: 1 },
      { position: Position.P5, hitCount: 1 },
    ];
  }
}

// Default calculator for most characters
export class DefaultChargeCalculator implements ChargeCalculator {
  calculateMGEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const quantumEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + quantumEfficiency / 100;
    const baseChargeRate = character.baseChargeRate * quantumMultiplier;
    const characterChargeEvents: Array<ChargeEvent> = [];

    // Machine gun specific charge events with fixed frame timings
    // MG doesn't use frame reduction, use fixed frames
    const frame96 = 96;
    const frame152 = 152;
    const frame180 = 180;
    const isModernia = character.id === '011';

    // Add charge events at specific frames with their multipliers
    // All events target P1 position
    if (frame96 <= maxFrames) {
      characterChargeEvents.push({
        frame: frame96,
        charge: baseChargeRate * 12 * (isModernia ? 2 : 1),
        targetPositions: [{ position: Position.P1, hitCount: 12 * (isModernia ? 2 : 1) }],
        sourcePosition: position,
        weaponType: character.weaponType,
        side: side,
      });
    }

    if (frame152 <= maxFrames) {
      characterChargeEvents.push({
        frame: frame152,
        charge: baseChargeRate * 22 * (isModernia ? 2 : 1),
        targetPositions: [{ position: Position.P1, hitCount: 22 * (isModernia ? 2 : 1) }],
        sourcePosition: position,
        weaponType: character.weaponType,
        side: side,
      });
    }

    if (frame180 <= maxFrames) {
      characterChargeEvents.push({
        frame: frame180,
        charge: baseChargeRate * 14 * (isModernia ? 2 : 1),
        targetPositions: [{ position: Position.P1, hitCount: 14 * (isModernia ? 2 : 1) }],
        sourcePosition: position,
        weaponType: character.weaponType,
        side: side,
      });

      // After frame 180, add an event every 2 frames with hitCount 1
      for (let frame = frame180 + 2; frame <= maxFrames; frame += 2) {
        characterChargeEvents.push({
          frame: frame,
          charge: baseChargeRate * 1,
          targetPositions: [{ position: Position.P1, hitCount: 1 * (isModernia ? 2 : 1) }],
          sourcePosition: position,
          weaponType: character.weaponType,
          side: side,
        });
      }
    }

    return characterChargeEvents;
  }

  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    if (character.weaponType === WeaponType.MachineGun) {
      return this.calculateMGEvents(character, config, maxFrames, position, side);
    }

    let attackInterval = character.attackInterval;
    let turnTime = 0;
    if (
      character.weaponType === WeaponType.RocketLauncher ||
      character.weaponType === WeaponType.SniperRifle
    ) {
      const totalChargeSpeed = calculateTotalChargeSpeedFromConfig(config);
      const frameReduction = getFrameReduction(totalChargeSpeed);
      attackInterval = Math.max(1, attackInterval - frameReduction);
      turnTime = 16;
    }
    const chargeMultiplier = character.chargeMultiplier || 1.0;
    const baseChargeRate = character.baseChargeRate || 1.0;

    // Calculate projectile travel time based on position and side
    const projectileTravelTime = getProjectileTravelTime(character, position, side);

    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const chargePerAttack = baseChargeRate * chargeMultiplier * quantumMultiplier;

    const characterChargeEvents: Array<ChargeEvent> = [];
    let currentFrame = 0;

    if (
      character.weaponType == WeaponType.RocketLauncher ||
      character.weaponType == WeaponType.SniperRifle
    ) {
      currentFrame = attackInterval;
      if (currentFrame + projectileTravelTime <= maxFrames) {
        const targetPositions = determineTargetPositions(character, side);

        characterChargeEvents.push({
          frame: currentFrame + projectileTravelTime,
          charge: chargePerAttack,
          sourcePosition: position,
          targetPositions: targetPositions,
          weaponType: character.weaponType,
          side: side,
        });
      }
      currentFrame += turnTime + attackInterval;
    }

    while (currentFrame <= maxFrames) {
      const targetPositions = determineTargetPositions(character, side);
      characterChargeEvents.push({
        frame: currentFrame + projectileTravelTime,
        charge: chargePerAttack,
        sourcePosition: position,
        targetPositions: targetPositions,
        weaponType: character.weaponType,
        side: side,
      });
      currentFrame += attackInterval + turnTime;
    }

    return characterChargeEvents;
  }
}

export class HelmTreasureChargeCalculator extends DefaultChargeCalculator {
  // Helm Treasure adds 14.31 charge to all charge events
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Get base charge events from default calculator
    const baseEvents = super.calculateChargeEvents(character, config, maxFrames, position, side);

    // Add 14.31 charge to each event
    return baseEvents.map(event => ({
      ...event,
      charge: event.charge + 14.31,
    }));
  }
}

// Special calculator for Cinderella (003)
export class CinderellaChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const baseChargeRate = 0.225 * quantumMultiplier;

    // TODO: Support this
    // const totalChargeSpeed = calculateTotalChargeSpeedFromConfig(config);
    // const frameReduction = getFrameReduction(totalChargeSpeed);
    const frameReduction = 0;
    const firstShotWarmup = Math.max(1, 60 - frameReduction);
    const projectileTravelTime = getProjectileTravelTime(character, position, side);

    const events: Array<ChargeEvent> = [];

    // Cycle pattern: first cycle [4,2,2,2,4,4], then repeat [2,2,2,2,4,4]
    const firstCycleMultipliers = [4, 2, 2, 2, 4, 4];
    const repeatCycleMultipliers = [2, 2, 2, 2, 4, 4];

    let shotCount = 1;
    let isFirstCycle = true;
    let currentFrame = firstShotWarmup;
    while (currentFrame <= maxFrames) {
      if (currentFrame <= maxFrames) {
        const cycleIndex = (shotCount - 1) % 6;
        const multipliers = isFirstCycle ? firstCycleMultipliers : repeatCycleMultipliers;
        const chargeMultiplier = multipliers[cycleIndex];

        events.push({
          frame: currentFrame + projectileTravelTime,
          charge: baseChargeRate * chargeMultiplier,
          sourcePosition: position,
          targetPositions: [{ position: Position.P1, hitCount: 2 }],
          weaponType: character.weaponType,
          side: side,
        });
      }

      shotCount++;
      currentFrame += 22; // 22 frames interval

      // Switch to repeat cycle after first 6 shots
      if (shotCount > 6 && isFirstCycle) {
        isFirstCycle = false;
        shotCount = 1; // Reset for repeat cycle
      }
    }

    return events;
  }
}

// Special calculator for Scarlet: Black Shadow (002)
export class ScarletBlackShadowChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    _character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const chargeEvents: Array<ChargeEvent> = [];

    const frameData = [
      { frame: 23, charge: 2.5 },
      { frame: 69, charge: 2.5 },
      { frame: 115, charge: 3.75 },
      { frame: 161, charge: 2.5 },
      { frame: 207, charge: 2.5 },
      { frame: 253, charge: 5 },
      { frame: 299, charge: 2.5 },
      { frame: 345, charge: 2.5 },
      { frame: 391, charge: 3.75 },
    ];

    for (const data of frameData) {
      if (data.frame <= maxFrames) {
        chargeEvents.push({
          frame: data.frame,
          charge: data.charge * quantumMultiplier,
          sourcePosition: position,
          targetPositions: [{ position: Position.P1, hitCount: 1 }],
          weaponType: WeaponType.RocketLauncher,
          side: side,
        });
      }
    }

    return chargeEvents;
  }
}

// Special calculator for 010T Drake+
export class DrakeTreasureChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const baseChargeRate = 0.45;
    const chargeMultiplier = 10;
    const attackInterval = 42;
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const events: Array<ChargeEvent> = [];
    const targetPositions = determineTargetPositions(character, side);

    // First shot at frame 0
    events.push({
      frame: 0,
      charge: baseChargeRate * chargeMultiplier * quantumMultiplier,
      sourcePosition: position,
      targetPositions: targetPositions,
      weaponType: character.weaponType,
      side: side,
    });

    let currentFrame = 0;
    let shotCount = 1;

    while (currentFrame <= maxFrames) {
      currentFrame += attackInterval;

      if (currentFrame <= maxFrames) {
        shotCount++;
        const charge = baseChargeRate * chargeMultiplier * quantumMultiplier;

        events.push({
          frame: currentFrame,
          charge: charge,
          sourcePosition: position,
          targetPositions: targetPositions,
          weaponType: character.weaponType,
          side: side,
        });

        // Add extra charge event 12 frames after every 5th shot
        if (shotCount % 5 === 0 && currentFrame + 12 <= maxFrames) {
          events.push({
            frame: currentFrame + 12,
            charge: baseChargeRate * quantumMultiplier,
            sourcePosition: position,
            targetPositions: [],
            weaponType: character.weaponType,
            side: side,
          });
        }
      }
    }

    return events;
  }
}

// Special calculator for Privaty: Unkind Maid (027)
export class PrivatyUnkindMaidChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position = Position.P1,
    side: Side = Side.Attacker
  ): Array<ChargeEvent> {
    const baseChargeRate = 0.2;
    const chargeMultiplier = 10;
    const attackInterval = 42;
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const events: Array<ChargeEvent> = [];

    let currentFrame = 0;
    let shotCount = 0;

    while (currentFrame <= maxFrames) {
      shotCount++;

      const targetPositions = determineTargetPositions(character, side);

      // Every third shot gets extra charge
      let charge = baseChargeRate * chargeMultiplier * quantumMultiplier;
      if (shotCount % 3 === 0) {
        charge += baseChargeRate * 2 * quantumMultiplier; // Additional 0.2 x 2 charge
        targetPositions.push(...crosshairPosition(side));
      }

      events.push({
        frame: currentFrame,
        charge: charge,
        sourcePosition: position,
        targetPositions: targetPositions,
        weaponType: character.weaponType,
        side: side,
      });

      currentFrame += attackInterval;
    }

    return events;
  }
}

// Special calculator for Anis: Sparkling Summer (008)
export class AnisSparklingSummerChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const baseChargeRate = 0.25;
    const chargeMultiplier = 10;
    const attackInterval = 42;
    const reloadInterval = 84; // Reload time with cube
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const events: Array<ChargeEvent> = [];

    let currentFrame = 0;

    // Continue until we exceed maxFrames
    while (currentFrame <= maxFrames) {
      // First shot in magazine
      const targetPositions = determineTargetPositions(character, side);

      events.push({
        frame: currentFrame,
        charge: baseChargeRate * chargeMultiplier * quantumMultiplier,
        sourcePosition: position,
        targetPositions: targetPositions,
        weaponType: character.weaponType,
        side: side,
      });
      // Shots 2-5 in magazine
      for (let i = 1; i <= 4; i++) {
        currentFrame += attackInterval;

        if (currentFrame <= maxFrames) {
          let charge = baseChargeRate * chargeMultiplier * quantumMultiplier;

          // 5th shot (i=4) gets extra charge
          if (i === 4) {
            charge += baseChargeRate * 2 * quantumMultiplier; // Additional 0.25 x 2 charge
          }

          const shotTargetPositions = determineTargetPositions(character, side);

          events.push({
            frame: currentFrame,
            charge: charge,
            sourcePosition: position,
            targetPositions: shotTargetPositions,
            weaponType: character.weaponType,
            side: side,
          });
        }
      }

      // Add reload time after 5th shot
      currentFrame += reloadInterval;
    }

    return events;
  }
}

// Special calculator for Harran (061)
export class HarranChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const turnTime = 16; // Turn time for sniper rifle
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const baseChargeRate = 2.9 * quantumMultiplier;
    // const region = useServerRegionStore(state => state.region)

    // Apply frame reduction to attack interval
    const totalChargeSpeed = calculateTotalChargeSpeedFromConfig(config);
    const frameReduction = getFrameReduction(totalChargeSpeed);
    const attackInterval = Math.max(1, character.attackInterval - frameReduction);

    const events: Array<ChargeEvent> = [];
    let currentFrame = attackInterval;
    const hintCount = character.serverRegion === ServerRegion.China ? 2 : 1;
    const targetPos = side === Side.Attacker ? Position.P5 : Position.P1;
    if (currentFrame <= maxFrames) {
      events.push({
        frame: currentFrame,
        charge: baseChargeRate * (character.serverRegion === ServerRegion.China ? 2 : 1),
        sourcePosition: position,
        targetPositions: [{ position: targetPos, hitCount: hintCount }],
        weaponType: character.weaponType,
        side: side,
      });
    }
    currentFrame += turnTime + attackInterval;
    while (currentFrame <= maxFrames) {
      events.push({
        frame: currentFrame,
        charge: baseChargeRate * (character.serverRegion === ServerRegion.China ? 3 : 2),
        sourcePosition: position,
        targetPositions: [{ position: targetPos, hitCount: hintCount }],
        weaponType: character.weaponType,
        side: side,
      });
      currentFrame += turnTime + attackInterval;
    }

    return events;
  }
}

// Special calculator for Snow White: Innocent Days (076)
export class SnowWhiteInnocentDaysChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Get base charge events from default calculator
    const baseEvents = super.calculateChargeEvents(character, config, maxFrames, position, side);

    // Snow White: Innocent Days gets additional 0.05 charge every 30 shots
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const bonusCharge = 0.05 * quantumMultiplier;

    // Add bonus charge every 30 shots
    return baseEvents.map((event, index) => {
      const shotNumber = index + 1;
      if (shotNumber % 30 === 0) {
        return {
          ...event,
          charge: event.charge + bonusCharge,
        };
      }
      return event;
    });
  }
}

// Special calculator for A2 (051)
export class A2ChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const baseChargeRate = 1.3;
    const chargeMultiplier = 9;

    // Get quantum cube efficiency if applicable
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const finalCharge = baseChargeRate * chargeMultiplier * quantumMultiplier;

    // A2 targets P1, P2, P3 with 2 hits each
    const targetPositions = [
      { position: Position.P1, hitCount: 2 },
      { position: Position.P2, hitCount: 2 },
      { position: Position.P3, hitCount: 2 },
    ];

    const events: Array<ChargeEvent> = [];

    // First charge event at frame 152
    if (152 <= maxFrames) {
      events.push({
        frame: 152,
        charge: finalCharge,
        sourcePosition: position,
        targetPositions: targetPositions,
        weaponType: character.weaponType,
        side: side,
      });
    }

    // Second charge event at frame 228
    if (228 <= maxFrames) {
      events.push({
        frame: 228,
        charge: finalCharge,
        sourcePosition: position,
        targetPositions: targetPositions,
        weaponType: character.weaponType,
        side: side,
      });
    }

    return events;
  }
}

// Special calculator for Maiden: Ice Rose (032)
export class MaidenIceRoseChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Get base charge events using the default logic
    const baseEvents = super.calculateChargeEvents(character, config, maxFrames, position, side);

    // Override target positions for Maiden: Ice Rose - P1 2hit, P2 1hit
    const maidenTargetPositions = [
      { position: Position.P1, hitCount: 2 },
      { position: Position.P2, hitCount: 1 },
    ];

    // Replace target positions in all events
    return baseEvents.map(event => ({
      ...event,
      targetPositions: maidenTargetPositions,
    }));
  }
}

// Special calculator for Rosanna (012)
export class RosannaChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Get base charge events from default calculator
    const baseEvents = super.calculateChargeEvents(character, config, maxFrames, position, side);

    if (baseEvents.length === 0) {
      return baseEvents;
    }

    // Get quantum cube efficiency if applicable
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const bonusCharge = 0.1 * quantumMultiplier;

    // Add 0.1 charge to the first charge event
    return baseEvents.map((event, index) => {
      if (index === 0) {
        return {
          ...event,
          charge: event.charge + bonusCharge,
        };
      }
      return event;
    });
  }
}

// Special calculator for Little Mermaid (152)
export class LittleMermaidChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Get base charge events from default calculator
    const baseEvents = super.calculateChargeEvents(character, config, maxFrames, position, side);

    if (baseEvents.length === 0) {
      return baseEvents;
    }

    // Get quantum cube efficiency if applicable
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const bonusCharge = 0.5 * quantumMultiplier;

    // Add 0.5 charge to the first charge event
    return baseEvents.map((event, index) => {
      if (index === 0) {
        return {
          ...event,
          charge: event.charge + bonusCharge,
        };
      }
      return event;
    });
  }
}

// Special calculator for Emilia (041)
export class EmiliaChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const baseAttackInterval = character.attackInterval;
    const turnTime = 16;
    const chargeMultiplier = character.chargeMultiplier || 1.0;
    const baseChargeRate = character.baseChargeRate || 1.0;
    const projectileTravelTime = getProjectileTravelTime(character, position, side);
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const chargePerAttack = baseChargeRate * chargeMultiplier * quantumMultiplier;
    const characterChargeEvents: Array<ChargeEvent> = [];
    const initialFrameReduction = getFrameReduction(calculateTotalChargeSpeedFromConfig(config));
    let currentFrame = baseAttackInterval - initialFrameReduction;
    if (currentFrame + projectileTravelTime <= maxFrames) {
      characterChargeEvents.push({
        frame: currentFrame + projectileTravelTime,
        charge: chargePerAttack,
        sourcePosition: position,
        targetPositions: [
          { position: Position.P1, hitCount: character.hitsPerCharacter },
          { position: Position.P2, hitCount: character.hitsPerCharacter },
          { position: Position.P3, hitCount: character.hitsPerCharacter },
        ],
        weaponType: character.weaponType,
        side: side,
      });
    }
    const subsequentFrameReduction = getFrameReduction(
      calculateTotalChargeSpeedFromConfig(config, [13.01])
    );
    currentFrame += turnTime + baseAttackInterval - subsequentFrameReduction;
    while (currentFrame + projectileTravelTime <= maxFrames) {
      characterChargeEvents.push({
        frame: currentFrame + projectileTravelTime,
        charge: chargePerAttack,
        sourcePosition: position,
        targetPositions: [
          { position: Position.P1, hitCount: character.hitsPerCharacter },
          { position: Position.P2, hitCount: character.hitsPerCharacter },
          { position: Position.P3, hitCount: character.hitsPerCharacter },
        ],
        weaponType: character.weaponType,
        side: side,
      });
      currentFrame += turnTime + baseAttackInterval - subsequentFrameReduction;
    }

    return characterChargeEvents;
  }
}

// Special calculator for Red Hood (005)
export class RedHoodChargeCalculator extends DefaultChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    const baseAttackInterval = character.attackInterval;
    const turnTime = 16;
    const chargeMultiplier = character.chargeMultiplier || 1.0;
    const baseChargeRate = character.baseChargeRate || 1.0;
    const projectileTravelTime = getProjectileTravelTime(character, position, side);
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const chargePerAttack = baseChargeRate * chargeMultiplier * quantumMultiplier;

    const characterChargeEvents: Array<ChargeEvent> = [];

    // Track buff stacks: each element is the frame when that buff expires
    const buffStacks: number[] = [];
    const buffDuration = 180; // 3 seconds = 180 frames
    const buffChargeSpeed = 3.81; // Charge speed increase per stack
    const maxStacks = 10;

    // Helper function to get current active buff count
    const getActiveBuffCount = (frame: number): number => {
      return buffStacks.filter(expireFrame => expireFrame > frame).length;
    };

    // Helper function to add a new buff stack
    const addBuffStack = (frame: number) => {
      buffStacks.push(frame + buffDuration);
      // Remove expired buffs and maintain max stacks
      for (let i = buffStacks.length - 1; i >= 0; i--) {
        if (buffStacks[i] <= frame) {
          buffStacks.splice(i, 1);
        }
      }
      // Keep only the most recent stacks if we exceed max
      if (buffStacks.length > maxStacks) {
        buffStacks.splice(0, buffStacks.length - maxStacks);
      }
    };

    // First shot
    const initialFrameReduction = getFrameReduction(calculateTotalChargeSpeedFromConfig(config));
    let currentFrame = baseAttackInterval - initialFrameReduction;

    if (currentFrame + projectileTravelTime <= maxFrames) {
      const targetPositions = side === Side.Attacker ? Position.P5 : Position.P1;
      characterChargeEvents.push({
        frame: currentFrame + projectileTravelTime,
        charge: chargePerAttack,
        sourcePosition: position,
        targetPositions: [{ position: targetPositions, hitCount: character.hitsPerCharacter }],
        weaponType: character.weaponType,
        side: side,
      });

      // Add buff stack after first attack
      addBuffStack(currentFrame + projectileTravelTime);
    }

    // Subsequent shots with stacking buffs
    while (true) {
      const activeBuffs = getActiveBuffCount(currentFrame);
      const totalChargeSpeed = calculateTotalChargeSpeedFromConfig(
        config,
        Array(activeBuffs).fill(buffChargeSpeed)
      );
      const frameReduction = getFrameReduction(totalChargeSpeed);
      currentFrame += turnTime + baseAttackInterval - frameReduction;
      if (currentFrame + projectileTravelTime > maxFrames) break;
      const targetPositions = side === Side.Attacker ? Position.P5 : Position.P1;
      characterChargeEvents.push({
        frame: currentFrame + projectileTravelTime,
        charge: chargePerAttack,
        sourcePosition: position,
        targetPositions: [{ position: targetPositions, hitCount: character.hitsPerCharacter }],
        weaponType: character.weaponType,
        side: side,
      });
      // Add buff stack after each attack
      addBuffStack(currentFrame + projectileTravelTime);
    }

    return characterChargeEvents;
  }
}

// Special calculator for Raven (159) in PVP
export class RavenChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // PVP specific values for Raven
    const chargeTime = 78; // Charge time in frames
    const recoveryTime = 48; // Recovery time in frames
    const projectileTime = 2; // Projectile travel time in frames
    const chargeMultiplier = 5;
    const firstDotDelay = 72; // First DoT delay after hit in frames
    const subsequentDotDelay = 60; // Subsequent DoT delay in frames

    // Base charge value from data files
    const baseChargeRate = 1.4;

    // Get quantum cube efficiency if applicable
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    const events: Array<ChargeEvent> = [];
    let currentFrame = chargeTime;
    let dotFrame = currentFrame + projectileTime + firstDotDelay;
    if (currentFrame + projectileTime < maxFrames) {
      events.push({
        frame: currentFrame + projectileTime,
        charge: baseChargeRate * chargeMultiplier * quantumMultiplier,
        sourcePosition: position,
        targetPositions: determineTargetPositions(character, side),
        weaponType: character.weaponType,
        side: side,
      });
      if (dotFrame < maxFrames) {
        events.push({
          frame: dotFrame,
          charge: baseChargeRate * quantumMultiplier,
          sourcePosition: position,
          targetPositions: [{ position: Position.P1, hitCount: 1 }],
          weaponType: character.weaponType,
          side: side,
        });
      }
    }
    currentFrame += chargeTime + recoveryTime;
    while (currentFrame <= maxFrames) {
      const targetPositions = determineTargetPositions(character, side);
      const hitFrame = currentFrame + projectileTime;
      if (hitFrame <= maxFrames) {
        events.push({
          frame: hitFrame,
          charge: baseChargeRate * chargeMultiplier * quantumMultiplier,
          sourcePosition: position,
          targetPositions: targetPositions,
          weaponType: character.weaponType,
          side: side,
        });
      }
      dotFrame += subsequentDotDelay;
      if (dotFrame <= maxFrames) {
        events.push({
          frame: dotFrame,
          charge: baseChargeRate * quantumMultiplier,
          sourcePosition: position,
          targetPositions: [{ position: Position.P1, hitCount: 1 }],
          weaponType: character.weaponType,
          side: side,
        });
      }
      currentFrame += chargeTime + recoveryTime;
    }

    return events;
  }
}

// Special calculator for Vesti: Tactical Upgrade (162)
export class VestiTacticalUpgradeChargeCalculator implements ChargeCalculator {
  calculateChargeEvents(
    character: Character,
    config: CharacterConfig,
    maxFrames: number,
    position: Position,
    side: Side
  ): Array<ChargeEvent> {
    // Quantum cube multiplier
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;

    // Base values from spec
    const totalChargePerShot = 0.65 * 12 * quantumMultiplier;
    const hitsPerTarget = 2; // Each target counts as 2 hits
    const targets: Array<{ position: Position; hitCount: number }> = [
      { position: Position.P1, hitCount: hitsPerTarget },
      { position: Position.P2, hitCount: hitsPerTarget },
      { position: Position.P3, hitCount: hitsPerTarget },
    ];

    // Charge timing
    const baseChargeTime = 122; // frames
    const shotInterval = 22; // frames between 4 shots

    // For Vesti, frame reduction is doubled
    const totalChargeSpeed = calculateTotalChargeSpeedFromConfig(config);
    const frameReduction = getFrameReduction(totalChargeSpeed) * 2;
    const chargeTime = Math.max(1, baseChargeTime - frameReduction);

    // Projectile travel time depends on source position only
    const projectileTime = position === Position.P1 || position === Position.P2 ? 14 : 12;

    const events: Array<ChargeEvent> = [];

    let cycleStart = 0; // start at 0, first shot occurs after charge completes
    while (true) {
      const firstShotFrame = cycleStart + chargeTime;
      if (firstShotFrame > maxFrames) break;

      // Four shots at fixed intervals after charge completes
      for (let i = 0; i < 4; i++) {
        const shotFireFrame = firstShotFrame + i * shotInterval;
        const hitFrame = shotFireFrame + projectileTime;
        if (hitFrame > maxFrames) {
          break;
        }

        events.push({
          frame: hitFrame,
          // Each shot generates total charge = 0.65 × 9 × quantum
          charge: totalChargePerShot,
          sourcePosition: position,
          targetPositions: targets,
          weaponType: character.weaponType,
          side: side,
        });
      }

      cycleStart = firstShotFrame + 3 * shotInterval; // time of 4th shot fire
      if (cycleStart > maxFrames) break;
    }

    return events;
  }
}
