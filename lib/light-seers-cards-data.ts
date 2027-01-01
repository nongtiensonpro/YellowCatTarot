import { TarotCard, tarotCards } from './cards-data';

const lightSeersFilenames = [
  'T00_TheFool.webp',
  'T01_TheMagician.webp',
  'T02_TheHighPriestess.webp',
  'T03_TheEmpress.webp',
  'T04_TheEmperor.webp',
  'T05_TheHierophant.webp',
  'T06_TheLovers.webp',
  'T07_TheChariot.webp',
  'T08_Strength.webp',
  'T09_TheHermit.webp',
  'T10_WheelOfFortune.webp',
  'T11_Justice.webp',
  'T12_TheHangedMan.webp',
  'T13_Death.webp',
  'T14_Temperance.webp',
  'T15_TheDevil.webp',
  'T16_TheTower.webp',
  'T17_TheStar.webp',
  'T18_TheMoon.webp',
  'T19_TheSun.webp',
  'T20_Judgement.webp',
  'T21_TheWorld.webp',
  'T22_AceOfWands.webp',
  'T23_TwoOfWands.webp',
  'T24_ThreeOfWands.webp',
  'T25_FourOfWands.webp',
  'T26_FiveOfWands.webp',
  'T27_SixOfWands.webp',
  'T28_SevenOfWands.webp',
  'T29_EightOfWands.webp',
  'T30_NineOfWands.webp',
  'T31_TenOfWands.webp',
  'T32_PageOfWands.webp',
  'T33_KnightOfWands.webp',
  'T34_QueenOfWands.webp',
  'T35_KingOfWands.webp',
  'T36_AceOfCups.webp',
  'T37_TwoOfCups.webp',
  'T38_ThreeOfCups.webp',
  'T39_FourOfCups.webp',
  'T40_FiveOfCups.webp',
  'T41_SixOfCups.webp',
  'T42_SevenOfCups.webp',
  'T43_EightOfCups.webp',
  'T44_NineOfCups.webp',
  'T45_TenOfCups.webp',
  'T46_PageOfCups.webp',
  'T47_KnightOfCups.webp',
  'T48_QueenOfCups.webp',
  'T49_KingOfCups.webp',
  'T50_AceOfSwords.webp',
  'T51_TwoOfSwords.webp',
  'T52_ThreeOfSwords.webp',
  'T53_FourOfSwords.webp',
  'T54_FiveOfSwords.webp',
  'T55_SixOfSwords.webp',
  'T56_SevenOfSwords.webp',
  'T57_EightOfSwords.webp',
  'T58_NineOfSwords.webp',
  'T59_TenOfSwords.webp',
  'T60_PageOfSwords.webp',
  'T61_KnightOfSwords.webp',
  'T62_QueenOfSwords.webp',
  'T63_KingOfSwords.webp',
  'T64_AceOfPentacles.webp',
  'T65_TwoOfPentacles.webp',
  'T66_ThreeOfPentacles.webp',
  'T67_FourOfPentacles.webp',
  'T68_FiveOfPentacles.webp',
  'T69_SixOfPentacles.webp',
  'T70_SevenOfPentacles.webp',
  'T71_EightOfPentacles.webp',
  'T72_NineOfPentacles.webp',
  'T73_TenOfPentacles.webp',
  'T74_PageOfPentacles.webp',
  'T75_KnightOfPentacles.webp',
  'T76_QueenOfPentacles.webp',
  'T77_KingOfPentacles.webp'
];

export const lightSeersCards: TarotCard[] = tarotCards.map((card, index) => {
  return {
    ...card,
    imagePath: `/Light_Seers_Tarot/${lightSeersFilenames[index] || ''}`
  };
});

export function getCardById(id: number): TarotCard | undefined {
  return lightSeersCards.find((card) => card.id === id);
}

export function getCardBySlug(slug: string): TarotCard | undefined {
  return lightSeersCards.find((card) => card.slug === slug);
}
