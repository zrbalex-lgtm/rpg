import { lore } from "./solo-lore.js";
// Theme-local content. Progress and IDs live outside this module.
export const translations = {};
const rankNames = {
  E: ["Охотник-новичок", "Anfänger", "Novice hunter"],
  D: ["Искатель приключений", "Abenteurer", "Adventurer"],
  C: ["Исследователь подземелий", "Dungeonforscher", "Dungeon explorer"],
  B: ["Опытный охотник", "Erfahrener Hunter", "Seasoned hunter"],
  A: ["Элитный охотник", "Elite-Hunter", "Elite hunter"],
  S: ["Охотник высшего ранга", "Spitzen-Hunter", "Supreme hunter"],
  "S+": ["Повелитель теней", "Herrscher der Schatten", "Shadow lord"],
  Monarch: ["Монарх теней", "Schattenmonarch", "Shadow monarch"],
};
Object.entries(rankNames).forEach(([k, v]) => (translations["rank." + k] = v));
const titles = [
  ["Искра пробуждения", "Funke des Erwachens", "Spark of awakening"],
  ["Хранитель рун", "Hüter der Runen", "Rune keeper"],
  ["Следопыт бездны", "Späher der Tiefe", "Abyss pathfinder"],
  ["Клинок рассвета", "Klinge der Morgenröte", "Dawn blade"],
  ["Страж портала", "Wächter des Portals", "Portal guardian"],
  ["Покоритель подземелий", "Bezwinger der Dungeons", "Dungeon conqueror"],
  ["Сердце тени", "Herz der Schatten", "Heart of shadow"],
  ["Наследник ночи", "Erbe der Nacht", "Heir of night"],
  ["Владыка пробуждения", "Meister des Erwachens", "Master of awakening"],
  [
    "Монарх вечных теней",
    "Monarch ewiger Schatten",
    "Monarch of eternal shadows",
  ],
];
titles.forEach((v, i) => (translations["title:" + (i + 1) * 10] = v));
Object.entries({
  math: ["Магия чисел", "Magie der Zahlen", "Magic of numbers"],
  german: ["Руны знаний", "Runen des Wissens", "Runes of knowledge"],
  russian: ["Сила слова", "Kraft der Worte", "Power of words"],
  french: ["Искусство заклинаний", "Kunst der Zaubersprüche", "Art of spells"],
  english: ["Язык странствий", "Sprache der Reisen", "Language of journeys"],
  sport: ["Сила охотника", "Kraft des Hunters", "Hunter’s strength"],
  creative: ["Искра творения", "Funke der Schöpfung", "Spark of creation"],
}).forEach(([k, v]) => (translations["skill." + k] = v));

export const solo = {
  id: "solo",
  labelKey: "solo",
  art: "hunter-evolution.webp",
  stages: [
    { level: 1, index: 0 },
    { level: 36, index: 1 },
    { level: 76, index: 2 },
  ],
  palette: { energy: "#79d7ff", aura: "#a59bff" },
  effects: { particles: 18, sceneLeaseSeconds: 45 },
  sound: { notes: [440, 554, 659], majorNote: 880 },
};

const paths = {
  german: [
    "Чтец рун|Следопыт знаков|Кузнец слов|Хранитель свитков|Мастер глифов|Зодчий письмен|Голос древних|Монарх рун",
    "Runenleser|Zeichensucher|Wortschmied|Hüter der Rollen|Glyphenmeister|Schriftbaumeister|Stimme der Ahnen|Runenmonarch",
    "Rune reader|Sign tracker|Wordsmith|Scroll keeper|Glyph master|Script architect|Voice of the ancients|Rune monarch",
  ],
  russian: [
    "Собиратель слов|Сказитель|Летописец|Хранитель сказаний|Мастер притч|Певец былин|Голос веков|Монарх слова",
    "Wortsammler|Erzähler|Chronist|Sagenhüter|Meister der Gleichnisse|Bardensänger|Stimme der Zeiten|Wortmonarch",
    "Word collector|Storyteller|Chronicler|Lore keeper|Fable master|Epic bard|Voice of ages|Word monarch",
  ],
  english: [
    "Путник|Чтец карт|Разведчик троп|Штурман|Капитан экспедиции|Искатель миров|Странник звёзд|Монарх дорог",
    "Wanderer|Kartenleser|Wegfinder|Navigator|Expeditionsleiter|Weltensucher|Sternenreisender|Wegemonarch",
    "Wayfarer|Map reader|Trail scout|Navigator|Expedition captain|World seeker|Star voyager|Monarch of roads",
  ],
  french: [
    "Ученик чар|Ловец эха|Ткач заклинаний|Хранитель мелодий|Маэстро чар|Заклинатель лун|Голос созвездий|Монарх созвучий",
    "Zauberlehrling|Echofänger|Spruchweber|Melodienhüter|Klangmeister|Mondbeschwörer|Sternenstimme|Klangmonarch",
    "Spell apprentice|Echo catcher|Spell weaver|Melody keeper|Charm maestro|Moon caller|Voice of stars|Harmony monarch",
  ],
  sport: [
    "Спринтер|Следопыт пиков|Покоритель скал|Страж перевала|Атлет грома|Гонец бури|Титан вершин|Монарх силы",
    "Sprinter|Gipfelspäher|Kletterer|Passwächter|Donnerathlet|Sturmbote|Gipfeltitan|Kraftmonarch",
    "Sprinter|Peak scout|Crag climber|Pass guardian|Thunder athlete|Storm runner|Summit titan|Strength monarch",
  ],
  creative: [
    "Искатель искр|Мастер эскиза|Изобретатель|Ткач образов|Архитектор грёз|Создатель миров|Ваятель звёзд|Монарх творения",
    "Funkensucher|Skizzenmeister|Erfinder|Bildweber|Traumarchitekt|Weltenschöpfer|Sternenbildner|Schöpfungsmonarch",
    "Spark seeker|Sketch master|Inventor|Image weaver|Dream architect|World maker|Star sculptor|Creation monarch",
  ],
};
for (const [skill, locales] of Object.entries(paths)) {
  const names = locales.map((list) => list.split("|"));
  ["E", "D", "C", "B", "A", "S", "S+", "Monarch"].forEach((rank, i) => {
    translations["branch." + skill + "." + rank] = names.map((list) => list[i]);
  });
}
Object.assign(translations, lore);
Object.assign(translations, {
  mapHome: ["К герою", "Zum Charakter", "Center on hero"],
  zoomIn: ["Приблизить", "Vergrössern", "Zoom in"],
  zoomOut: ["Отдалить", "Verkleinern", "Zoom out"],
});
