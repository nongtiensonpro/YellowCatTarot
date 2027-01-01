import { TarotCard, tarotCards } from './cards-data';

const yoloFilenames = [
  'YOLO00_TheFool.webp',
  'YOLO01_TheMagician.webp',
  'YOLO02_TheHighPriestess.webp',
  'YOLO03_TheEmpress.webp',
  'YOLO04_TheEmperor.webp',
  'YOLO05_TheHierophant.webp',
  'YOLO06_TheLovers.webp',
  'YOLO07_TheChariot.webp',
  'YOLO08_Strength.webp',
  'YOLO09_TheHermit.webp',
  'YOLO10_WheelOfFortune.webp',
  'YOLO11_Justice.webp',
  'YOLO12_TheHangedMan.webp',
  'YOLO13_Death.webp',
  'YOLO14_Temperance.webp',
  'YOLO15_TheDevil.webp',
  'YOLO16_TheTower.webp',
  'YOLO17_TheStar.webp',
  'YOLO18_TheMoon.webp',
  'YOLO19_TheSun.webp',
  'YOLO20_Judgement.webp',
  'YOLO21_TheWorld.webp',
  'YOLO22_AceOfWands.webp',
  'YOLO23_TwoOfWands.webp',
  'YOLO24_ThreeOfWands.webp',
  'YOLO25_FourOfWands.webp',
  'YOLO26_FiveOfWands.webp',
  'YOLO27_SixOfWands.webp',
  'YOLO28_SevenOfWands.webp',
  'YOLO29_EightOfWands.webp',
  'YOLO30_NineOfWands.webp',
  'YOLO31_TenOfWands.webp',
  'YOLO32_PageOfWands.webp',
  'YOLO33_KnightOfWands.webp',
  'YOLO34_QueenOfWands.webp',
  'YOLO35_KingOfWands.webp',
  'YOLO36_AceOfCups.webp',
  'YOLO37_TwoOfCups.webp',
  'YOLO38_ThreeOfCups.webp',
  'YOLO39_FourOfCups.webp',
  'YOLO40_FiveOfCups.webp',
  'YOLO41_SixOfCups.webp',
  'YOLO42_SevenOfCups.webp',
  'YOLO43_EightOfCups.webp',
  'YOLO44_NineOfCups.webp',
  'YOLO45_TenOfCups.webp',
  'YOLO46_PageOfCups.webp',
  'YOLO47_KnightOfCups.webp',
  'YOLO48_QueenOfCups.webp',
  'YOLO49_KingOfCups.webp',
  'YOLO50_AceOfSwords.webp',
  'YOLO51_TwoOfSwords.webp',
  'YOLO52_ThreeOfSwords.webp',
  'YOLO53_FourOfSwords.webp',
  'YOLO54_FiveOfSwords.webp',
  'YOLO55_SixOfSwords.webp',
  'YOLO56_SevenOfSwords.webp',
  'YOLO57_EightOfSwords.webp',
  'YOLO58_NineOfSwords.webp',
  'YOLO59_TenOfSwords.webp',
  'YOLO60_PageOfSwords.webp',
  'YOLO61_KnightOfSwords.webp',
  'YOLO62_QueenOfSwords.webp',
  'YOLO63_KingOfSwords.webp',
  'YOLO64_AceOfPentacles.webp',
  'YOLO65_TwoOfPentacles.webp',
  'YOLO66_ThreeOfPentacles.webp',
  'YOLO67_FourOfPentacles.webp',
  'YOLO68_FiveOfPentacles.webp',
  'YOLO69_SixOfPentacles.webp',
  'YOLO70_SevenOfPentacles.webp',
  'YOLO71_EightOfPentacles.webp',
  'YOLO72_NineOfPentacles.webp',
  'YOLO73_TenOfPentacles.webp',
  'YOLO74_PageOfPentacles.webp',
  'YOLO75_KnightOfPentacles.webp',
  'YOLO76_QueenOfPentacles.webp',
  'YOLO77_KingOfPentacles.webp'
];

export const yoloCards: TarotCard[] = tarotCards.map((card, index) => {
  return {
    ...card,
    imagePath: `/YOLO_Tarot/${yoloFilenames[index] || ''}`
  };
});

export function getCardById(id: number): TarotCard | undefined {
  return yoloCards.find((card) => card.id === id);
}

export function getCardBySlug(slug: string): TarotCard | undefined {
  return yoloCards.find((card) => card.slug === slug);
}
