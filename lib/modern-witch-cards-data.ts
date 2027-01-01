import { TarotCard, tarotCards } from './cards-data';

const modernWitchFilenames = [
  'MW00_TheFool.webp',
  'MW01_TheMagician.webp',
  'MW02_TheHighPriestess.webp',
  'MW03_TheEmpress.webp',
  'MW04_TheEmperor.webp',
  'MW05_TheHierophant.webp',
  'MW06_TheLovers.webp',
  'MW07_TheChariot.webp',
  'MW08_Strength.webp',
  'MW09_TheHermit.webp',
  'MW10_WheelOfFortune.webp',
  'MW11_Justice.webp',
  'MW12_TheHangedMan.webp',
  'MW13_Death.webp',
  'MW14_Temperance.webp',
  'MW15_TheDevil.webp',
  'MW16_TheTower.webp',
  'MW17_TheStar.webp',
  'MW18_TheMoon.webp',
  'MW19_TheSun.webp',
  'MW20_Judgement.webp',
  'MW21_TheWorld.webp',
  'MW22_AceOfWands.webp',
  'MW23_TwoOfWands.webp',
  'MW24_ThreeOfWands.webp',
  'MW25_FourOfWands.webp',
  'MW26_FiveOfWands.webp',
  'MW27_SixOfWands.webp',
  'MW28_SevenOfWands.webp',
  'MW29_EightOfWands.webp',
  'MW30_NineOfWands.webp',
  'MW31_TenOfWands.webp',
  'MW32_PageOfWands.webp',
  'MW33_KnightOfWands.webp',
  'MW34_QueenOfWands.webp',
  'MW35_KingOfWands.webp',
  'MW36_AceOfCups.webp',
  'MW37_TwoOfCups.webp',
  'MW38_ThreeOfCups.webp',
  'MW39_FourOfCups.webp',
  'MW40_FiveOfCups.webp',
  'MW41_SixOfCups.webp',
  'MW42_SevenOfCups.webp',
  'MW43_EightOfCups.webp',
  'MW44_NineOfCups.webp',
  'MW45_TenOfCups.webp',
  'MW46_PageOfCups.webp',
  'MW47_KnightOfCups.webp',
  'MW48_QueenOfCups.webp',
  'MW49_KingOfCups.webp',
  'MW50_AceOfSwords.webp',
  'MW51_TwoOfSwords.webp',
  'MW52_ThreeOfSwords.webp',
  'MW53_FourOfSwords.webp',
  'MW54_FiveOfSwords.webp',
  'MW55_SixOfSwords.webp',
  'MW56_SevenOfSwords.webp',
  'MW57_EightOfSwords.webp',
  'MW58_NineOfSwords.webp',
  'MW59_TenOfSwords.webp',
  'MW60_PageOfSwords.webp',
  'MW61_KnightOfSwords.webp',
  'MW62_QueenOfSwords.webp',
  'MW63_KingOfSwords.webp',
  'MW64_AceOfPentacles.webp',
  'MW65_TwoOfPentacles.webp',
  'MW66_ThreeOfPentacles.webp',
  'MW67_FourOfPentacles.webp',
  'MW68_FiveOfPentacles.webp',
  'MW69_SixOfPentacles.webp',
  'MW70_SevenOfPentacles.webp',
  'MW71_EightOfPentacles.webp',
  'MW72_NineOfPentacles.webp',
  'MW73_TenOfPentacles.webp',
  'MW74_PageOfPentacles.webp',
  'MW75_KnightOfPentacles.webp',
  'MW76_QueenOfPentacles.webp',
  'MW77_KingOfPentacles.webp'
];

export const modernWitchCards: TarotCard[] = tarotCards.map((card, index) => {
  return {
    ...card,
    imagePath: `/Modern_Witch_Tarot/${modernWitchFilenames[index] || ''}`
  };
});

export function getCardById(id: number): TarotCard | undefined {
  return modernWitchCards.find((card) => card.id === id);
}

export function getCardBySlug(slug: string): TarotCard | undefined {
  return modernWitchCards.find((card) => card.slug === slug);
}
