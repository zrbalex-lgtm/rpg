// Solo Leveling theme lore: short readable texts for the skill tree and the hero.
// Keys: lore.<skill> (about the skill), lore.<skill>.<rank> (a branch step),
// lore.hero.<rank> (the hero's look at that rank). Values are [ru, de, en].
// German uses Swiss spelling (ss instead of ß).
const R = ["E", "D", "C", "B", "A", "S", "S+", "Monarch"];
const skills = {
  math: {
    about: [
      "Числа — древнейшая магия Системы. Тот, кто владеет счётом, замечает ловушки подземелий раньше других.",
      "Zahlen sind die älteste Magie des Systems. Wer rechnen kann, erkennt die Fallen im Dungeon vor allen anderen.",
      "Numbers are the System’s oldest magic. Whoever masters them spots dungeon traps before anyone else.",
    ],
    steps: [
      ["Первые искры счёта. Ты учишься видеть числа там, где другие видят лишь камни.", "Die ersten Funken des Rechnens. Du lernst, Zahlen zu sehen, wo andere nur Steine sehen.", "The first sparks of counting. You learn to see numbers where others see only stones."],
      ["Ты считаешь шаги в тёмных коридорах и не сбиваешься. Подземелья ранга E больше не страшны.", "Du zählst deine Schritte in dunklen Gängen und verlierst nie den Faden. E-Rang-Dungeons machen dir keine Angst mehr.", "You count your steps in dark corridors and never lose track. E-rank dungeons no longer scare you."],
      ["Числа складываются в узоры. Ты замечаешь закономерности и угадываешь, где появится следующий монстр.", "Zahlen fügen sich zu Mustern. Du erkennst Regeln und sagst voraus, wo das nächste Monster auftaucht.", "Numbers form patterns. You spot the rules and predict where the next monster appears."],
      ["Ты делишь добычу честно и быстро, а таблица умножения превращается в боевое заклинание.", "Du teilst die Beute schnell und gerecht, und das Einmaleins wird zum Kampfzauber.", "You split loot quickly and fairly, and multiplication becomes a battle spell."],
      ["Сложные задачи открываются перед тобой, как ворота перед элитным охотником. Гильдии просят тебя рассчитать путь.", "Schwierige Aufgaben öffnen sich dir wie Tore vor einem Elite-Hunter. Gilden bitten dich, den Weg zu berechnen.", "Hard problems open before you like gates before an elite hunter. Guilds ask you to calculate the route."],
      ["Ты видишь ответ раньше, чем дочитал условие. Числа слушаются тебя без слов.", "Du siehst die Lösung, bevor du die Aufgabe zu Ende gelesen hast. Zahlen gehorchen dir ohne Worte.", "You see the answer before you finish reading the problem. Numbers obey you without a word."],
      ["Бесконечность больше не пугает. Ты строишь из чисел мосты через любые пропасти.", "Die Unendlichkeit macht dir keine Angst mehr. Aus Zahlen baust du Brücken über jeden Abgrund.", "Infinity no longer frightens you. You build bridges of numbers across any abyss."],
      ["Монарх чисел. Сама Система сверяет с тобой свои расчёты.", "Monarch der Zahlen. Selbst das System prüft seine Berechnungen bei dir.", "Monarch of numbers. Even the System checks its calculations with you."],
    ],
  },
  german: {
    about: [
      "Немецкие слова похожи на руны: длинные, крепкие, собранные из частей. Кто умеет их читать, открывает запечатанные двери.",
      "Deutsche Wörter sind wie Runen: lang, stark und aus Teilen gebaut. Wer sie lesen kann, öffnet versiegelte Türen.",
      "German words are like runes: long, strong and built from pieces. Whoever can read them opens sealed doors.",
    ],
    steps: [
      ["Ты различаешь первые руны и складываешь из них простые слова.", "Du erkennst die ersten Runen und baust daraus einfache Wörter.", "You recognise the first runes and build simple words from them."],
      ["Знаки на стенах подземелья больше не тайна: ты читаешь указатели и находишь путь.", "Die Zeichen an den Dungeonwänden sind kein Rätsel mehr: Du liest die Wegweiser und findest den Weg.", "The signs on the dungeon walls are no longer a mystery: you read the markers and find the way."],
      ["Ты куёшь слова, соединяя руны в длинные цепочки, как настоящий кузнец.", "Du schmiedest Wörter und verbindest Runen zu langen Ketten wie ein echter Schmied.", "You forge words, chaining runes together like a true smith."],
      ["Тебе доверяют древние свитки. Ты понимаешь истории и пересказываешь их сам.", "Man vertraut dir alte Schriftrollen an. Du verstehst Geschichten und erzählst sie selbst.", "Ancient scrolls are entrusted to you. You understand stories and retell them yourself."],
      ["Глифы слушаются тебя: падежи и порядок слов становятся оружием, а не ловушкой.", "Die Glyphen gehorchen dir: Fälle und Satzbau werden zur Waffe statt zur Falle.", "Glyphs obey you: cases and word order become weapons instead of traps."],
      ["Ты строишь из письмен целые замки — тексты, которые читают другие охотники.", "Aus Schrift baust du ganze Burgen – Texte, die andere Hunter lesen.", "You build whole castles of writing – texts that other hunters read."],
      ["Твой голос звучит как голос древних: тебя понимают в любом уголке немецких земель.", "Deine Stimme klingt wie die der Ahnen: Man versteht dich in jedem Winkel des Landes.", "Your voice sounds like the ancients: you are understood in every corner of German lands."],
      ["Монарх рун. Любая надпись открывается перед тобой сама.", "Runenmonarch. Jede Inschrift öffnet sich vor dir von selbst.", "Rune monarch. Every inscription opens itself before you."],
    ],
  },
  russian: {
    about: [
      "Родной язык — сила, с которой ты родился. Чем лучше ты им владеешь, тем мощнее звучит каждое твоё слово.",
      "Die Muttersprache ist eine Kraft, mit der du geboren wurdest. Je besser du sie beherrschst, desto stärker klingt jedes Wort.",
      "Your native tongue is a power you were born with. The better you master it, the stronger every word becomes.",
    ],
    steps: [
      ["Ты собираешь слова, как кристаллы маны: каждое новое делает тебя сильнее.", "Du sammelst Wörter wie Manakristalle: Jedes neue macht dich stärker.", "You collect words like mana crystals: each new one makes you stronger."],
      ["Ты рассказываешь историю так, что у костра замолкают даже бывалые охотники.", "Du erzählst Geschichten so, dass am Lagerfeuer sogar erfahrene Hunter verstummen.", "You tell stories so well that even veteran hunters fall silent by the campfire."],
      ["Ты записываешь походы гильдии без ошибок. Летопись хранит каждое твоё слово.", "Du schreibst die Feldzüge der Gilde fehlerfrei auf. Die Chronik bewahrt jedes deiner Wörter.", "You record the guild’s campaigns without mistakes. The chronicle keeps every word."],
      ["Старые сказки открывают тебе свои секреты: ты видишь, что спрятано между строк.", "Alte Märchen verraten dir ihre Geheimnisse: Du siehst, was zwischen den Zeilen steht.", "Old tales reveal their secrets: you see what hides between the lines."],
      ["Короткой притчей ты объясняешь то, на что другим не хватает и часа.", "Mit einem kurzen Gleichnis erklärst du, wofür andere eine Stunde brauchen.", "With a short parable you explain what others can’t in an hour."],
      ["Твои слова звучат как былины: их хочется слушать снова и снова.", "Deine Worte klingen wie Heldenlieder: Man will sie immer wieder hören.", "Your words sound like epics: people want to hear them again and again."],
      ["Через тебя говорят века. Ты чувствуешь язык так, как мастера прошлого.", "Durch dich sprechen die Jahrhunderte. Du fühlst die Sprache wie die alten Meister.", "The centuries speak through you. You feel the language like the old masters."],
      ["Монарх слова. Одно твоё слово сильнее сотни заклинаний.", "Wortmonarch. Ein Wort von dir ist stärker als hundert Zauber.", "Word monarch. One word from you outweighs a hundred spells."],
    ],
  },
  french: {
    about: [
      "Французский звучит как музыка, а каждое правильно произнесённое слово работает как заклинание.",
      "Französisch klingt wie Musik, und jedes richtig ausgesprochene Wort wirkt wie ein Zauber.",
      "French sounds like music, and every word said right works like a spell.",
    ],
    steps: [
      ["Первые чары: «bonjour», «merci» — и двери открываются чуть охотнее.", "Die ersten Zauber: «bonjour», «merci» – und Türen öffnen sich etwas bereitwilliger.", "First charms: “bonjour”, “merci” – and doors open a little more willingly."],
      ["Ты ловишь эхо незнакомых слов и повторяешь его всё точнее.", "Du fängst das Echo fremder Wörter ein und sprichst es immer genauer nach.", "You catch the echo of unfamiliar words and repeat it ever more precisely."],
      ["Из слов ты плетёшь фразы, как нити заклинаний: просьбы, вопросы, ответы.", "Aus Wörtern webst du Sätze wie Zauberfäden: Bitten, Fragen, Antworten.", "You weave words into sentences like spell threads: requests, questions, answers."],
      ["Ты слышишь мелодию языка: где звук звенит, а где прячется.", "Du hörst die Melodie der Sprache: wo ein Laut klingt und wo er sich versteckt.", "You hear the language’s melody: where sounds ring and where they hide."],
      ["Чары получаются без подсказок. Ты говоришь уверенно, как маэстро на сцене.", "Die Zauber gelingen ohne Hilfe. Du sprichst sicher wie ein Maestro auf der Bühne.", "Charms work without hints. You speak confidently, like a maestro on stage."],
      ["Даже лунный свет откликается на твои слова: ты читаешь и понимаешь целые истории.", "Selbst das Mondlicht antwortet auf deine Worte: Du liest und verstehst ganze Geschichten.", "Even moonlight answers your words: you read and understand whole stories."],
      ["Твой голос сливается с созвездиями — французский звучит у тебя легко и красиво.", "Deine Stimme verschmilzt mit den Sternbildern – dein Französisch klingt leicht und schön.", "Your voice merges with the constellations – your French sounds light and beautiful."],
      ["Монарх созвучий. Любое заклинание на этом языке подвластно тебе.", "Klangmonarch. Jeder Zauber in dieser Sprache gehorcht dir.", "Harmony monarch. Every spell in this tongue is yours to command."],
    ],
  },
  english: {
    about: [
      "Английский — язык дорог и порталов. С ним охотник найдёт общий язык в любой стране мира.",
      "Englisch ist die Sprache der Strassen und Portale. Damit findet ein Hunter in jedem Land Freunde.",
      "English is the language of roads and portals. With it a hunter finds common ground in any country.",
    ],
    steps: [
      ["Первые шаги в дороге: приветствия, цвета, числа — твой первый рюкзак.", "Die ersten Schritte: Grüsse, Farben, Zahlen – dein erster Rucksack.", "First steps on the road: greetings, colours, numbers – your first backpack."],
      ["Ты читаешь карты и подписи на них. Незнакомые города становятся понятнее.", "Du liest Karten und ihre Beschriftungen. Fremde Städte werden verständlicher.", "You read maps and their labels. Strange cities start to make sense."],
      ["Ты разведываешь новые тропы: понимаешь короткие тексты и сам спрашиваешь дорогу.", "Du erkundest neue Pfade: Du verstehst kurze Texte und fragst selbst nach dem Weg.", "You scout new trails: you understand short texts and ask for directions yourself."],
      ["Ты ведёшь отряд по маршруту и объясняешь, куда идти. Слова — твой компас.", "Du führst den Trupp auf der Route und erklärst, wohin es geht. Wörter sind dein Kompass.", "You lead the squad along the route and explain where to go. Words are your compass."],
      ["Капитан экспедиции: ты понимаешь фильмы, книги и людей из других стран.", "Expeditionsleiter: Du verstehst Filme, Bücher und Menschen aus anderen Ländern.", "Expedition captain: you understand films, books and people from other countries."],
      ["Порталы в новые миры открываются один за другим — и в каждом тебя понимают.", "Portale in neue Welten öffnen sich eines nach dem anderen – und überall versteht man dich.", "Portals to new worlds open one after another – and everywhere you are understood."],
      ["Даже звёзды подписаны на твоём языке странствий.", "Sogar die Sterne sind in deiner Reisesprache beschriftet.", "Even the stars are labelled in your language of journeys."],
      ["Монарх дорог. Нет пути, который был бы для тебя закрыт.", "Wegemonarch. Kein Weg bleibt dir verschlossen.", "Monarch of roads. No path is closed to you."],
    ],
  },
  sport: {
    about: [
      "Тело охотника — его главное оружие. Тренировки делают тебя быстрее, выносливее и смелее.",
      "Der Körper eines Hunters ist seine wichtigste Waffe. Training macht dich schneller, ausdauernder und mutiger.",
      "A hunter’s body is their main weapon. Training makes you faster, tougher and braver.",
    ],
    steps: [
      ["Ты учишься быстро стартовать и не сдаваться перед финишем.", "Du lernst, schnell zu starten und vor dem Ziel nicht aufzugeben.", "You learn to start fast and never give up before the finish."],
      ["Ты поднимаешься всё выше и видишь вершины, которые раньше казались недостижимыми.", "Du steigst immer höher und siehst Gipfel, die früher unerreichbar schienen.", "You climb ever higher and see peaks that once seemed out of reach."],
      ["Скалы больше не преграда: сила и ловкость работают вместе.", "Felsen sind kein Hindernis mehr: Kraft und Geschick arbeiten zusammen.", "Cliffs are no longer obstacles: strength and agility work together."],
      ["Ты держишь перевал: выносливость позволяет тренироваться дольше всех.", "Du hältst den Pass: Deine Ausdauer lässt dich länger trainieren als alle anderen.", "You hold the pass: your endurance lets you train longer than anyone."],
      ["Каждый твой рывок гремит как гром. Команда рада, что ты на её стороне.", "Jeder Sprint donnert wie ein Gewitter. Das Team ist froh, dich dabeizuhaben.", "Every dash thunders like a storm. The team is glad you’re on their side."],
      ["Ты мчишься быстрее бури и приносишь вести раньше всех.", "Du rennst schneller als der Sturm und bringst Nachrichten vor allen anderen.", "You run faster than the storm and bring news before anyone else."],
      ["Титан вершин: горы помнят твои шаги.", "Gipfeltitan: Die Berge erinnern sich an deine Schritte.", "Summit titan: the mountains remember your steps."],
      ["Монарх силы. Твоя энергия не иссякает.", "Kraftmonarch. Deine Energie versiegt nie.", "Strength monarch. Your energy never runs out."],
    ],
  },
  creative: {
    about: [
      "Исследования и творчество — магия, которая создаёт то, чего ещё не было.",
      "Forschen und Gestalten ist Magie, die erschafft, was es noch nie gab.",
      "Exploring and creating is magic that makes what never existed before.",
    ],
    steps: [
      ["Ты замечаешь искры идей повсюду: в облаках, камнях и вопросе «почему?».", "Du entdeckst Ideenfunken überall: in Wolken, Steinen und in der Frage «Warum?».", "You find sparks of ideas everywhere: in clouds, stones and the question “why?”."],
      ["Быстрый эскиз — и идея уже живёт на бумаге.", "Eine schnelle Skizze – und die Idee lebt schon auf Papier.", "A quick sketch – and the idea already lives on paper."],
      ["Ты изобретаешь: соединяешь простые вещи так, что получается новое.", "Du erfindest: Du verbindest einfache Dinge so, dass etwas Neues entsteht.", "You invent: you combine simple things into something new."],
      ["Ты ткёшь образы — рисунки, истории и модели, которые хочется разглядывать.", "Du webst Bilder – Zeichnungen, Geschichten und Modelle, die man gern betrachtet.", "You weave images – drawings, stories and models people love to look at."],
      ["Ты проектируешь мечты: большие проекты больше не пугают.", "Du entwirfst Träume: Grosse Projekte machen dir keine Angst mehr.", "You design dreams: big projects no longer scare you."],
      ["Из твоих идей рождаются целые миры со своими правилами.", "Aus deinen Ideen entstehen ganze Welten mit eigenen Regeln.", "Whole worlds with their own rules are born from your ideas."],
      ["Ты лепишь звёзды: твои работы вдохновляют других.", "Du formst Sterne: Deine Werke inspirieren andere.", "You sculpt stars: your work inspires others."],
      ["Монарх творения. Всё, что ты задумал, может стать реальностью.", "Schöpfungsmonarch. Alles, was du dir ausdenkst, kann Wirklichkeit werden.", "Creation monarch. Everything you imagine can become real."],
    ],
  },
  latain: {
    about: [
      "Латынь — язык, на котором тысячелетиями записывали законы, науку и названия звёзд. Кто её знает, узнаёт корни сотен слов в других языках.",
      "Latein ist die Sprache, in der jahrtausendelang Gesetze, Wissenschaft und Sternnamen geschrieben wurden. Wer sie kennt, erkennt die Wurzeln hunderter Wörter in anderen Sprachen.",
      "Latin is the language in which laws, science and star names were written for thousands of years. Whoever knows it sees the roots of hundreds of words in other languages.",
    ],
    steps: [
      ["Ты разбираешь первые слова на древних камнях: aqua, terra, stella.", "Du entzifferst die ersten Wörter auf alten Steinen: aqua, terra, stella.", "You decipher the first words on ancient stones: aqua, terra, stella."],
      ["Надписи на монетах, гербах и фасадах больше не загадка — ты читаешь их как подсказки.", "Inschriften auf Münzen, Wappen und Fassaden sind kein Rätsel mehr – du liest sie wie Hinweise.", "Inscriptions on coins, crests and buildings are no longer riddles – you read them like clues."],
      ["Склонения и спряжения подчиняются тебе: слово меняет форму, а ты всё равно видишь его суть.", "Deklinationen und Konjugationen gehorchen dir: Ein Wort ändert seine Form, und du erkennst trotzdem seinen Kern.", "Declensions and conjugations obey you: a word changes shape, yet you still see its core."],
      ["Тебе доверяют древние кодексы. Ты переводишь короткие тексты и находишь латинские корни в немецком, английском и французском.", "Man vertraut dir alte Kodizes an. Du übersetzt kurze Texte und findest lateinische Wurzeln im Deutschen, Englischen und Französischen.", "Ancient codices are entrusted to you. You translate short texts and find Latin roots in German, English and French."],
      ["Как оратор на форуме, ты разбираешь сложные фразы и объясняешь их другим.", "Wie ein Redner auf dem Forum zerlegst du schwierige Sätze und erklärst sie anderen.", "Like an orator in the Forum, you take apart difficult sentences and explain them to others."],
      ["Цицерон и Цезарь говорят с тобой напрямую — ты читаешь подлинники без словаря.", "Cicero und Caesar sprechen direkt zu dir – du liest Originaltexte ohne Wörterbuch.", "Cicero and Caesar speak to you directly – you read the originals without a dictionary."],
      ["Ты слышишь голос Империи в каждом научном термине и в названии каждого созвездия.", "Du hörst die Stimme des Imperiums in jedem Fachbegriff und im Namen jedes Sternbilds.", "You hear the voice of the Empire in every scientific term and in the name of every constellation."],
      ["Монарх латыни. Древний язык снова живёт — потому что ты на нём думаешь.", "Monarch des Lateins. Die alte Sprache lebt wieder – weil du in ihr denkst.", "Latin monarch. The ancient language lives again – because you think in it."],
    ],
  },
  biology: {
    about: [
      "Биология — наука о живом: от крошечной клетки до целых лесов и океанов. Охотник, который понимает жизнь, видит то, что скрыто от других.",
      "Biologie ist die Wissenschaft vom Leben: von der winzigen Zelle bis zu ganzen Wäldern und Ozeanen. Ein Hunter, der das Leben versteht, sieht, was anderen verborgen bleibt.",
      "Biology is the science of life: from a tiny cell to whole forests and oceans. A hunter who understands life sees what stays hidden from others.",
    ],
    steps: [
      ["Ты замечаешь жизнь повсюду: в капле воды, на листе, под камнем.", "Du entdeckst Leben überall: in einem Wassertropfen, auf einem Blatt, unter einem Stein.", "You notice life everywhere: in a drop of water, on a leaf, under a stone."],
      ["Ты собираешь образцы и описываешь их, как настоящий исследователь природы.", "Du sammelst Proben und beschreibst sie wie ein echter Naturforscher.", "You collect specimens and describe them like a true naturalist."],
      ["Микроскоп открывает тебе тайный мир клеток — крошечных строителей всего живого.", "Das Mikroskop öffnet dir die geheime Welt der Zellen – der winzigen Baumeister allen Lebens.", "The microscope opens the secret world of cells – the tiny builders of all life."],
      ["Ты видишь связи: кто кем питается, кто кому помогает и почему исчезновение одного вида меняет весь лес.", "Du erkennst Zusammenhänge: wer wen frisst, wer wem hilft und warum das Verschwinden einer Art den ganzen Wald verändert.", "You see the connections: who eats whom, who helps whom, and why losing one species changes the whole forest."],
      ["История эволюции раскрывается перед тобой: как за миллионы лет жизнь находила новые формы.", "Die Geschichte der Evolution öffnet sich dir: wie das Leben über Millionen Jahre neue Formen fand.", "The story of evolution opens before you: how life found new forms over millions of years."],
      ["Ты читаешь код жизни — ДНК — и понимаешь, как из него вырастает целый организм.", "Du liest den Code des Lebens – die DNA – und verstehst, wie daraus ein ganzer Organismus wächst.", "You read the code of life – DNA – and understand how a whole organism grows from it."],
      ["Вся биосфера звучит для тебя как единый живой организм.", "Die ganze Biosphäre klingt für dich wie ein einziger lebender Organismus.", "The whole biosphere sounds to you like one single living organism."],
      ["Монарх жизни. Ни одна загадка живой природы не спрячется от тебя.", "Monarch des Lebens. Kein Rätsel der Natur bleibt vor dir verborgen.", "Monarch of life. No mystery of living nature can hide from you."],
    ],
  },
  history: {
    about: [
      "История — карта прошлого. Кто знает, как жили, сражались и изобретали люди до нас, лучше понимает, куда идёт мир.",
      "Geschichte ist die Karte der Vergangenheit. Wer weiss, wie Menschen vor uns lebten, kämpften und erfanden, versteht besser, wohin die Welt geht.",
      "History is the map of the past. Whoever knows how people before us lived, fought and invented understands better where the world is heading.",
    ],
    steps: [
      ["Ты находишь первые артефакты: старые монеты, карты и фотографии хранят свои истории.", "Du findest die ersten Artefakte: Alte Münzen, Karten und Fotos bewahren ihre Geschichten.", "You find your first artifacts: old coins, maps and photos keep their stories."],
      ["Летописи открываются тебе: ты отличаешь Древний Египет от Рима и знаешь, кто строил пирамиды.", "Die Chroniken öffnen sich dir: Du unterscheidest das alte Ägypten von Rom und weisst, wer die Pyramiden baute.", "The chronicles open up: you tell ancient Egypt from Rome and know who built the pyramids."],
      ["Даты выстраиваются в линию времени, и события перестают быть случайными.", "Jahreszahlen reihen sich zu einer Zeitleiste, und Ereignisse sind nicht mehr zufällig.", "Dates line up into a timeline, and events stop being random."],
      ["Ты разбираешься в династиях и правителях: кто кому наследовал и почему падали королевства.", "Du kennst dich mit Dynastien und Herrschern aus: wer wem folgte und warum Königreiche fielen.", "You know your dynasties and rulers: who succeeded whom and why kingdoms fell."],
      ["Как стратег, ты видишь причины и последствия: одна битва или изобретение меняет целую эпоху.", "Wie ein Stratege siehst du Ursachen und Folgen: Eine Schlacht oder Erfindung verändert eine ganze Epoche.", "Like a strategist you see causes and consequences: one battle or invention changes an entire era."],
      ["Архивы империй доверяют тебе свои тайны — ты сравниваешь источники и находишь правду.", "Die Archive der Reiche vertrauen dir ihre Geheimnisse an – du vergleichst Quellen und findest die Wahrheit.", "The archives of empires trust you with their secrets – you compare sources and find the truth."],
      ["Ты стоишь на страже времён: прошлое помогает тебе понимать настоящее.", "Du wachst über die Zeiten: Die Vergangenheit hilft dir, die Gegenwart zu verstehen.", "You stand guard over the ages: the past helps you understand the present."],
      ["Монарх времени. Тысячелетия истории лежат перед тобой, как открытая книга.", "Monarch der Zeit. Jahrtausende der Geschichte liegen vor dir wie ein offenes Buch.", "Monarch of time. Millennia of history lie before you like an open book."],
    ],
  },
};
// What visibly changes on the hero at each rank (matches the layers in atlas.js).
const hero = [
  ["Только что пробуждённый охотник. Сила ещё спит, но Система уже выбрала тебя.", "Ein frisch erwachter Hunter. Die Kraft schläft noch, doch das System hat dich bereits gewählt.", "A freshly awakened hunter. The power still sleeps, but the System has already chosen you."],
  ["Вокруг тебя загорелась первая синяя аура, под ногами светится земля. Гильдии запоминают твоё имя.", "Eine erste blaue Aura umgibt dich, der Boden unter dir leuchtet. Die Gilden merken sich deinen Namen.", "A first blue aura surrounds you and the ground glows beneath you. Guilds begin to remember your name."],
  ["У ног вращается круг рун, вокруг кружат частицы маны.", "Zu deinen Füssen dreht sich ein Runenkreis, Manafunken kreisen um dich.", "A rune circle turns at your feet and mana sparks orbit around you."],
  ["Вокруг портала вращается внешнее кольцо силы. Ты — опытный охотник.", "Um das Portal dreht sich ein äusserer Kraftring. Du bist ein erfahrener Hunter.", "An outer ring of power turns around the portal. You are a seasoned hunter."],
  ["Новый облик элитного охотника: тёмный плащ, серебряные доспехи, сияющий клинок, фиолетовая аура.", "Die neue Gestalt eines Elite-Hunters: dunkler Mantel, silberne Rüstung, leuchtende Klinge, violette Aura.", "The new look of an elite hunter: dark coat, silver armour, shining blade, violet aura."],
  ["Молнии энергии бьют вокруг портала. Немногие достигали такого ранга.", "Energieblitze zucken um das Portal. Nur wenige haben diesen Rang erreicht.", "Energy lightning crackles around the portal. Few have ever reached this rank."],
  ["Облик Повелителя теней: фиолетовые доспехи и корона из энергии.", "Die Gestalt des Schattenherrschers: violette Rüstung und eine Krone aus Energie.", "The look of the shadow lord: violet armour and a crown of energy."],
  ["Монарх теней. Над тобой сияет корона, и твою ауру видно из любого подземелья.", "Schattenmonarch. Über dir leuchtet eine Krone, und deine Aura sieht man aus jedem Dungeon.", "Shadow monarch. A crown shines above you, and your aura is visible from any dungeon."],
];
export const lore = {};
for (const [id, s] of Object.entries(skills)) {
  lore["lore." + id] = s.about;
  s.steps.forEach((v, i) => (lore[`lore.${id}.${R[i]}`] = v));
}
hero.forEach((v, i) => (lore["lore.hero." + R[i]] = v));
Object.assign(lore, {
  nextLook: ["Следующее изменение облика", "Nächste Verwandlung", "Next change of look"],
  lookMax: ["Облик полностью раскрыт", "Gestalt vollständig erwacht", "Look fully awakened"],
});
