/* LuckyDraft — таблица игроков (вкладка «Игроки» в панели).
   Данные хранятся в памяти программы; ниже — стартовые списки:
   1-й и 2-й сезон — из таблицы «Турнир 2 по LuckyDota 2» (листы laki1 и laki2), 3-й сезон — из таблицы игроков 3-го сезона. */
(function () {
  var KEY = 'luckyhud:players:v1';

  var RATINGS = ['<1000', '1–2k', '2–3k', '3–4k', '4–5k', '5–6k', '6000+'];
  var FREQ = ['0 игр', 'почти не играл', '1–2 дн', '3–5 дн', '6–9 дн', '10+ дн'];
  // цвета корзин, как в исходной таблице
  var BASKETS = { 1: '#b6d7a8', 2: '#a4c2f4', 3: '#ffe599', 4: '#f9cb9c', 5: '#f4cccc' };
  var SEASONS = ['1-й сезон', '2-й сезон', '3-й сезон'];

  // игроки 1-го и 2-го сезона (LuckyDraft 1 и 2)
  var OLD = [
      {"nick": "semapsk", "name": "Сёма", "basket": 1, "team": "Шикарные", "season": "1-й сезон"},
      {"nick": "hipeyk", "name": "Максим", "basket": 1, "team": "ВЗЯЛЫ", "season": "1-й сезон"},
      {"nick": "plussyboy", "name": "Марк", "basket": 1, "team": "Душу Капитана", "season": "1-й сезон"},
      {"nick": "Z1GGi.", "name": "Роман", "basket": 1, "team": "РАСКУДРЯВЫЕ", "season": "1-й сезон"},
      {"nick": "morteezy", "name": "Матвей", "basket": 1, "team": "Давай не на очке (ДНО)", "season": "1-й сезон"},
      {"nick": "Travka", "name": "Алексей", "basket": 1, "team": "Риэнтри в трон", "season": "1-й сезон"},
      {"nick": "Dremdanya12", "name": "", "basket": 1, "team": "Фиолетовые воины", "season": "1-й сезон"},
      {"nick": "bubblik02", "name": "Егор", "basket": 1, "team": "untiTLed", "season": "1-й сезон"},
      {"nick": "kids'stuff", "name": "Виталий", "basket": 1, "team": "6betfold", "season": "1-й сезон"},
      {"nick": "Akulagame", "name": "Дамир", "basket": 1, "team": "Sunday dreamers", "season": "1-й сезон"},
      {"nick": "eXpaxion", "name": "Дмитрий", "basket": 1, "team": "INSTASAMEC+4", "season": "1-й сезон"},
      {"nick": "Willzivull", "name": "Дмитрий", "basket": 1, "team": "River Win", "season": "1-й сезон"},
      {"nick": "dealers16", "name": "Александр", "basket": 2, "team": "River Win", "season": "1-й сезон"},
      {"nick": "Shpee69", "name": "Василий", "basket": 2, "team": "Фиолетовые воины", "season": "1-й сезон"},
      {"nick": "Vitamin", "name": "Zhenya", "basket": 2, "team": "Шикарные", "season": "1-й сезон"},
      {"nick": "Dreamwalker228", "name": "Илья", "basket": 2, "team": "Риэнтри в трон", "season": "1-й сезон"},
      {"nick": "Gorglav", "name": "Артем", "basket": 2, "team": "Sunday dreamers", "season": "1-й сезон"},
      {"nick": "Impawned", "name": "Артём", "basket": 2, "team": "6betfold", "season": "1-й сезон"},
      {"nick": "amgisss", "name": "Владимир", "basket": 2, "team": "INSTASAMEC+4", "season": "1-й сезон"},
      {"nick": "Bloom", "name": "Максим", "basket": 2, "team": "Душу Капитана", "season": "1-й сезон"},
      {"nick": "stereopotato", "name": "Рами", "basket": 2, "team": "Давай не на очке (ДНО)", "season": "1-й сезон"},
      {"nick": "Senjugg", "name": "Саша", "basket": 2, "team": "untiTLed", "season": "1-й сезон"},
      {"nick": "nikita_02228", "name": "Никита", "basket": 2, "team": "РАСКУДРЯВЫЕ", "season": "1-й сезон"},
      {"nick": "Aleshka777", "name": "Михаил", "basket": 2, "team": "ВЗЯЛЫ", "season": "1-й сезон"},
      {"nick": "ZDmitryS", "name": "Дмитрий", "basket": 3, "team": "Давай не на очке (ДНО)", "season": "1-й сезон"},
      {"nick": "nn43", "name": "Андрей", "basket": 3, "team": "Фиолетовые воины", "season": "1-й сезон"},
      {"nick": "max.ngt", "name": "Макс", "basket": 3, "team": "untiTLed", "season": "1-й сезон"},
      {"nick": "Ragarchi", "name": "Артур", "basket": 3, "team": "Душу Капитана", "season": "1-й сезон"},
      {"nick": "DimasKaskader", "name": "Дмитрий", "basket": 3, "team": "ВЗЯЛЫ", "season": "1-й сезон"},
      {"nick": "dontCry", "name": "Ромуальд", "basket": 3, "team": "6betfold", "season": "1-й сезон"},
      {"nick": "Ksv_igor", "name": "Игорь", "basket": 3, "team": "Риэнтри в трон", "season": "1-й сезон"},
      {"nick": "Sacrisfoll", "name": "Антон", "basket": 3, "team": "River Win", "season": "1-й сезон"},
      {"nick": "Alister307", "name": "Алмаз", "basket": 3, "team": "Sunday dreamers", "season": "1-й сезон"},
      {"nick": "ZhuravelVane4ka", "name": "Иван", "basket": 3, "team": "INSTASAMEC+4", "season": "1-й сезон"},
      {"nick": "alazarus2013", "name": "Александр", "basket": 3, "team": "Шикарные", "season": "1-й сезон"},
      {"nick": "Mo3g0ff", "name": "Александр", "basket": 3, "team": "РАСКУДРЯВЫЕ", "season": "1-й сезон"},
      {"nick": "Meverik1988", "name": "Артём", "basket": 4, "team": "Душу Капитана", "season": "1-й сезон"},
      {"nick": "Shemowna", "name": "Олег", "basket": 4, "team": "РАСКУДРЯВЫЕ", "season": "1-й сезон"},
      {"nick": "dkelmeter", "name": "Денис", "basket": 4, "team": "Риэнтри в трон", "season": "1-й сезон"},
      {"nick": "MinkoAlex", "name": "Леша", "basket": 4, "team": "ВЗЯЛЫ", "season": "1-й сезон"},
      {"nick": "Sladkihsnov", "name": "Никита", "basket": 4, "team": "INSTASAMEC+4", "season": "1-й сезон"},
      {"nick": "Elviss", "name": "Влад", "basket": 4, "team": "untiTLed", "season": "1-й сезон"},
      {"nick": "Spectral34", "name": "Антон", "basket": 4, "team": "6betfold", "season": "1-й сезон"},
      {"nick": "dub", "name": "Дима", "basket": 4, "team": "Шикарные", "season": "1-й сезон"},
      {"nick": "Whitedagleki", "name": "Марат", "basket": 4, "team": "Фиолетовые воины", "season": "1-й сезон"},
      {"nick": "Flimson", "name": "Данил", "basket": 4, "team": "Sunday dreamers", "season": "1-й сезон"},
      {"nick": "chuchukat", "name": "Ваня", "basket": 4, "team": "Давай не на очке (ДНО)", "season": "1-й сезон"},
      {"nick": "Kimbell", "name": "Никита", "basket": 4, "team": "River Win", "season": "1-й сезон"},
      {"nick": "Vartanin", "name": "Иван", "basket": 5, "team": "Шикарные", "season": "1-й сезон"},
      {"nick": "Nike646", "name": "Николай", "basket": 5, "team": "ВЗЯЛЫ", "season": "1-й сезон"},
      {"nick": "UZUN", "name": "Сергей", "basket": 5, "team": "untiTLed", "season": "1-й сезон"},
      {"nick": "Fiat", "name": "Алексей", "basket": 5, "team": "РАСКУДРЯВЫЕ", "season": "1-й сезон"},
      {"nick": "Avrora", "name": "Павел", "basket": 5, "team": "Душу Капитана", "season": "1-й сезон"},
      {"nick": "RimskiyTV", "name": "Рим", "basket": 5, "team": "River Win", "season": "1-й сезон"},
      {"nick": "burmistrov", "name": "Ваня", "basket": 5, "team": "Фиолетовые воины", "season": "1-й сезон"},
      {"nick": "Fundan", "name": "Данила", "basket": 5, "team": "6betfold", "season": "1-й сезон"},
      {"nick": "Lucky Sunday", "name": "Николай", "basket": 5, "team": "Sunday dreamers", "season": "1-й сезон"},
      {"nick": "rgosling", "name": "Дима", "basket": 5, "team": "Риэнтри в трон", "season": "1-й сезон"},
      {"nick": "Specter93", "name": "Валерий", "basket": 5, "team": "Давай не на очке (ДНО)", "season": "1-й сезон"},
      {"nick": "Bombazota13", "name": "Игорь", "basket": 5, "team": "INSTASAMEC+4", "season": "1-й сезон"},
      {"nick": "Plussyboy", "name": "", "basket": 1, "peak": "6000+", "cur": "6000+", "freq": "3–5 дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "Z1GGi.", "name": "", "basket": 1, "peak": "6000+", "cur": "6000+", "freq": "3–5 дн", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "vad1k13", "name": "", "basket": 3, "peak": "6000+", "cur": "2–3k", "freq": "0 игр", "note": "психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "Stereopotato", "name": "", "basket": 1, "peak": "5–6k", "cur": "4–5k", "freq": "6–9 дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "Rastern001", "name": "", "basket": 3, "peak": "5–6k", "cur": "2–3k", "freq": "почти не играл", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "Willzivull", "name": "", "basket": 1, "peak": "5–6k", "cur": "4–5k", "freq": "3–5 дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "Osint", "name": "Данил", "basket": 1, "peak": "5–6k", "cur": "4–5k", "freq": "10+ дн", "note": "психологический ММР: 6000-8000", "season": "2-й сезон"},
      {"nick": "amrvmrk", "name": "", "basket": 2, "peak": "5–6k", "cur": "4–5k", "freq": "10+ дн", "note": "психологический ММР: 5000-6000", "season": "2-й сезон"},
      {"nick": "ranynight", "name": "", "basket": 3, "peak": "5–6k", "cur": "3–4k", "freq": "почти не играл", "note": "психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "Lorden", "name": "", "basket": 2, "peak": "5–6k", "cur": "3–4k", "freq": "3–5 дн", "note": "психологический ММР: 5000-6000", "season": "2-й сезон"},
      {"nick": "Ksv_Igor", "name": "", "basket": 2, "peak": "4–5k", "cur": "3–4k", "freq": "6–9 дн", "note": "психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "totodoo", "name": "", "basket": 1, "peak": "4–5k", "cur": "6000+", "freq": "6–9 дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "Dreamwalker228", "name": "", "basket": 1, "peak": "4–5k", "cur": "4–5k", "freq": "10+ дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "Munez", "name": "", "basket": 2, "peak": "4–5k", "cur": "3–4k", "freq": "10+ дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "kids'stuff", "name": "Виталий", "basket": 3, "peak": "4–5k", "cur": "2–3k", "freq": "почти не играл", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "freakyseal", "name": "", "basket": 4, "peak": "4–5k", "cur": "3–4k", "freq": "почти не играл", "note": "психологический ММР: 2000-3000", "season": "2-й сезон"},
      {"nick": "Flimson", "name": "", "basket": 2, "peak": "4–5k", "cur": "3–4k", "freq": "6–9 дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "Dealers16", "name": "", "basket": 2, "peak": "4–5k", "cur": "3–4k", "freq": "10+ дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "voyag33", "name": "", "basket": 2, "peak": "3–4k", "cur": "3–4k", "freq": "10+ дн", "note": "психологический ММР: 4000-5000", "season": "2-й сезон"},
      {"nick": "k`dlucky", "name": "", "basket": 4, "peak": "3–4k", "cur": "<1000", "freq": "0 игр", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "dkelmeter", "name": "", "basket": 4, "peak": "3–4k", "cur": "3–4k", "freq": "1–2 дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "Cranchul", "name": "", "basket": 3, "peak": "3–4k", "cur": "<1000", "freq": "6–9 дн", "note": "психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "pudgenaminimalkah", "name": "", "basket": 4, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "Don't cry", "name": "", "basket": 3, "peak": "3–4k", "cur": "2–3k", "freq": "6–9 дн", "note": "психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "UZUN", "name": "", "basket": 3, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "note": "психологический ММР: 5000-6000", "season": "2-й сезон"},
      {"nick": "Oboe1231", "name": "Никита", "basket": 5, "peak": "2–3k", "cur": "<1000", "freq": "3–5 дн", "note": "психологический ММР: 2000-3000", "season": "2-й сезон"},
      {"nick": "mo3g0ff", "name": "", "basket": 4, "peak": "2–3k", "cur": "2–3k", "freq": "3–5 дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "burmistrov", "name": "", "basket": 5, "peak": "2–3k", "cur": "<1000", "freq": "0 игр", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "ssppeeddoo", "name": "", "basket": 4, "peak": "1–2k", "cur": "1–2k", "freq": "3–5 дн", "note": "психологический ММР: 10к+", "season": "2-й сезон"},
      {"nick": "sogoodsoul", "name": "Ваня", "basket": 5, "peak": "1–2k", "cur": "<1000", "freq": "3–5 дн", "note": "психологический ММР: 1000-2000", "season": "2-й сезон"},
      {"nick": "Fiat", "name": "", "basket": 5, "peak": "1–2k", "cur": "<1000", "freq": "почти не играл", "note": "психологический ММР: 6000-8000", "season": "2-й сезон"},
      {"nick": "Elviss", "name": "", "basket": 4, "peak": "1–2k", "cur": "1–2k", "freq": "6–9 дн", "note": "психологический ММР: 1000-2000", "season": "2-й сезон"},
      {"nick": "Luckyunity", "name": "", "basket": 5, "peak": "<1000", "cur": "<1000", "freq": "0 игр", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "Meverik1988", "name": "", "basket": 5, "peak": "<1000", "cur": "<1000", "freq": "3–5 дн", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "SolzOne1", "name": "", "basket": 5, "peak": "<1000", "cur": "<1000", "freq": "0 игр", "note": "психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "Aleshka777", "name": "", "basket": 0, "peak": "3–4k", "cur": "2–3k", "freq": "0 игр", "note": "замена; психологический ММР: 3000-4000", "season": "2-й сезон"},
      {"nick": "Fendr0n", "name": "", "basket": 0, "peak": "6000+", "cur": "1–2k", "freq": "почти не играл", "note": "замена; психологический ММР: <1000", "season": "2-й сезон"},
      {"nick": "bydlocefal", "name": "", "basket": 0, "peak": "5–6k", "cur": "3–4k", "freq": "1–2 дн", "note": "замена; психологический ММР: 2000-3000", "season": "2-й сезон"},
      {"nick": "arteman", "name": "", "basket": 0, "peak": "1–2k", "cur": "1–2k", "freq": "3–5 дн", "note": "замена; психологический ММР: 1000-2000", "season": "2-й сезон"}
  ];
  // игроки 3-го сезона
  var CUR = [
      {"nick": "Z1GGi.", "basket": 1, "team": "5-procentov", "cap": true, "peak": "6000+", "cur": "6000+", "freq": "3–5 дн", "hours": "?", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "semapsk", "basket": 1, "team": "tern-protektor", "cap": true, "peak": "6000+", "cur": "6000+", "freq": "1–2 дн", "hours": "16", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "ToToDOo", "basket": 1, "team": "vyklyuchili-dagger", "cap": false, "peak": "5–6k", "cur": "5–6k", "freq": "6–9 дн", "hours": "7", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Fendr0n", "basket": 1, "team": "za-hudi-i-dvor", "cap": true, "peak": "6000+", "cur": "2–3k", "freq": "почти не играл", "hours": "12", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "klasny1", "basket": 1, "team": "smert-baibek", "cap": false, "peak": "5–6k", "cur": "4–5k", "freq": "6–9 дн", "hours": "6.5", "fb": "1", "fbTo": "RobEraman", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "bydlocefal", "basket": 1, "team": "komanda", "cap": true, "peak": "5–6k", "cur": "4–5k", "freq": "10+ дн", "hours": "11.3", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "BillyDean", "basket": 1, "team": "blizkie-fiata", "cap": false, "peak": "5–6k", "cur": "4–5k", "freq": "10+ дн", "hours": "5.5", "fb": "1", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Dreamwalker228", "basket": 1, "team": "spirt-team", "cap": false, "peak": "4–5k", "cur": "4–5k", "freq": "10+ дн", "hours": "4.3", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "savage616", "basket": 2, "team": "tern-protektor", "cap": false, "peak": "4–5k", "cur": "4–5k", "freq": "10+ дн", "hours": "4.6", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "dealers16", "basket": 2, "team": "vyklyuchili-dagger", "cap": true, "peak": "4–5k", "cur": "4–5k", "freq": "10+ дн", "hours": "8", "fb": "1", "fbTo": "Artem Yakovlev", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "UZUN", "basket": 2, "team": "za-hudi-i-dvor", "cap": false, "peak": "4–5k", "cur": "4–5k", "freq": "10+ дн", "hours": "4.5", "fb": "2", "fbTo": "kidsstuff", "dk": "", "dkTo": "", "ramp": "1", "season": "3-й сезон"},
      {"nick": "Flimson", "basket": 2, "team": "spirt-team", "cap": true, "peak": "4–5k", "cur": "4–5k", "freq": "6–9 дн", "hours": "2.5", "fb": "1", "fbTo": "", "dk": "1", "dkTo": "фиата сын, бухгалтер фиата", "ramp": "", "season": "3-й сезон"},
      {"nick": "T0bik", "basket": 2, "team": "5-procentov", "cap": false, "peak": "5–6k", "cur": "3–4k", "freq": "почти не играл", "hours": "2.8", "fb": "1", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Lorden", "basket": 2, "team": "blizkie-fiata", "cap": false, "peak": "5–6k", "cur": "3–4k", "freq": "10+ дн", "hours": "13.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "omg_lu", "basket": 2, "team": "komanda", "cap": false, "peak": "4–5k", "cur": "4–5k", "freq": "1–2 дн", "hours": "5", "fb": "1", "fbTo": "Maxuwa", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Munez", "basket": 2, "team": "smert-baibek", "cap": false, "peak": "4–5k", "cur": "3–4k", "freq": "10+ дн", "hours": "8.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Maxuwa", "basket": 3, "team": "smert-baibek", "cap": true, "peak": "4–5k", "cur": "4–5k", "freq": "3–5 дн", "hours": "13", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "nikita_02228", "basket": 3, "team": "spirt-team", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "10+ дн", "hours": "6", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Stas", "basket": 3, "team": "5-procentov", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "10+ дн", "hours": "3.1", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "RobEraman", "basket": 3, "team": "komanda", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "10+ дн", "hours": "8.7", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "kapatych", "basket": 3, "team": "vyklyuchili-dagger", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "hours": "5", "fb": "1", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "askeat", "basket": 3, "team": "za-hudi-i-dvor", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "hours": "7.1", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "dantesina", "basket": 3, "team": "tern-protektor", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "hours": "7.3", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Texnolog204", "basket": 3, "team": "blizkie-fiata", "cap": true, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "hours": "6", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "DontCry", "basket": 4, "team": "blizkie-fiata", "cap": false, "peak": "4–5k", "cur": "3–4k", "freq": "3–5 дн", "hours": "8", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "dota2vspoker", "basket": 4, "team": "spirt-team", "cap": false, "peak": "4–5k", "cur": "2–3k", "freq": "0 игр", "hours": "10.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Albert1", "basket": 4, "team": "vyklyuchili-dagger", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "hours": "5.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "BrashFighter", "basket": 4, "team": "za-hudi-i-dvor", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "3–5 дн", "hours": "6.6", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Artem Yakovlev", "basket": 4, "team": "komanda", "cap": false, "peak": "3–4k", "cur": "3–4k", "freq": "почти не играл", "hours": "6.4", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "kidsstuff", "basket": 4, "team": "tern-protektor", "cap": false, "peak": "3–4k", "cur": "2–3k", "freq": "почти не играл", "hours": "5.6", "fb": "1", "fbTo": "askeat", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Mo3g0ff", "basket": 4, "team": "5-procentov", "cap": false, "peak": "2–3k", "cur": "2–3k", "freq": "6–9 дн", "hours": "?", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Elviss", "basket": 4, "team": "smert-baibek", "cap": false, "peak": "2–3k", "cur": "2–3k", "freq": "6–9 дн", "hours": "?", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "prosexionist1", "basket": 5, "team": "komanda", "cap": false, "peak": "2–3k", "cur": "1–2k", "freq": "почти не играл", "hours": "0.7", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "dEd", "basket": 5, "team": "blizkie-fiata", "cap": false, "peak": "2–3k", "cur": "<1000", "freq": "0 игр", "hours": "1.4", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "ssppeeddoo", "basket": 5, "team": "za-hudi-i-dvor", "cap": false, "peak": "1–2k", "cur": "1–2k", "freq": "1–2 дн", "hours": "7.4", "fb": "1", "fbTo": "BillyDean", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Fiat", "basket": 5, "team": "vyklyuchili-dagger", "cap": false, "peak": "1–2k", "cur": "<1000", "freq": "1–2 дн", "hours": "?", "fb": "1", "fbTo": "Mo3g0ff", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "burmistrov", "basket": 5, "team": "tern-protektor", "cap": false, "peak": "1–2k", "cur": "<1000", "freq": "почти не играл", "hours": "2.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Meverik1988", "basket": 5, "team": "5-procentov", "cap": false, "peak": "<1000", "cur": "<1000", "freq": "1–2 дн", "hours": "0.5", "fb": "", "fbTo": "", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "Cranchul", "basket": 5, "team": "spirt-team", "cap": false, "peak": "4–5k", "cur": "<1000", "freq": "почти не играл", "hours": "9", "fb": "1", "fbTo": "крёстный фиата", "dk": "", "dkTo": "", "ramp": "", "season": "3-й сезон"},
      {"nick": "LeBroHbKA", "basket": 5, "team": "smert-baibek", "cap": false, "peak": "4–5k", "cur": "<1000", "freq": "0 игр", "hours": "5.6", "fb": "2", "fbTo": "Stas, Meverik1988", "dk": "1", "dkTo": "Stas, Mo3g0ff", "ramp": "", "season": "3-й сезон"}
  ];

  // составы команд LuckyDraft 2 (по картинке сетки) — проставляем команду и кэпа игрокам 2-го сезона
  var LD2_ROSTER = [{"nick": "Willzivull", "name": "", "team": "[4-Max]", "cap": false, "sub": false}, {"nick": "Dealers16", "name": "", "team": "[4-Max]", "cap": false, "sub": true}, {"nick": "UZUN", "name": "", "team": "[4-Max]", "cap": false, "sub": false}, {"nick": "dkelmeter", "name": "", "team": "[4-Max]", "cap": true, "sub": false}, {"nick": "Luckyunity", "name": "", "team": "[4-Max]", "cap": false, "sub": false}, {"nick": "Plussyboy", "name": "", "team": "VirtusSbrod", "cap": false, "sub": false}, {"nick": "voyag33", "name": "", "team": "VirtusSbrod", "cap": false, "sub": false}, {"nick": "Don't cry", "name": "", "team": "VirtusSbrod", "cap": false, "sub": false}, {"nick": "k'dlucky", "name": "", "team": "VirtusSbrod", "cap": false, "sub": false}, {"nick": "Meverik1988", "name": "", "team": "VirtusSbrod", "cap": true, "sub": false}, {"nick": "Dealers16", "name": "", "team": "Team of Hearts", "cap": true, "sub": false}, {"nick": "Cranchul", "name": "", "team": "Team of Hearts", "cap": false, "sub": false}, {"nick": "ssppeeddoo", "name": "", "team": "Team of Hearts", "cap": false, "sub": false}, {"nick": "nikita_02228", "name": "", "team": "Team of Hearts", "cap": false, "sub": false}, {"nick": "SolzOne1", "name": "", "team": "Team of Hearts", "cap": false, "sub": false}, {"nick": "totodoo", "name": "", "team": "BountY HunterS", "cap": false, "sub": false}, {"nick": "Ksv_Igor", "name": "", "team": "BountY HunterS", "cap": false, "sub": false}, {"nick": "kids'stuff", "name": "Виталий", "team": "BountY HunterS", "cap": false, "sub": false}, {"nick": "Elviss", "name": "", "team": "BountY HunterS", "cap": true, "sub": false}, {"nick": "sogoodsoul", "name": "Ваня", "team": "BountY HunterS", "cap": false, "sub": false}, {"nick": "Stereopotato", "name": "", "team": "Первый Поцелуй Папича", "cap": true, "sub": false}, {"nick": "Lorden", "name": "", "team": "Первый Поцелуй Папича", "cap": false, "sub": false}, {"nick": "Rastern001", "name": "", "team": "Первый Поцелуй Папича", "cap": false, "sub": false}, {"nick": "freakyseal", "name": "", "team": "Первый Поцелуй Папича", "cap": false, "sub": false}, {"nick": "Fiat", "name": "", "team": "Первый Поцелуй Папича", "cap": false, "sub": false}, {"nick": "Dreamwalker228", "name": "", "team": "SkiLOzAWri", "cap": true, "sub": false}, {"nick": "Flimson", "name": "", "team": "SkiLOzAWri", "cap": false, "sub": false}, {"nick": "ranynight", "name": "", "team": "SkiLOzAWri", "cap": false, "sub": false}, {"nick": "PuDGE NA MinImaLkaH", "name": "", "team": "SkiLOzAWri", "cap": false, "sub": false}, {"nick": "Oboe1231", "name": "Никита", "team": "SkiLOzAWri", "cap": false, "sub": false}, {"nick": "Z1GGi.", "name": "", "team": "spaceKO", "cap": true, "sub": false}, {"nick": "Munez", "name": "", "team": "spaceKO", "cap": false, "sub": false}, {"nick": "vad1k13", "name": "", "team": "spaceKO", "cap": false, "sub": false}, {"nick": "mo3g0ff", "name": "", "team": "spaceKO", "cap": false, "sub": false}, {"nick": "burmistrov", "name": "", "team": "spaceKO", "cap": false, "sub": false}];
  function applyLd2(players) {
    LD2_ROSTER.forEach(function (r) {
      if (r.sub) return;
      var k = key(r.nick), p = null;
      for (var i = 0; i < players.length; i++) if (players[i].season === '2-й сезон' && key(players[i].nick) === k) { p = players[i]; break; }
      if (!p) { p = cleanPlayer({ nick: r.nick, name: r.name, season: '2-й сезон', note: 'нет в анкете регистрации' }); players.push(p); }
      if (!p.team) p.team = r.team;
      if (r.cap) p.cap = true;
      if (r.name && !p.name) p.name = r.name;
    });
    LD2_ROSTER.forEach(function (r) {
      if (!r.sub) return;
      players.forEach(function (p) {
        if (p.season === '2-й сезон' && key(p.nick) === key(r.nick) && p.note.indexOf('замена в') < 0)
          p.note = (p.note ? p.note + '; ' : '') + 'замена в ' + r.team;
      });
    });
    return players;
  }


  // ---- 1-й сезон: анкеты регистрации и капитаны (таблица «Турнир по LuckyDota · Ответы», сентябрь 2023) ----
  var S1_FORM = [{"nick": "dkelmeter", "peak": "4–5k", "cur": "<1000", "freq": "почти не играл", "psych": "10к+", "pos": "1, 3, 4, 5", "steam": "пятёркин"}, {"nick": "dontCry", "peak": "3–4k", "cur": "2–3k", "freq": "3–5 дн", "psych": "4000-5000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "don'tCry"}, {"nick": "kids'stuff", "peak": "5–6k", "cur": "3–4k", "freq": "6–9 дн", "psych": "5000-6000", "pos": "3, 4", "steam": "k1ds`stuff"}, {"nick": "Nike646", "peak": "<1000", "cur": "<1000", "freq": "почти не играл", "psych": "<1000", "pos": "4, 5", "steam": "nnomiro"}, {"nick": "nikita_02228", "peak": "3–4k", "cur": "2–3k", "freq": "10+ дн", "psych": "2000-3000", "pos": "3, 4, 5", "steam": "nikita31415926"}, {"nick": "nn43", "peak": "2–3k", "cur": "2–3k", "freq": "6–9 дн", "psych": "3000-4000", "pos": "1, 3", "steam": "dontworryp"}, {"nick": "rgosling", "peak": "2–3k", "cur": "1–2k", "freq": "1–2 дн", "psych": "1000-2000", "pos": "1, 2 (мид), 3, 4", "steam": "profitpl71"}, {"nick": "RimskiyTV", "peak": "2–3k", "cur": "<1000", "freq": "почти не играл", "psych": "10к+", "pos": "1, 3, 5", "steam": "Rimskiy"}, {"nick": "Specter93", "peak": "2–3k", "cur": "1–2k", "freq": "3–5 дн", "psych": "5000-6000", "pos": "3, 4", "steam": "Водный"}, {"nick": "Whitedagleki", "peak": "4–5k", "cur": "1–2k", "freq": "6–9 дн", "psych": "10к+", "pos": "1, 2 (мид), 3", "steam": "кефтеме"}, {"nick": "Yato", "peak": "4–5k", "cur": "3–4k", "freq": "10+ дн", "psych": "10к+", "pos": "1, 2 (мид), 4", "steam": "Geass雪音"}, {"nick": "bubblik02", "peak": "5–6k", "cur": "4–5k", "freq": "3–5 дн", "psych": "4000-5000", "pos": "1, 2 (мид)", "steam": "yop"}, {"nick": "Dremdanya12", "peak": "6000+", "cur": "4–5k", "freq": "3–5 дн", "psych": "3000-4000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "Парень с вокзала"}, {"nick": "eXpaxion", "peak": "4–5k", "cur": "3–4k", "freq": "6–9 дн", "psych": "4000-5000", "pos": "1, 3", "steam": "Tbword "}, {"nick": "Gorglav", "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "psych": "3000-4000", "pos": "4, 5", "steam": ""}, {"nick": "Ksv_igor", "peak": "3–4k", "cur": "2–3k", "freq": "3–5 дн", "psych": "4000-5000", "pos": "1, 2 (мид), 3", "steam": "c3.Splash"}, {"nick": "Munez", "peak": "4–5k", "cur": "3–4k", "freq": "3–5 дн", "psych": "10к+", "pos": "1, 2 (мид), 3, 4", "steam": "ar"}, {"nick": "Sacrisfoll", "peak": "3–4k", "cur": "2–3k", "freq": "6–9 дн", "psych": "3000-4000", "pos": "4, 5", "steam": "Sacrisfoll"}, {"nick": "Shpee69", "peak": "4–5k", "cur": "2–3k", "freq": "3–5 дн", "psych": "2000-3000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "Pussay Patrol"}, {"nick": "Travka", "peak": "6000+", "cur": "4–5k", "freq": "6–9 дн", "psych": "5000-6000", "pos": "1, 3, 4, 5", "steam": "Travkaaaaaa"}, {"nick": "Willzivull", "peak": "4–5k", "cur": "3–4k", "freq": "10+ дн", "psych": "10к+", "pos": "1, 2 (мид)", "steam": "Willzivull"}, {"nick": "Z1GGi.", "peak": "5–6k", "cur": "5–6k", "freq": "6–9 дн", "psych": "<1000", "pos": "1, 4, 5", "steam": "Z1GGi. , если нужна ссылка то s.com/id/romapetelitsky"}, {"nick": "Bombazota13", "peak": "1–2k", "cur": "<1000", "freq": "0 игр", "psych": "5000-6000", "pos": "1, 3, 4", "steam": "Нету ещё "}, {"nick": "Avrora", "peak": "2–3k", "cur": "<1000", "freq": "0 игр", "psych": "<1000", "pos": "4, 5", "steam": "avrora_sp"}, {"nick": "burmistrov", "peak": "3–4k", "cur": "<1000", "freq": "0 игр", "psych": "<1000", "pos": "3, 4, 5", "steam": "burmi"}, {"nick": "Dreamwalker228", "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "psych": "10к+", "pos": "1, 2 (мид), 4", "steam": "https://steamcommunity.com/profiles/76561198840254431/"}, {"nick": "Spectral34", "peak": "3–4k", "cur": "1–2k", "freq": "почти не играл", "psych": "<1000", "pos": "4, 5", "steam": "FranzShubert"}, {"nick": "Akulagame", "peak": "5–6k", "cur": "3–4k", "freq": "3–5 дн", "psych": "4000-5000", "pos": 3.0, "steam": "Akulagame"}, {"nick": "Alister307", "peak": "4–5k", "cur": "2–3k", "freq": "почти не играл", "psych": "1000-2000", "pos": "3, 4", "steam": "В мертвых найках "}, {"nick": "amgisss", "peak": "5–6k", "cur": "3–4k", "freq": "почти не играл", "psych": "4000-5000", "pos": "4, 5", "steam": "amGis (account morsik200)"}, {"nick": "DimasKaskader", "peak": "3–4k", "cur": "2–3k", "freq": "почти не играл", "psych": "3000-4000", "pos": "1, 3, 5", "steam": "Uku Shu"}, {"nick": "dub", "peak": "3–4k", "cur": "1–2k", "freq": "1–2 дн", "psych": "8000-10000", "pos": "1, 3", "steam": "dima_dub"}, {"nick": "Fiat", "peak": "1–2k", "cur": "<1000", "freq": "1–2 дн", "psych": "3000-4000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "играю"}, {"nick": "hipeyk", "peak": "6000+", "cur": "5–6k", "freq": "6–9 дн", "psych": "5000-6000", "pos": "1, 3, 4", "steam": "наррикк"}, {"nick": "Impawned", "peak": "3–4k", "cur": "3–4k", "freq": "6–9 дн", "psych": "4000-5000", "pos": "1, 4, 5", "steam": "1ZZOTTO"}, {"nick": "Shemowna", "peak": "4–5k", "cur": "<1000", "freq": "0 игр", "psych": "10к+", "pos": "1, 2 (мид), 3, 4, 5", "steam": "chaos"}, {"nick": "Sladkihsnov", "peak": "2–3k", "cur": "1–2k", "freq": "3–5 дн", "psych": "3000-4000", "pos": "1, 2 (мид), 3, 4, 5", "steam": ""}, {"nick": "Vartanin", "peak": "<1000", "cur": "<1000", "freq": "0 игр", "psych": "10к+", "pos": "1, 2 (мид), 3, 4, 5", "steam": "https://steamcommunity.com/id/vartanin/"}, {"nick": "Aleshka777", "peak": "4–5k", "cur": "2–3k", "freq": "10+ дн", "psych": "4000-5000", "pos": "2 (мид), 3", "steam": "Ayeshka"}, {"nick": "Bloom", "peak": "4–5k", "cur": "3–4k", "freq": "3–5 дн", "psych": "4000-5000", "pos": "3, 4, 5", "steam": "Bloom"}, {"nick": "chuchukat", "peak": "2–3k", "cur": "2–3k", "freq": "3–5 дн", "psych": "3000-4000", "pos": "1, 2 (мид), 3", "steam": "chuchuka"}, {"nick": "dealers16", "peak": "3–4k", "cur": "2–3k", "freq": "6–9 дн", "psych": "3000-4000", "pos": "1, 2 (мид), 4", "steam": "カリーナ"}, {"nick": "Elviss", "peak": "2–3k", "cur": "1–2k", "freq": "6–9 дн", "psych": "2000-3000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "Elviss"}, {"nick": "Flimson", "peak": "4–5k", "cur": "1–2k", "freq": "10+ дн", "psych": "3000-4000", "pos": "3, 4", "steam": "Flimson"}, {"nick": "Fundan", "peak": "1–2k", "cur": "1–2k", "freq": "0 игр", "psych": "<1000", "pos": "3, 4", "steam": "vseianagibchik"}, {"nick": "LeBroHbKA", "peak": "5–6k", "cur": "2–3k", "freq": "0 игр", "psych": "4000-5000", "pos": "3, 4, 5", "steam": "Lebrohbka"}, {"nick": "Lucky Sunday", "peak": "2–3k", "cur": "1–2k", "freq": "почти не играл", "psych": "1000-2000", "pos": "1, 2 (мид)", "steam": "₯₰๛ℓ"}, {"nick": "max.ngt", "peak": "3–4k", "cur": "2–3k", "freq": "0 игр", "psych": "10к+", "pos": "3, 5", "steam": "max.ngt"}, {"nick": "Meverik1988", "peak": "<1000", "cur": "<1000", "freq": "6–9 дн", "psych": "<1000", "pos": "1, 3, 4, 5", "steam": "Meverik1988"}, {"nick": "MinkoAlex", "peak": "1–2k", "cur": "1–2k", "freq": "10+ дн", "psych": "1000-2000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "10 лет на 2к"}, {"nick": "Mo3g0ff", "peak": "3–4k", "cur": "2–3k", "freq": "3–5 дн", "psych": "10к+", "pos": "1, 3, 4, 5", "steam": "mo3g0ff"}, {"nick": "morteezy", "peak": "5–6k", "cur": "5–6k", "freq": "6–9 дн", "psych": "<1000", "pos": "1, 3, 4", "steam": "https://steamcommunity.com/profiles/76561198070583745/  (morteezy)"}, {"nick": "Ragarchi", "peak": "3–4k", "cur": "2–3k", "freq": "0 игр", "psych": "2000-3000", "pos": "1, 2 (мид), 3, 4, 5", "steam": "Голень модень"}, {"nick": "semapsk", "peak": "6000+", "cur": "6000+", "freq": "6–9 дн", "psych": "<1000", "pos": "1, 2 (мид), 3", "steam": "Нолов"}, {"nick": "stereopotato", "peak": "4–5k", "cur": "3–4k", "freq": "6–9 дн", "psych": "<1000", "pos": "2 (мид), 3, 4", "steam": "сiпаю лiн)"}, {"nick": "UZUN", "peak": "1–2k", "cur": "<1000", "freq": "почти не играл", "psych": "3000-4000", "pos": "1, 2 (мид)", "steam": "UZUN"}, {"nick": "Vitamin", "peak": "3–4k", "cur": "3–4k", "freq": "1–2 дн", "psych": "1000-2000", "pos": "3, 4, 5", "steam": "VITAMIN"}, {"nick": "ZDmitryS", "peak": "2–3k", "cur": "2–3k", "freq": "3–5 дн", "psych": "2000-3000", "pos": "4, 5", "steam": "zdmis"}, {"nick": "ZhuravelVane4ka", "peak": "3–4k", "cur": "3–4k", "freq": "0 игр", "psych": "3000-4000", "pos": "1, 2 (мид), 3, 5", "steam": "anaspe"}, {"nick": "alazarus2013", "peak": "3–4k", "cur": "2–3k", "freq": "6–9 дн", "psych": "3000-4000", "pos": "3, 4, 5", "steam": "Alazarus"}, {"nick": "Kimbell", "peak": "1–2k", "cur": "<1000", "freq": "почти не играл", "psych": "<1000", "pos": "1, 3", "steam": ""}, {"nick": "Senjugg", "peak": "4–5k", "cur": "3–4k", "freq": "1–2 дн", "psych": "3000-4000", "pos": "2 (мид), 3", "steam": "Senju Hashirama"}, {"nick": "plussyboy", "peak": "6000+", "cur": "5–6k", "freq": "почти не играл", "psych": "10к+", "pos": "3, 4", "steam": "Ellinois"}];
  var S1_CAPS = ["Dremdanya12", "dkelmeter", "Bombazota13", "Bloom", "Elviss", "ZDmitryS", "Fundan", "Z1GGi.", "Akulagame", "dealers16", "hipeyk", "semapsk"];
  function applyS1(players) {
    var byKey = {};
    players.forEach(function (p) { if (p.season === '1-й сезон') byKey[key(p.nick)] = p; });
    S1_FORM.forEach(function (f) {
      var p = byKey[key(f.nick)];
      if (!p) { p = cleanPlayer({ nick: f.nick, season: '1-й сезон', note: 'в анкете есть, в составах команд нет' }); players.push(p); byKey[key(f.nick)] = p; }
      if (!p.peak) p.peak = f.peak;
      if (!p.cur) p.cur = f.cur;
      if (!p.freq) p.freq = f.freq;
      var add = [];
      if (f.psych) add.push('психологический ММР: ' + f.psych);
      if (f.pos) add.push('позиции: ' + f.pos);
      if (f.steam) add.push('steam: ' + f.steam);
      add.forEach(function (x) { if (p.note.indexOf(x) < 0) p.note = (p.note ? p.note + '; ' : '') + x; });
    });
    S1_CAPS.forEach(function (n) { var p = byKey[key(n)]; if (p) p.cap = true; });
    players.forEach(function (p) { if (p.season === '1-й сезон' && p.team === 'Душу Капитана') p.team = 'Road to MVP'; });
    return players;
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var seq = 0;
  function newId() { return 'p' + Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 5); }

  var FIELDS = ['nick', 'name', 'basket', 'team', 'cap', 'peak', 'cur', 'freq', 'hours', 'fb', 'fbTo', 'dk', 'dkTo', 'ramp', 'season', 'note'];
  function cleanPlayer(p) {
    var o = { id: (p && p.id) || newId() };
    FIELDS.forEach(function (f) { o[f] = p && p[f] != null ? p[f] : ''; });
    o.basket = +o.basket || 0; o.cap = !!o.cap;
    return o;
  }

  function sortSeasons(list) {
    return list.slice().sort(function (a, b) {
      var x = parseInt(a, 10), y = parseInt(b, 10);
      if (!isNaN(x) && !isNaN(y) && x !== y) return x - y;
      if (isNaN(x) !== isNaN(y)) return isNaN(x) ? 1 : -1;
      return 0;
    });
  }

  function raw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function load() {
    var s = null;
    try { s = JSON.parse(raw()); } catch (e) {}
    if (!s || !Array.isArray(s.players)) {
      var d = { v: 1, imported12: true, ld2teams: true, s1form: true, seasons: SEASONS.slice(), players: applyS1(applyLd2(OLD.concat(CUR).map(cleanPlayer))) };
      try { save(d); } catch (e) {}
      return d;
    }
    var players = s.players.map(cleanPlayer);
    var seasons = Array.isArray(s.seasons) ? s.seasons.slice() : [];
    // один раз добавляем игроков 1-го и 2-го турнира к уже сохранённому списку
    var changed = false;
    if (!s.imported12) { players = OLD.map(cleanPlayer).concat(players); changed = true; }
    if (!s.ld2teams) { players = applyLd2(players); changed = true; }
    if (!s.s1form) { players = applyS1(players); changed = true; }
    SEASONS.concat(players.map(function (p) { return p.season; })).forEach(function (x) { if (x && seasons.indexOf(x) < 0) seasons.push(x); });
    var d = { v: 1, imported12: true, ld2teams: true, s1form: true, seasons: sortSeasons(seasons), players: players };
    if (changed) try { save(d); } catch (e) {}
    return d;
  }
  function save(st) { localStorage.setItem(KEY, JSON.stringify(st)); }

  function blank(season) { return cleanPlayer({ basket: 1, season: season || '' }); }

  // ник без регистра, пробелов, скобок с именем и похожих символов (0/o, 1/l/i) — чтобы узнать игрока в разных сезонах
  function key(nick) {
    return String(nick || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-zа-яё0-9]/g, '')
      .replace(/0/g, 'o').replace(/[1i]/g, 'l');
  }

  window.LuckyPlayers = { KEY: KEY, RATINGS: RATINGS, FREQ: FREQ, BASKETS: BASKETS, SEASONS: SEASONS,
    load: load, save: save, blank: blank, newId: newId, clone: clone, key: key, sortSeasons: sortSeasons };
})();

// ---- значок чемпиона: победители LuckyDraft 1 и 2 (ник → сезоны) ----
(function () {
  var W = { 1: ['Specter93', 'chuchukat', 'ZDmitryS', 'stereopotato', 'morteezy'],
            2: ['Z1GGi.', 'Munez', 'vad1k13', 'mo3g0ff', 'burmistrov'] };
  function k(n) { return String(n || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-zа-яё0-9]/g, ''); }
  var map = {};
  Object.keys(W).forEach(function (s) { W[s].forEach(function (n) { (map[k(n)] = map[k(n)] || []).push(+s); }); });
  window.LuckyChamps = {
    seasons: function (nick) { return map[k(nick)] || []; },
    // мини-значок справа от ника: герб + номер сезона победы
    badge: function (nick, max) {   // max — показывать только победы до этого сезона включительно
      return (map[k(nick)] || []).filter(function (s) { return !max || s <= max; }).map(function (s) {
        return '<span class="ldc" title="Победитель LuckyDraft ' + s + '"><img src="logos/champ.png" alt=""><b>' + s + '</b></span>'; }).join('');
    }
  };
})();
