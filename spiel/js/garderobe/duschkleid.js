/* Unter der Dusche: Frau im roten Badeanzug, Mann in der hellblauen Badehose. Das Kind will nicht hinein.
   fit.bad = barfuss, ohne Hut und beim Mann ohne Oberteil; die eigenen Kleider bleiben gespeichert */
GAR.kleid = null;
GAR.umziehen = (an) => {
  if (an === !!GAR.kleid) return;
  GAR.kleid = an ? (save.sex === 'f' ? { oben: 'badeanzug', bad: 'ja' } : { beine: 'badehose', bad: 'ja' }) : null;
  me.cfg.fit = GAR.kleid || fitNow();
  me.build();
};
GAR.kindWillNicht = (text = 'Nein! In die Dusche will ich nicht!') => {
  if (t - ICH.wz < 5) return;
  ICH.wz = t;
  ICH.tt = 4.2;
  $('talk').textContent = text;
  $('talk').dataset.wer = 'Du';
};
