import {
  A2ChargeCalculator,
  AnisSparklingSummerChargeCalculator,
  CinderellaChargeCalculator,
  DefaultChargeCalculator,
  DrakeTreasureChargeCalculator,
  EmiliaChargeCalculator,
  HarranChargeCalculator,
  HelmTreasureChargeCalculator,
  LittleMermaidChargeCalculator,
  MaidenIceRoseChargeCalculator,
  PrivatyUnkindMaidChargeCalculator,
  RavenChargeCalculator,
  RedHoodChargeCalculator,
  ScarletBlackShadowChargeCalculator,
  SnowWhiteInnocentDaysChargeCalculator,
  VestiTacticalUpgradeChargeCalculator,
} from '@/simulation/chargeCalculator.ts';
import type { ChargeCalculator } from '@/simulation/types';

// Factory for creating appropriate calculators
export class ChargeCalculatorFactory {
  static getCalculator(characterId: string): ChargeCalculator {
    switch (characterId) {
      case '002': // Scarlet: Black Shadow
        return new ScarletBlackShadowChargeCalculator();
      case '003': // Cinderella
        return new CinderellaChargeCalculator();
      case '004T':
        return new HelmTreasureChargeCalculator();
      case '005': // Red Hood
        return new RedHoodChargeCalculator();
      case '008': // Anis: Sparkling Summer
        return new AnisSparklingSummerChargeCalculator();
      case '010T': // Drake+
        return new DrakeTreasureChargeCalculator();
      case '027': // Privaty: Unkind Maid
        return new PrivatyUnkindMaidChargeCalculator();
      case '032': // Maiden: Ice Rose
        return new MaidenIceRoseChargeCalculator();
      case '041': // Emilia
        return new EmiliaChargeCalculator();
      case '051': // A2
        return new A2ChargeCalculator();
      case '061': // Harran
        return new HarranChargeCalculator();
      case '076': // Snow White: Innocent Days
        return new SnowWhiteInnocentDaysChargeCalculator();
      case '152': // Little Mermaid
        return new LittleMermaidChargeCalculator();
      case '159': // Raven
        return new RavenChargeCalculator();
      case '162': // Vesti: Tactical Upgrade
        return new VestiTacticalUpgradeChargeCalculator();
      default:
        return new DefaultChargeCalculator();
    }
  }
}
