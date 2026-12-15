// Episode: الساعة الثالثة فجرًا (dua reel, loops). Hook #21 Mid-Sentence Start (scored 84). Overthinking at 3 AM ->
// the last third of the night (hadith of the descent, Bukhari 1145 / Muslim 758) -> sujood -> Fajr adhan -> "you are not alone".
window.ENGINE = 'dua.js';
window.EP = {
  lead: 0.12, tail: 1.6, hook: { z: 1.75, d: 3.2 }, flashes: [0.6], grain: .07, push: { from: 2, to: 6, z: 1.22 }, light: 4,
  groups: [
    /* 0 */ { vo: '[whispers] السَّاعَةُ الثَّالِثَةُ فَجْرًا… وَعَقْلِي لَا يَتَوَقَّفُ.', ar: 'الساعة الثالثة فجرًا… وعقلي لا يتوقّف', en: 'It is *3 AM*… and my mind will not stop' },
    /* 1 */ { vo: 'أُفَكِّرُ فِي مِئَةِ شَيْءٍ… وَلَا أَصِلُ إِلَى شَيْءٍ.', ar: 'أفكّر في مئة شيء… ولا أصل إلى شيء', en: 'I think of a hundred things… and reach *nothing*' },
    /* 2 */ { vo: '[pause] ثُمَّ تَذَكَّرْتُ… أَنَّ هَذِهِ السَّاعَةَ مُخْتَلِفَةٌ.', ar: 'ثمّ تذكّرت… أنّ هذه الساعة مختلفة', en: 'Then I remembered… this hour is *different*' },
    /* 3 */ { vo: 'إِنَّهَا الثُّلُثُ الأَخِيرُ مِنَ اللَّيْلِ.', ar: 'إنّها الثلث الأخير من الليل', hl: 'الثلث', en: 'It is the *last third* of the night' },
    /* 4 */ { vo: 'يَنْزِلُ فِيهِ رَبُّنَا إِلَى السَّمَاءِ الدُّنْيَا… وَيَقُولُ:', ar: 'ينزل فيه ربّنا إلى السماء الدنيا\nويقول:', en: 'when our Lord *descends* to the lowest heaven and says:' },
    /* 5 */ { vo: '[softly] مَنْ يَدْعُونِي… فَأَسْتَجِيبَ لَهُ؟', ar: '«مَن يدعوني… فأستجيبَ له؟»', hl: 'فأستجيبَ', en: '“Who calls upon Me, that I may *answer* him?”' },
    /* 6 */ { vo: '[pause] فَقُمْتُ… وَسَجَدْتُ.', ar: 'فقمتُ… وسجدت', en: 'So I rose… and fell into *sujood*' },
    /* 7 */ { vo: 'يَا رَبِّ… خُذْ مِنْ عَقْلِي مَا يُتْعِبُنِي.', ar: 'يا ربّ… خذ من عقلي ما يُتعبني', en: 'O Lord… take from my mind what *tires* me' },
    /* 8 */ { vo: '[pause] وَحِينَ رَفَعْتُ رَأْسِي… كَانَ أَذَانُ الفَجْرِ يَرْتَفِعُ.', ar: 'وحين رفعتُ رأسي… كان أذان الفجر يرتفع', en: 'When I raised my head… the call to *Fajr* was rising' },
    /* 9 */ { vo: 'لَمْ يَتَغَيَّرْ شَيْءٌ حَوْلِي… لَكِنِّي لَمْ أَعُدْ وَحْدِي.', ar: 'لم يتغيّر شيء حولي… لكنّي لم أعد وحدي', en: 'Nothing around me changed… but I was no longer *alone*' },
    /* 10 */ { vo: '[warmly] وَإِنْ كُنْتَ مُسْتَيْقِظًا الآنَ… فَأَنْتَ لَسْتَ وَحْدَكَ.', ar: 'وإن كنتَ مستيقظًا الآن… فأنت لستَ وحدك', en: 'And if you are awake right now… you are not *alone*' },
    /* 11 */ { vo: 'قُلْ: يَا رَبِّ.', ar: 'قل: يا ربّ', en: 'Say: *Ya Rabb*' },
  ],
  beats: { kneel: 0, zoom: 1, release: 7, dawn: 8, bloom: 9 },
  poses: [{ g: 0, p: 'kneel' }, { g: 2, p: 'lift' }, { g: 6, p: 'sujood', d: 1.4 }, { g: 8, p: 'sit', dt: .6, d: 1.6 }],
  cover: { ar: 'الساعة الثالثة فجرًا…', hl: 'الثالثة', en: 'and my mind will not stop' },
};
