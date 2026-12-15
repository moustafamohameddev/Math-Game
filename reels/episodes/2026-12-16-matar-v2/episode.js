// Episode v2: مطر في صدري — re-cut for the hook: opens on the strongest line, mid-scene (no fade), close-up pull-back,
// lightning hit on frame 1, film grain, real SFX. Same VO takes as v1, reordered (no new credits).
// Original: (dua reel, ~32 s, loops). Same format as the 9M-view reference: first-person dua, one visual metaphor,
// night -> sujood -> dawn, top captions (Amiri) with one gold word, ends on "قل: آمين" and cuts back to the night.
window.ENGINE = 'dua.js';
window.EP = {
  lead: 0.12, tail: 1.5, hook: { z: 1.75, d: 3.2 }, flashes: [0.6], grain: .07,
  groups: [
    /* 0 */ { vo: '[sad] حُزْنٌ… يُمْطِرُ فِي صَدْرِي كُلَّ لَيْلَةٍ.', ar: 'حزنٌ… يُمطر في صدري كلّ ليلة', en: 'a sadness that *rains* in my chest every night' },
    /* 1 */ { vo: 'وَأَبْتَسِمُ أَمَامَهُمْ… كَأَنَّ شَيْئًا لَمْ يَكُنْ.', ar: 'وأبتسم أمامهم… كأنّ شيئًا لم يكن', en: 'and I *smile* in front of them, as if nothing is wrong' },
    /* 2 */ { vo: '[softly] يَا رَبِّ… أَنْتَ تَعْلَمُ مَا فِي قَلْبِي…', ar: 'يا ربّ… أنت تعلم ما في قلبي', en: 'O my Lord… You know what is in my *heart*' },
    /* 3 */ { vo: 'وَأَنَا لَا أَعْرِفُ كَيْفَ أَقُولُهُ.', ar: 'وأنا لا أعرف كيف أقوله', en: 'and I do not know how to *say* it' },
    /* 4 */ { vo: '[pause] اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الهَمِّ وَالحَزَنِ.', ar: 'اللهمّ إنّي أعوذ بك\nمن الهمّ والحَزَن', hl: 'اللهمّ', en: 'O Allah, I seek *refuge* in You from worry and grief' },
    /* 5 */ { vo: 'فَلَا أَحَدَ يَسْمَعُنِي… مِثْلَكَ.', ar: 'فلا أحد يسمعني… مثلك', en: 'no one hears me… like *You*' },
    /* 6 */ { vo: '[softly] سَجَدْتُ لَكَ… فَاغْسِلْ قَلْبِي.', ar: 'سجدتُ لك… فاغسل قلبي', en: 'I bow down to You… so *wash* my heart' },
    /* 7 */ { vo: 'وَأَبْدِلْنِي مَكَانَ حُزْنِي… فَرَحًا.', ar: 'وأبدِلني مكان حزني… فرحًا', en: 'and replace my grief with *joy*' },
    /* 8 */ { vo: 'وَاجْعَلْ دُمُوعِي… طَرِيقًا إِلَيْكَ.', ar: 'واجعل دموعي… طريقًا إليك', en: 'and make my tears a *path* to You' },
    /* 9 */ { vo: '[warmly] قُلْ: آمِين.', ar: 'قل: آمين', en: 'Say: *Ameen*' },
  ],
  beats: { kneel: 0, zoom: 4, release: 6, dawn: 7, bloom: 8 },
  poses: [{ g: 0, p: 'kneel' }, { g: 2, p: 'lift' }, { g: 4, p: 'kneel' }, { g: 6, p: 'sujood', d: 1.5 }, { g: 7, p: 'sit', dt: .9, d: 1.6 }],
  cover: { ar: 'حزنٌ يُمطر في صدري', hl: 'يُمطر', en: 'a sadness that rains in my chest' },
};
