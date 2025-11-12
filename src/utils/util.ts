import { type Team } from '@/models/types';

export function teamLength(team: Team): number {
  return team.characters.filter(character => character !== null).length;
}
