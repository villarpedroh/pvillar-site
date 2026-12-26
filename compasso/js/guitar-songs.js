// All traditional or long out of copyright. One entry per bar; "C:D" splits a bar.
export const STRUM = {
  slow4: [[0, 'd'], [1, 'd'], [2, 'd'], [3, 'd']], folk4: [[0, 'd'], [1, 'd'], [1.5, 'u'], [2.5, 'u'], [3, 'd'], [3.5, 'u']],
  slow3: [[0, 'd'], [1, 'd'], [2, 'd']], waltz: [[0, 'd'], [1, 'd'], [1.5, 'u'], [2, 'd'], [2.5, 'u']], six8: [[0, 'd'], [1, 'd'], [1.5, 'u'], [2, 'd'], [2.5, 'u']], six8s: [[0, 'd'], [1.5, 'd']],
};
export const GUITAR = [
  { id: 'tom-dooley', t: 'Tom Dooley', by: 'Traditional', lv: 1, bpm: 92, beats: 4, st: 'slow4', c: 'G G G D D D D G' },
  { id: 'riverside', t: 'Down by the Riverside', by: 'Traditional', lv: 1, bpm: 104, beats: 4, st: 'slow4', c: 'G G G G D D G G G G G G D D G G C C G G D D G G C C G G D D G G',
    v: "Gonna|lay down my|burden,/ down by the|riverside,|/down by the|riverside,|/down by the|riverside.|/Gonna|lay down my|burden,/ down by the|riverside,|/and|study|war no|more.|/I ain't gonna|study|war no|more,|/ain't gonna|study|war no|more,|/ain't gonna|study|war no|more,|/ain't gonna|study|war no|more." },
  { id: 'amazing-grace', t: 'Amazing Grace', by: 'Traditional', lv: 1, bpm: 84, beats: 3, st: 'slow3', c: 'G G C G G G D D G G C G Em D G G G G C G G G D D G G C G Em D G G G G C G G G D D G G C G Em D G G',
    v: "A-|mazing|grace! How|sweet the|sound/ that|saved a|wretch like|me!|/I|once was|lost, but|now am|found,/ was|blind, but|now I|see.|/'Twas|grace that|taught my|heart to|fear,/ and|grace my|fears re-|lieved.|/How|precious|did that|grace ap-|pear/ the|hour I|first be-|lieved.|/Through|many|dangers,|toils and|snares/ I|have al-|ready|come.|/'Tis|grace hath|brought me|safe thus|far,/ and|grace will|lead me|home." },
  { id: 'oh-susanna', t: 'Oh! Susanna', by: 'Stephen Foster', lv: 1, bpm: 108, beats: 4, st: 'slow4', c: 'G G G D G G D G G G G D G G D G C C G D G G D G',
    v: "I|come from Ala-|bama with my|banjo on my|knee,/ I'm|going to Loui-|siana, my|true love for to|see./ It|rained all night the|day I left, the|weather it was|dry,/ the|sun so hot I|froze to death, Su-|sanna, don't you|cry./|Oh! Su-|sanna, oh|don't you cry for|me,/ for I|come from Ala-|bama with my|banjo on my|knee." },
  { id: 'saints', t: 'When the Saints', by: 'Traditional', lv: 1, bpm: 112, beats: 4, st: 'folk4', c: 'G G G G G G D7 D7 G G7 C C G D7 G G',
    v: "Oh, when the|saints|go marching|in,|/oh, when the|saints|go marching|in,|/oh Lord, I|want to|be in that|number,|/when the|saints|go marching|in." },
  { id: 'rising-sun', t: 'House of the Rising Sun', by: 'Traditional', lv: 2, bpm: 76, beats: 3, st: 'six8', c: 'Am C D F Am C E E Am C D F Am E Am E', // words as printed in Adventure magazine, 1925
    v: "There|is a|house in|New Or-|leans,/ it's|called the|Rising|Sun.|/It's|been the|ruin of|many poor|girl,/ Great|God, and|I for|one." },
  { id: 'auld', t: 'Auld Lang Syne', by: 'Traditional', lv: 2, bpm: 88, beats: 4, st: 'folk4', c: 'G D G C G D C:D G G D G C G D C:D G',
    v: "Should|auld acquaintance|be forgot,/ and|never brought to|mind?/ Should|auld acquaintance|be forgot,/ and|auld lang|syne?/ For|auld lang|syne, my dear,/ for|auld lang|syne,/ we'll|tak' a cup o'|kindness yet,/ for|auld lang|syne." },
  { id: 'greensleeves', t: 'Greensleeves', by: 'Traditional', lv: 2, bpm: 84, beats: 3, st: 'six8s', c: 'Am C G Em Am F E E Am C G Em Am E Am Am C C G Em Am F E E C C G Em Am E Am Am',
    v: "A-|las, my|love, you|do me|wrong,/ to|cast me|off dis-|courteous-|ly,/ and|I have|lovèd|you so|long,/ de-|lighting|in your|compa-|ny./|Green-|sleeves was|all my|joy,|/Green-|sleeves was|my de-|light,|/Green-|sleeves was my|heart of|gold,/ and|who but my|Lady|Green-|sleeves?" },
  { id: 'romance', t: 'Spanish Romance', by: 'Anonymous', lv: 3, bpm: 84, beats: 3, tab: romance() },
];
// Melody on the first string over two open or barred inner strings, bass on beat one.
function romance() {
  const mel = [[7, 7, 7], [7, 5, 3], [3, 2, 0], [0, 3, 7], [12, 12, 12], [12, 10, 8], [8, 7, 5], [5, 7, 8], [7, 8, 7], [11, 8, 7], [7, 5, 3], [3, 2, 0], [2, 2, 2], [2, 3, 2], [0, 0, 0], [0]];
  const inn = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [5, 5], [5, 5], [7, 8], [7, 8], [0, 0], [0, 0], [0, 2], [0, 2], [0, 0], [0, 0]];
  const bass = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [1, 0], [1, 0], [0, 7], [0, 7], [0, 0], [0, 0], [1, 2], [1, 2], [0, 0], [0, 0]];
  const ev = [];
  mel.forEach((b, i) => b.forEach((f, k) => {
    const s = i * 3 + k; ev.push({ s, d: 1, n: [...(k ? [] : [bass[i]]), [5, f]] });
    if (b.length > 1) { ev.push({ s: s + 1 / 3, d: 2 / 3, n: [[4, inn[i][0]]] }); ev.push({ s: s + 2 / 3, d: 1 / 3, n: [[3, inn[i][1]]] }); }
  }));
  return { ev, len: 48 };
}
