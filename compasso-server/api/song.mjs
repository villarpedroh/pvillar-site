// POST { url } -> the song. Needs no key.
import { song } from '../lib/song.mjs';
import { route } from '../lib/web.mjs';
export default route(40, (b) => song(b.url));
