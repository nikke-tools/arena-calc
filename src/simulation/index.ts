import {
  BurstPhase,
  WeaponType,
  type BattleState,
  type Character,
  type Team,
} from '@/models/types';
import type { CharacterConfig } from '@/simulation/chargeSpeedCalculator.ts';
import { ChargeCalculatorFactory } from '@/simulation/factory';
import { type TeamType } from '@/stores/characterConfigStore.ts';
import { getLocalizedCharacterName } from '@/utils/i18n.ts';
import type { ChargeEvent, SkillEvent } from './types';
import { Position, Side } from './types';

// Re-export types and classes
export {
  CinderellaChargeCalculator,
  DefaultChargeCalculator,
  ScarletBlackShadowChargeCalculator,
} from './chargeCalculator.ts';
export { ChargeCalculatorFactory } from './factory';
export { Position, Side } from './types';
export type { ChargeCalculator, ChargeEvent } from './types';

// Helper function to calculate character charge events
export function calculateCharacterChargeEvents(
  character: Character,
  config: CharacterConfig,
  maxFrames: number,
  position: Position = Position.P1,
  side: Side = Side.Attacker
): Array<ChargeEvent> {
  const calculator = ChargeCalculatorFactory.getCalculator(character.id);
  return calculator.calculateChargeEvents(character, config, maxFrames, position, side);
}

// Helper function to calculate base character charge events for a team (without link charge)
export function calculateTeamBaseChargeEvents(
  team: Team,
  maxFrames: number,
  getCharacterConfig: (teamType: TeamType, characterId: string) => CharacterConfig
): ChargeEvent[] {
  const characterChargeEvents: ChargeEvent[] = [];

  team.characters.forEach((character, index) => {
    if (character === null) {
      return;
    }
    const config = getCharacterConfig(team.teamType, character.id);
    const position = index as Position;
    const side = team.teamType === 'attack' ? Side.Attacker : Side.Defender;
    const events = calculateCharacterChargeEvents(character, config, maxFrames, position, side);
    characterChargeEvents.push(...events);
  });

  characterChargeEvents.sort((a, b) => a.frame - b.frame);
  return characterChargeEvents;
}

export function calculateLinkChargeEvents(
  team: Team,
  quantumMultiplier: number,
  enemyCharacterChargeEvents: ChargeEvent[]
): ChargeEvent[] {
  const linkChargeEvents: ChargeEvent[] = [];
  if (!team.linkStatus || !team.linkStatus.casterId) {
    return linkChargeEvents;
  }

  const linkedCharacterIds = [team.linkStatus.casterId, ...team.linkStatus.targetIds];
  const linkedPositions: Position[] = [];

  team.characters.forEach((character, index) => {
    if (character && linkedCharacterIds.includes(character.id)) {
      linkedPositions.push(index as Position);
    }
  });

  if (linkedPositions.length === 0) {
    return linkChargeEvents;
  }

  // Track total hits for all linked characters combined
  let totalLinkHits = 0;

  enemyCharacterChargeEvents.sort((a, b) => a.frame - b.frame);
  for (const chargeEvent of enemyCharacterChargeEvents) {
    let frameHitsToLinkedCharacters = 0;

    // Calculate total hits to linked characters in this frame
    for (const targetPos of chargeEvent.targetPositions) {
      if (linkedPositions.includes(targetPos.position)) {
        frameHitsToLinkedCharacters += targetPos.hitCount;
      }
    }

    if (frameHitsToLinkedCharacters > 0) {
      const previousTotalHits = totalLinkHits;
      totalLinkHits += frameHitsToLinkedCharacters;

      // Check if total hit count reached a multiple of 10
      const currentMultiples = Math.floor(totalLinkHits / 10);
      const previousMultiples = Math.floor(previousTotalHits / 10);

      // If we crossed a multiple of 10, add link charge event
      if (currentMultiples > previousMultiples) {
        const linkChargeAmount = 3.55 * quantumMultiplier * (currentMultiples - previousMultiples);
        linkChargeEvents.push({
          frame: chargeEvent.frame,
          charge: linkChargeAmount,
          sourcePosition: chargeEvent.sourcePosition,
          targetPositions: [],
          weaponType: chargeEvent.weaponType,
          side: chargeEvent.side === Side.Attacker ? Side.Defender : Side.Attacker,
        });
      }
    }
  }

  return linkChargeEvents;
}

// Calculate character 014's hit charge events when they get hit by enemy attacks
export function calculateScarletHitChargeEvents(
  team: Team,
  enemyCharacterChargeEvents: ChargeEvent[],
  enabled: boolean = true
): ChargeEvent[] {
  const hitChargeEvents: ChargeEvent[] = [];

  // Return empty array if feature is disabled
  if (!enabled) {
    return hitChargeEvents;
  }

  // Check if team contains character 014
  const char014Index = team.characters.findIndex(char => char?.id === '014');
  if (char014Index === -1) {
    return hitChargeEvents;
  }

  const char014 = team.characters[char014Index];
  if (!char014) {
    return hitChargeEvents;
  }

  const char014Position = char014Index as Position;

  // Check if 014 is in a link (as caster or target)
  const isInLink = team.linkStatus && team.linkStatus.targetIds.includes('014');

  // Get all linked positions if 014 is in link
  const linkedPositions: Position[] = [];
  if (isInLink && team.linkStatus) {
    const linkedCharacterIds = [team.linkStatus.casterId, ...team.linkStatus.targetIds];
    team.characters.forEach((character, index) => {
      if (character && linkedCharacterIds.includes(character.id)) {
        linkedPositions.push(index as Position);
      }
    });
  }

  // Group enemy attacks by frame and process them
  enemyCharacterChargeEvents.sort((a, b) => a.frame - b.frame);
  const linkedPositionsSet = isInLink ? new Set(linkedPositions) : undefined;

  // Group charge events by frame
  const chargeEventsByFrame = new Map<number, ChargeEvent[]>();
  for (const chargeEvent of enemyCharacterChargeEvents) {
    if (!chargeEventsByFrame.has(chargeEvent.frame)) {
      chargeEventsByFrame.set(chargeEvent.frame, []);
    }
    chargeEventsByFrame.get(chargeEvent.frame)!.push(chargeEvent);
  }

  // Process each frame
  for (const [frame, frameEvents] of chargeEventsByFrame) {
    let totalHitCount = 0;
    // Sum up all hits from all events in this frame
    for (const chargeEvent of frameEvents) {
      for (const targetPos of chargeEvent.targetPositions) {
        const isDirectHit = targetPos.position === char014Position;
        const isLinkedHit = linkedPositionsSet?.has(targetPos.position);

        if (isDirectHit || isLinkedHit) {
          totalHitCount += targetPos.hitCount;
        }
      }
    }

    // If there were hits, generate single charge event for this frame
    if (totalHitCount > 0) {
      // Calculate charge: 0.45 × 0.3 × hit count
      const hitCharge = 0.45 * 0.3 * totalHitCount;

      hitChargeEvents.push({
        frame: frame,
        charge: hitCharge,
        sourcePosition: char014Position,
        targetPositions: [],
        weaponType: WeaponType.AssaultRifle,
        side: Side.Attacker,
      });
    }
  }

  return hitChargeEvents;
}

type Tuple3<T> = [T, T, T];
type Tuple4<T> = [T, T, T, T];

export function assignBurstPhases(team: Team): Tuple3<Character> | Tuple4<Character> | null {
  const workingCharacters = team.characters.filter(char => char !== null);
  const hasAnyPhase1 = workingCharacters.some(
    char => char.phase === BurstPhase.Phase1 && char.id !== '021'
  );
  const char013Index = workingCharacters.findIndex(char => char.id === '013');

  if (!hasAnyPhase1 && char013Index >= 0) {
    // Temporarily change 013 to phase 1
    workingCharacters[char013Index] = {
      ...workingCharacters[char013Index],
      phase: BurstPhase.Phase1,
    };
  }

  const firstPhase1Character =
    workingCharacters.find(
      char => char.phase === BurstPhase.Phase1 || char.phase === BurstPhase.Phase0
    ) ?? null;
  const phase2Character =
    workingCharacters.find(
      char => char.phase === BurstPhase.Phase2 || char.phase === BurstPhase.Phase0
    ) ?? null;
  const phase3Character =
    workingCharacters.find(
      char => char.phase === BurstPhase.Phase3 || char.phase === BurstPhase.Phase0
    ) ?? null;

  if (!firstPhase1Character || !phase2Character || !phase3Character) {
    return null;
  }

  if (firstPhase1Character.id === '021') {
    const secondPhase1Character = workingCharacters.find(
      char =>
        (char.phase === BurstPhase.Phase1 || char.phase === BurstPhase.Phase0) && char.id !== '021'
    );
    if (secondPhase1Character) {
      return [
        firstPhase1Character,
        secondPhase1Character,
        phase2Character,
        phase3Character,
      ] as Tuple4<Character>;
    }
    return null;
  }

  return [firstPhase1Character, phase2Character, phase3Character] as Tuple3<Character>;
}

export function calculateTeamSkillTiming(
  chargeEvents: ChargeEvent[],
  phaseCharacters: Tuple3<Character> | Tuple4<Character>,
  totalFrames: number,
  language: string
): Tuple3<SkillEvent> | Tuple4<SkillEvent> | null {
  chargeEvents.sort((a, b) => a.frame - b.frame);
  const chargeNeeded = 100; // Need 100 charge for skill burst
  let currentCharge = 0;
  for (const chargeEvent of chargeEvents) {
    currentCharge += chargeEvent.charge;
    if (currentCharge >= chargeNeeded) {
      return getSkillEvents(chargeEvent.frame, phaseCharacters, totalFrames, language);
    }
  }
  return null;
}

export function getSkillEvents(
  chargeFullFrame: number,
  phaseCharacters: Tuple3<Character> | Tuple4<Character>,
  totalFrames: number,
  language: string
): Tuple3<SkillEvent> | Tuple4<SkillEvent> | null {
  const skillEvents: SkillEvent[] = [];
  const burstDelay = 26; // 26 frames delay after charge is full
  const skillInterval = 32; // 32 frames between each skill in burst
  const burstStartFrame = chargeFullFrame + burstDelay;
  phaseCharacters.forEach((character, index) => {
    const skillFrame = burstStartFrame + index * skillInterval;
    if (skillFrame <= totalFrames) {
      skillEvents.push({
        frame: skillFrame,
        skillIndex: index,
        characterId: character.id || character.name.en, // Use character.id if available, fallback to name
        characterName: getLocalizedCharacterName(character.name, language),
      });
    }
  });
  if (phaseCharacters.length === 4) {
    for (let i = 0; i < 4; i++) {
      if (!skillEvents[i]) {
        return null;
      }
    }
    return [skillEvents[0], skillEvents[1], skillEvents[2], skillEvents[3]] as Tuple4<SkillEvent>;
  }

  if (phaseCharacters.length === 3) {
    for (let i = 0; i < 3; i++) {
      if (!skillEvents[i]) {
        return null;
      }
    }
    return [skillEvents[0], skillEvents[1], skillEvents[2]] as Tuple3<SkillEvent>;
  }
  return null;
}

export function calculateBattleSkillTiming(
  battle: BattleState,
  totalFrames: number,
  language: string,
  getCharacterConfig: (teamType: TeamType, characterId: string) => CharacterConfig
): Record<'attack' | 'defense', Tuple3<SkillEvent> | Tuple4<SkillEvent> | null> & {
  attackScarletHitChargeEvents: ChargeEvent[];
  defenseScarletHitChargeEvents: ChargeEvent[];
} {
  const attackPhaseCharacters = assignBurstPhases(battle.attackTeam);
  const defensePhaseCharacters = assignBurstPhases(battle.defenseTeam);
  // Must have all three phases to trigger burst
  if (!attackPhaseCharacters && !defensePhaseCharacters) {
    return {
      attack: null,
      defense: null,
      attackScarletHitChargeEvents: [],
      defenseScarletHitChargeEvents: [],
    };
  }
  const attackTeamChargeEvents = calculateTeamBaseChargeEvents(
    battle.attackTeam,
    totalFrames,
    getCharacterConfig
  );

  const defenseTeamChargeEvents = calculateTeamBaseChargeEvents(
    battle.defenseTeam,
    totalFrames,
    getCharacterConfig
  );

  const attackLinkChargeEvents: ChargeEvent[] = [];
  if (battle.attackTeam.linkStatus && battle.attackTeam.linkStatus.casterId) {
    const config = getCharacterConfig(
      battle.attackTeam.teamType,
      battle.attackTeam.linkStatus.casterId
    );
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const linkChargeEvents = calculateLinkChargeEvents(
      battle.attackTeam,
      quantumMultiplier,
      defenseTeamChargeEvents
    );
    attackLinkChargeEvents.push(...linkChargeEvents);
  }

  const defenseLinkChargeEvents: ChargeEvent[] = [];
  if (battle.defenseTeam.linkStatus && battle.defenseTeam.linkStatus.casterId) {
    const config = getCharacterConfig(
      battle.defenseTeam.teamType,
      battle.defenseTeam.linkStatus.casterId
    );
    const chargeEfficiency =
      config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
    const quantumMultiplier = 1 + chargeEfficiency / 100;
    const linkChargeEvents = calculateLinkChargeEvents(
      battle.defenseTeam,
      quantumMultiplier,
      attackTeamChargeEvents
    );
    defenseLinkChargeEvents.push(...linkChargeEvents);
  }

  // Calculate Scarlet's hit charge events for both teams
  const attackScarletEnabled = battle.attackTeam.characters.some(char => char?.id === '014')
    ? (getCharacterConfig('attack', '014').scarletCounterAttackEnabled ?? true)
    : true;
  const attackScarletHitChargeEvents = calculateScarletHitChargeEvents(
    battle.attackTeam,
    defenseTeamChargeEvents,
    attackScarletEnabled
  );

  const defenseScarletEnabled = battle.defenseTeam.characters.some(char => char?.id === '014')
    ? (getCharacterConfig('defense', '014').scarletCounterAttackEnabled ?? true)
    : true;
  const defenseScarletHitChargeEvents = calculateScarletHitChargeEvents(
    battle.defenseTeam,
    attackTeamChargeEvents,
    defenseScarletEnabled
  );

  const attackSkillEvents = attackPhaseCharacters
    ? calculateTeamSkillTiming(
        [...attackTeamChargeEvents, ...attackLinkChargeEvents, ...attackScarletHitChargeEvents],
        attackPhaseCharacters,
        totalFrames,
        language
      )
    : null;
  const defenseSkillEvents = defensePhaseCharacters
    ? calculateTeamSkillTiming(
        [...defenseTeamChargeEvents, ...defenseLinkChargeEvents, ...defenseScarletHitChargeEvents],
        defensePhaseCharacters,
        totalFrames,
        language
      )
    : null;

  return {
    attack: attackSkillEvents,
    defense: defenseSkillEvents,
    attackScarletHitChargeEvents: attackScarletHitChargeEvents,
    defenseScarletHitChargeEvents: defenseScarletHitChargeEvents,
  };
}
