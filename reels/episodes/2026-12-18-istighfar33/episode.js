// Episode: استغفار ×٣٣ — dhikr-along counter (format of a viral "say it with me" reel), original art: a cracked clay lamp
// heals with gold on each istighfar, the flame grows, night -> dawn. Hadith: Bukhari 6307. Voice: Abdullah (deep MSA), 3 takes cycled, 1 rep / 3.6 s. Scene: Blender 3D stills (reels/blender/lamp.py) + 2D flame/UI.
window.ENGINE = 'dhikr.js';
window.EP = {
  lead: 0.4,
  bg: 'bl', flameScale: 0.5, wick: [154.2, 1127.1],
  dhikr: { ar: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', tr: 'Astaghfirullāha wa atūbu ilayh', en: 'I seek Allah’s forgiveness and turn to Him in repentance' },
  reps: [{"s": 0.09, "e": 2.73}, {"s": 3.69, "e": 6.33}, {"s": 7.29, "e": 9.93}, {"s": 10.89, "e": 13.53}, {"s": 14.49, "e": 17.13}, {"s": 18.09, "e": 20.73}, {"s": 21.69, "e": 24.33}, {"s": 25.29, "e": 27.93}, {"s": 28.89, "e": 31.53}, {"s": 32.49, "e": 35.13}, {"s": 36.09, "e": 38.73}, {"s": 39.69, "e": 42.33}, {"s": 43.29, "e": 45.93}, {"s": 46.89, "e": 49.53}, {"s": 50.49, "e": 53.13}, {"s": 54.09, "e": 56.73}, {"s": 57.69, "e": 60.33}, {"s": 61.29, "e": 63.93}, {"s": 64.89, "e": 67.53}, {"s": 68.49, "e": 71.13}, {"s": 72.09, "e": 74.73}, {"s": 75.69, "e": 78.33}, {"s": 79.29, "e": 81.93}, {"s": 82.89, "e": 85.53}, {"s": 86.49, "e": 89.13}, {"s": 90.09, "e": 92.73}, {"s": 93.69, "e": 96.33}, {"s": 97.29, "e": 99.93}, {"s": 100.89, "e": 103.53}, {"s": 104.49, "e": 107.13}, {"s": 108.09, "e": 110.73}, {"s": 111.69, "e": 114.33}, {"s": 115.29, "e": 117.93}],
  hint: { ar: 'قُلها معي… ٣٣ مرّة', en: 'Say it with me, 33 times' },
  outro: { ar: '«وَاللَّهِ إِنِّي لَأَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ فِي اليَوْمِ أَكْثَرَ مِنْ سَبْعِينَ مَرَّةً»', src: '— رسول الله ﷺ · رواه البخاري (٦٣٠٧)',
    en: '“By Allah, I seek Allah’s forgiveness and repent to Him more than seventy times a day.”', srcEn: 'The Prophet ﷺ · Sahih al-Bukhari 6307' },
  end: { ar: 'أكملتَ ٣٣ 🤍', ar2: 'أرسلها لمن تحب… ليُكملها معك', en: 'Send it to someone you love, so they finish it with you' },
  cover: { ar: 'قُلها معي', ar2: 'أستغفر الله وأتوب إليه ×٣٣', en: 'watch the cracks fill with light' },
};
