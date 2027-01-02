import { sprite } from "./pixels";

const COLORS = {
  K: "#15122f", W: "#f4f2ff", L: "#cfcaf0", S: "#8f88c6",
  M: "#84ecd1", D: "#3da58e", V: "#855ae0", U: "#5a3aa8",
  A: "#ffcd8b", O: "#ff8a5c", R: "#e4506e", G: "#242455", B: "#6d8bff", N: "#3b3570", Y: "#fff3c4",
};

const draw = (rows: string[]) => sprite(rows, COLORS);

/** The pilot of every mission: a small rocket with somebody looking out of the window. */
const pilotRows = (eyes: [string, string]) => [
  ".......K.......",
  "......KMK......",
  ".....KMMMK.....",
  "....KMMMMDK....",
  "....KMMMDDK....",
  "...KWWWWWLLK...",
  "...KWWWWWLLK...",
  "..KWWKKKKKLLK..",
  "..KWKGGGGGKLK..",
  `..KWKG${eyes[0]}KLK..`,
  `..KWKG${eyes[1]}KLK..`,
  "..KWKGGGGGKLK..",
  "..KWWKKKKKLLK..",
  "..KWWWWWWWLLK..",
  "..KVVVVVVVUUK..",
  ".KKWWWWWWWLLKK.",
  "KVKWWWWWWWLLKUK",
  "KVVKWWWWWLLKVUK",
  "KVVKKWWWLLKKVUK",
  "KVK..KSSSK..KUK",
  "KK...KNNNK...KK",
];

/** The big stage that only has to reach orbit. */
const BOOSTER = [
  "...KKKKKKKKKKK...",
  "..KSSSSSSSSSSSK..",
  "..KWWWWWWWWLLLK..",
  "..KVVVVVVVVUUUK..",
  "..KWWWWWWWWLLLK..",
  "..KWWWWMWWWLLLK..",
  "..KWWWWMWWWLLLK..",
  "..KWWMMMMMWLLLK..",
  "..KWWWWMWWWLLLK..",
  "..KWWWWMWWWLLLK..",
  "..KWWWWWWWWLLLK..",
  "..KVVVVVVVVUUUK..",
  "..KWWWWWWWWLLLK..",
  ".KKWWWWWWWWLLLKK.",
  "KVKWWWWWWWWLLLKUK",
  "KVKWWWWWWWWLLLKUK",
  "KVKSSSSSSSSSSSKUK",
  "KVKKKKKKKKKKKKKUK",
  "KVK.KNNK.KNNK.KUK",
  "KK..KNNK.KNNK..KK",
];

const TOWER = [
  "......KK......",
  "......KR......",
  "......KK......",
  ".....KNNK.....",
  "..KKKKNNKKKKKK",
  "..KNNNNNNNNNNK",
  "..KKKKNNKKKKKK",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKAKKK....",
  "....KNKKNK....",
  "....KKNNKKKKKK",
  "....KNKKNNNNNK",
  "....KKNNKKKKKK",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKAKKK....",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKNNKKKKKK",
  "....KNKKNNNNNK",
  "....KKNNKKKKKK",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "....KKNNKK....",
  "....KNKKNK....",
  "...KKKAKKKK...",
  "..KNNNNNNNNK..",
  "..KNNNNNNNNK..",
  "..KKKKKKKKKK..",
];

const BASE = [
  "..........K...............",
  "..........K...............",
  ".........KRK....KKKKKK....",
  "..........K....KSSSSSSK...",
  "..........K...KSLLLLSSSK..",
  "....KKKKKKKKKKKKKKKKKKKKKK",
  "...KNNNNNNNNNNNNNNNNNNNNNK",
  "...KNAANNAANNAANNNGGGGNNNK",
  "...KNAANNAANNAANNNGGGGNNNK",
  "...KNNNNNNNNNNNNNNGGGGNNNK",
  "KKKKKKKKKKKKKKKKKKKKKKKKKK",
];

const DISH = [
  "K.........",
  "KSK......K",
  "KSSK...KK.",
  "KSLSK.KA..",
  ".KSLSK....",
  ".KSLLSK...",
  "..KSSLSK..",
  "...KKSSSK.",
  "...KNKKKK.",
  "...KNK....",
  "..KNNNK...",
  "..KKKKK...",
];

const STATION = [
  "KKKKKK..........KKKKKK",
  "KBBKBK...KKK....KBBKBK",
  "KBBKBKKKKKWKKKKKKBBKBK",
  "KBBKBKLLLKWLKLLLKBBKBK",
  "KBBKBKKKKKWKKKKKKBBKBK",
  "KBBKBK...KLK....KBBKBK",
  "KKKKKK...KKK....KKKKKK",
];

const BALLOON = [
  "...KKKKK...",
  "..KWWWWLK..",
  ".KWWWWWLLK.",
  ".KWWWWWLLK.",
  ".KWWWWWLLK.",
  ".KLWWWLLSK.",
  "..KLLLLSK..",
  "...KLLSK...",
  "....KKK....",
  ".....S.....",
  ".....S.....",
  "....KKK....",
  "....KAK....",
  "....KKK....",
];

const PLANE = [
  "K.........KK...",
  "KSK......KSSK..",
  "KSSKKKKKKWWWWK.",
  ".KWWWWWWWWWWGGK",
  "..KKKKLLLKKKKK.",
  "....KLLLK......",
  "...KKKKK.......",
];

const SAUCER = [
  "......KKKKK......",
  ".....KMWMMDK.....",
  "....KMMKMKMDK....",
  "....KMMMMMMDK....",
  "..KKKKKKKKKKKKK..",
  ".KSLLLLLLLLLLSSK.",
  "KSALLALLALLALSASK",
  ".KKSSSSSSSSSSSKK.",
  "...KKKKKKKKKKK...",
];

const WRENCH = [
  "..........KKK.KKK",
  ".........KLLK.KLK",
  ".........KLSKKKLK",
  ".........KLLLLLLK",
  ".........KLLLSSK.",
  "........KLLSKKK..",
  ".......KLLSK.....",
  "......KLLSK......",
  ".....KLLSK.......",
  "....KLLSK........",
  ".KKKLLSK.........",
  "KLLLLLSK.........",
  "KLKKKLSK.........",
  "KLK.KLSK.........",
  "KKK.KKK..........",
];

const CAN = [
  ".KKKKK.",
  "KSLLLSK",
  "KKKKKKK",
  "KRRRRUK",
  "KRWWRUK",
  "KRRRRUK",
  "KSLLLSK",
  ".KKKKK.",
];

const SATELLITE = [
  "..............KK..............",
  ".............KAK..............",
  ".............KK...............",
  "KKKKKKKKKK...K....KKKKKKKKKKKK",
  "KBBKBBKBBK.KKKKKK.KBBKBBKBBKBK",
  "KBBKBBKBBKKKWWWLKKKBBKBBKBBKBK",
  "KKKKKKKKKKSKWAWLKSKKKKKKKKKKKK",
  "KBBKBBKBBKKKWWWLKKKBBKBBKBBKBK",
  "KBBKBBKBBK.KLLLSK.KBBKBBKBBKBK",
  "KKKKKKKKKK.KKKKKK.KKKKKKKKKKKK",
  ".............KSK..............",
  "............KSSSK.............",
  "............KKKKK.............",
];

const FOSSIL = [
  "...............SSSS...",
  ".............SS....SS.",
  "............S..SS...S.",
  ".S.S.S.S.S.S..S..S..SS",
  "SSSSSSSSSSSS..SSSS...S",
  ".S.S.S.S.S.S......SSS.",
  "S..S.S.S.S..SS.S.S....",
  "...S..S.......SSSS....",
];

let set: ReturnType<typeof build> | undefined;

function build() {
  return {
    pilot: draw(pilotRows(["MGM", "MGM"])),
    blink: draw(pilotRows(["GGG", "MGM"])),
    booster: draw(BOOSTER),
    tower: draw(TOWER),
    base: draw(BASE),
    dish: draw(DISH),
    station: draw(STATION),
    balloon: draw(BALLOON),
    plane: draw(PLANE),
    saucer: draw(SAUCER),
    wrench: draw(WRENCH),
    can: draw(CAN),
    satellite: draw(SATELLITE),
    fossil: sprite(FOSSIL, { S: "#2c2852" }),
  };
}

/** Every hand-drawn sprite, made the first time the world is drawn. */
export const sprites = () => (set ??= build());
export type SpriteName = keyof ReturnType<typeof build>;
