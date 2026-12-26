// 3D generators redraw fabric as vague fuzz. This puts the real weave back, matched to the
// product photos, by drawing it into the colour, normal and roughness maps.
// It also repaints COMET lettering, which generators garble.
// Usage: node scripts/restore-fabric.mjs <shoe> <raw.glb> <out.glb>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';

const SIZE = process.argv[2] === 'peach-please' ? 4096 : 3072;

// `match`: average colour of the fabric in the generated texture (sRGB). `reach`: how far from it counts.
// `pitch`: size of one weave repeat, as a fraction of the shoe's length, measured from the photos.
// `tint`: the real colour, when the generator got it wrong. `outline`/`hole`: traced in the side view
// (see view-model.mjs). `where` gets the position in raw model units, then the surface direction.
const SOURBOMB_SOLE = [[36, 407], [88, 408], [200, 415], [400, 425], [600, 437], [800, 440], [1000, 432], [1142, 418], [1142, 434], [1050, 458], [950, 472], [850, 480], [700, 485], [300, 484], [140, 484], [60, 460], [46, 452]];
// The outsole rubber that wraps up over the toe: a rounded arch, seen from the front.
const toeBumper = (x, y, z) => z > 0.8 && y < -0.145 && Math.abs(x) < 0.02 + Math.sqrt(Math.max(0, -0.145 - y)) * 0.42;
const insole = (x, y, z, ny) => z > -0.8 && z < 0.3 && y > -0.33 && y <= -0.17 && Math.abs(x) < 0.2 && ny > 0.5;
const outward = (x, nx) => Math.abs(nx) < 0.2 || nx * x > 0;
const SHOES = {
  sourbomb: [
    // Wavy diamond mesh, around the star and its piping.
    { weave: 'wavynet', match: [222, 214, 181], reach: 62, pitch: 0.038, low: [148, 162, 84], high: [222, 231, 166], depth: 3,
      where: (x, y, z, nx) => outward(x, nx),
      outline: [[172, 257], [200, 252], [215, 260], [250, 269], [300, 273], [350, 271], [402, 270], [440, 277], [480, 268], [510, 269], [560, 278], [620, 293], [700, 318], [750, 331], [800, 339], [835, 337], [855, 330], [875, 335], [920, 345], [967, 355], [940, 361], [880, 367], [800, 377], [740, 385], [700, 391], [670, 400], [640, 415], [615, 438], [500, 433], [395, 427], [375, 397], [350, 375], [310, 349], [260, 328], [205, 303], [185, 280]],
      hole: [[205, 304], [430, 306], [455, 298], [470, 280], [475, 264], [512, 264], [518, 285], [530, 305], [560, 322], [620, 338], [665, 346], [682, 356], [680, 366], [650, 371], [600, 377], [540, 380], [515, 390], [502, 405], [497, 435], [444, 435], [440, 405], [430, 382], [415, 367], [400, 360], [310, 356], [285, 345]] },
    // Mesh window down the middle of the toe.
    { weave: 'wavynet', match: [208, 200, 156], reach: 46, pitch: 0.038, low: [148, 162, 84], high: [222, 231, 166], depth: 3, where: (x, y, z, nx, ny) => Math.abs(x - 0.005) < 0.06 && z > 0.475 && z < 0.84 && ny > 0.2 },
    // Lining: the generator made it lime.
    { weave: 'canvas', match: [183, 182, 80], reach: 60, pitch: 0.0056, low: [194, 197, 180], high: [230, 232, 218], depth: 0.8, where: (x, y, z, nx, ny, nz) => insole(x, y, z, ny) || z > -0.82 && z < 0.2 && y > -0.17 && y < 0.42 && Math.abs(x) < 0.26 && !(Math.abs(x) > 0.14 && y > 0.17 && z > -0.3) && nz > -0.3 && (nx * x < 0 || ny > 0.6 || nz > 0.5) },
    // Sage suede on the heel and laces, then the brighter toe.
    { weave: 'nap', match: [206, 202, 153], reach: 44, pitch: 0.003, amount: 0.24, depth: 0.7, tint: [182, 193, 112], where: (x, y, z, nx) => z < -0.36 && outward(x, nx), outline: [[95, 330], [100, 270], [130, 200], [158, 205], [172, 257], [185, 280], [205, 303], [260, 328], [310, 349], [350, 375], [375, 397], [396, 427], [318, 424], [250, 380], [180, 340], [105, 316]] },
    { weave: 'nap', match: [184, 181, 118], reach: 46, pitch: 0.003, amount: 0.24, depth: 0.7, tint: [182, 192, 112], where: (x, y, z) => z > -0.36 && z < 0.46 && y > -0.02 },
    { weave: 'nap', match: [180, 178, 83], reach: 46, pitch: 0.003, amount: 0.2, depth: 0.7, tint: [172, 185, 50], where: (x, y, z) => z > 0.02 && !toeBumper(x, y, z), outline: [[612, 438], [640, 412], [670, 397], [700, 388], [800, 376], [1000, 362], [1082, 348], [1115, 356], [1150, 385], [1150, 418], [1000, 432], [800, 440]] },
    { weave: 'plain', match: [75, 150, 63], reach: 60, tint: [52, 166, 54] },
    { weave: 'plain', match: [213, 201, 118], reach: 75, tint: [197, 189, 66], where: (x, y, z, nx, ny) => !toeBumper(x, y, z) && !insole(x, y, z, ny), outline: SOURBOMB_SOLE },
    // Lugs, and the rubber that wraps up over the toe.
    { weave: 'plain', match: [206, 201, 116], reach: 85, tint: [152, 164, 42], where: (x, y, z, nx, ny) => !toeBumper(x, y, z) && !insole(x, y, z, ny) && (y < -0.29 || (z > 0.7 && y < -0.22)), hole: SOURBOMB_SOLE },
    { weave: 'plain', match: [204, 203, 100], reach: 110, tint: [156, 168, 44], where: toeBumper },
  ],
  jellybean: [
    { weave: 'honeycomb', match: [40, 72, 146], reach: 42, pitch: 0.0112, low: [14, 28, 84], high: [70, 112, 214], depth: 1.6 },
    { weave: 'nap', match: [50, 114, 106], reach: 38, pitch: 0.003, amount: 0.26, depth: 0.7, where: (x, y, z) => y > -0.2 && !(z > 0.86 && Math.abs(x) < 0.13) },
    { weave: 'nap', match: [210, 160, 172], reach: 34, pitch: 0.003, amount: 0.18, depth: 0.7 },
  ],
  'rocky-road': [
    // Padded collar and lining: a finer knit than the mesh windows.
    { weave: 'canvas', match: [58, 26, 24], reach: 34, pitch: 0.0052, amount: 0.5, depth: 0.9, where: (x, y, z) => z < -0.05 && y > 0.1 },
    { weave: 'honeycomb', where: (x, y, z) => !(z < -0.05 && y > 0.1), match: [58, 26, 24], reach: 34, pitch: 0.0115, low: [30, 12, 11], high: [122, 68, 60], depth: 1.6 },
    // Suede, but not the rubber sole or the moulded heel badge.
    { weave: 'nap', where: (x, y, z) => y > -0.12 && !(z < -0.7 && Math.abs(x) < 0.28 && y > -0.05 && y < 0.2), match: [112, 86, 76], reach: 34, pitch: 0.003, amount: 0.26, depth: 0.7 },
  ],
  sohra: [{ weave: 'canvas', match: [62, 138, 112], reach: 62, pitch: 0.0056, amount: 0.3, depth: 1.2 },
    // The generator invented a teal insole; the real one is black.
    { weave: 'canvas', match: [40, 190, 160], reach: 75, pitch: 0.004, low: [18, 17, 18], high: [46, 44, 46], depth: 0.6, where: (x, y, z) => z < 0.5 }],
};

// Fabric too intricate to draw (lace): projected from the clean side photo onto both sides.
// Points are in 1200px-wide views: `outline` is the lace area on the model's side view, and
// `pins` pair a spot on the model with the same spot in the photo, so panels line up.
// `hole` (optional) is a raised part inside the outline to leave alone, such as the star.
const PHOTOS = {
  'x-lows-frostbite': {
    side: '../model-sources/x-lows-frostbite/side.png',
    top: '../model-sources/x-lows-frostbite/side.png',
    patch: [0.5667, 0.52, 0.1, 0.0827],
    patchLength: 0.121,
    exposure: 1.02, // use the photo's own brightness instead of matching the model
    // Toe seen from above ([x, z] in raw model units) matched to pixels in front.png.
    toe: {
      image: '../model-sources/x-lows-frostbite/front.png',
      from: 0.44, // starts just ahead of the lace panel
      fold: 0.12, // beyond this the photo can't see, so the fabric is mirrored
      pins: [[215, 235, 560, 245], [505, 205, 800, 145], [350, 250, 690, 205], [215, 360, 735, 350], [430, 320, 880, 190], [320, 350, 800, 265], [305, 290, 715, 238], [375, 280, 770, 180], [340, 430, 930, 300], [410, 415, 1000, 255], [300, 485, 985, 365], [400, 490, 1060, 320], [235, 300, 640, 310], [260, 425, 880, 345]]
        .map(([a, b, c, d]) => [(a - 350) / 750, (b + 100) / 750, 979 + c * 1.13, 584 + d * 1.13]),
    },
    outline: [[505, 264], [600, 287], [700, 320], [790, 347], [866, 351], [882, 330], [960, 333], [1040, 349], [1073, 363], [1000, 367], [930, 371], [850, 380], [790, 383], [718, 376], [699, 387], [671, 411], [649, 437], [520, 439], [388, 433], [369, 405], [377, 379], [420, 375], [420, 335], [415, 330], [450, 302]],
    hole: [[400, 332], [468, 337], [490, 329], [505, 300], [515, 286], [525, 300], [541, 331], [600, 347], [650, 362], [600, 373], [546, 386], [520, 416], [503, 436], [491, 416], [479, 386], [400, 379]],
    pins: [[515, 292, 543, 293], [503, 428, 527, 468], [642, 362, 658, 391], [468, 337, 488, 346], [472, 382, 492, 400], [385, 430, 420, 483], [370, 402, 402, 425], [415, 331, 452, 343], [505, 264, 528, 261], [660, 306, 690, 323], [868, 350, 880, 368], [1072, 362, 1062, 403], [850, 381, 850, 421], [716, 377, 735, 415], [650, 437, 668, 491], [885, 330, 895, 338], [980, 336, 990, 363]],
    depth: 0.9,
  },
  'peach-please': {
    side: '../model-sources/peach-please/side.png',
    // Undistorted fabric for upward-facing areas: [left, top, width, height] as fractions of the `top` image.
    top: '../model-sources/peach-please/front.png',
    patch: [0.6325, 0.5754, 0.1125, 0.065],
    patchLength: 0.17,
    outline: [[132, 318], [225, 288], [330, 276], [400, 254], [470, 262], [560, 272], [640, 294], [700, 314], [898, 324], [1000, 329], [1076, 341], [960, 347], [850, 355], [720, 370], [642, 391], [600, 420], [570, 448], [268, 438], [330, 384], [300, 346]],
    pins: [[485, 278, 470, 290], [482, 422, 466, 477], [628, 352, 612, 382], [420, 328, 410, 358], [125, 322, 130, 340], [332, 380, 290, 410], [265, 440, 250, 495], [572, 447, 553, 517], [640, 393, 640, 420], [1078, 342, 1055, 378], [850, 356, 850, 385], [898, 318, 868, 340], [400, 250, 385, 268], [280, 285, 270, 305]],
    depth: 0.7,
  },
};

// Lettering, placed on the raw model (toe = +Z, up = +Y). `facing` points out of the surface;
// `at` is [right, up] seen from that side; `clear` is the area wiped behind the letters.
const HEEL = { right: [-1, 0, 0], up: [0, 1, 0], facing: [0, 0, -1] };
const TONGUE = { right: [1, 0, 0], up: [0, Math.SQRT1_2, -Math.SQRT1_2], facing: [0, Math.SQRT1_2, Math.SQRT1_2] };
const LOGOS = {
  sourbomb: [
    { ...HEEL, at: [0.003, 0.206], width: 0.22, clear: [0.265, 0.07], back: [172, 181, 104], ink: [54, 164, 58], grain: 0.24 },
    { ...TONGUE, at: [0.003, 0.376], width: 0.2, clear: [0.235, 0.095], back: [237, 234, 219], ink: [48, 172, 70] },
    { word: 'aeon', facing: [-1, 0, 0], right: [0, -0.566, 0.824], up: [0, 0.824, 0.566], at: [-0.413, -0.361], width: 0.108, clear: [0.13, 0.05], back: [172, 181, 104], ink: [196, 208, 62], grain: 0.24 },
    { word: 'aeon', facing: [1, 0, 0], right: [0, 0.566, -0.824], up: [0, 0.824, 0.566], at: [0.401, -0.358], width: 0.108, clear: [0.13, 0.05], back: [172, 181, 104], ink: [196, 208, 62], grain: 0.24 },
  ],
  jellybean: [
    { ...HEEL, at: [-0.004, 0.16], width: 0.2, clear: [0.235, 0.062], back: [45, 113, 105], ink: [170, 198, 226] },
    { ...TONGUE, at: [0.003, 0.346], width: 0.2, clear: [0.235, 0.064], back: [198, 211, 229], ink: [206, 44, 80] },
    // The small slanted AEON on each side of the heel.
    { word: 'aeon', facing: [-1, 0, 0], right: [0, -0.545, 0.839], up: [0, 0.839, 0.545], at: [-0.4356, -0.3653], width: 0.108, clear: [0.128, 0.042], back: [50, 116, 107], ink: [204, 40, 72] },
    { word: 'aeon', facing: [1, 0, 0], right: [0, 0.545, -0.839], up: [0, 0.839, 0.545], at: [0.4356, -0.3653], width: 0.108, clear: [0.128, 0.042], back: [50, 116, 107], ink: [204, 40, 72] },
  ],
  'x-lows-frostbite': [
    { ...HEEL, at: [0.14, 0.14], width: 0.25, clear: [0.335, 0.07], back: [44, 44, 50], ink: [236, 226, 208] },
    { ...TONGUE, at: [-0.117, 0.49], width: 0.155, clear: [0.185, 0.08], back: [42, 42, 47], ink: [236, 226, 208] },
  ],
  'rocky-road': [
    { ...HEEL, at: [0, 0.081], width: 0.2, clear: [0.22, 0.062], back: [88, 62, 58], ink: [190, 120, 72] },
    { ...TONGUE, at: [0.007, 0.331], width: 0.17, clear: [0.2, 0.056], back: [98, 52, 42], ink: [236, 226, 212] },
  ],
  'peach-please': [
    { ...HEEL, at: [0, 0.121], width: 0.25, clear: [0.36, 0.08], back: [236, 226, 217], ink: [146, 70, 86] },
    { ...TONGUE, at: [0.004, 0.357], width: 0.19, clear: [0.24, 0.05], back: [243, 233, 222], ink: [146, 70, 86] },
  ],
  sohra: [
    { ...HEEL, at: [-0.004, 0.124], width: 0.22, clear: [0.25, 0.066], back: [211, 205, 194], ink: [112, 28, 48] },
    { ...TONGUE, at: [0.006, 0.36], width: 0.145, clear: [0.168, 0.044], back: [178, 155, 145], ink: [245, 241, 236] },
  ],
};

const [, , shoe, input, output] = process.argv;
const fabrics = SHOES[shoe] ?? [];
if (!SHOES[shoe] && !PHOTOS[shoe]) throw new Error(`No fabrics set for "${shoe}"`);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(input);
const material = doc.getRoot().listMaterials()[0];
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const P = prim.getAttribute('POSITION').getArray();
const N = prim.getAttribute('NORMAL').getArray();
const T = prim.getAttribute('TEXCOORD_0').getArray();
const I = prim.getIndices().getArray();

// 1. For every texel, find where it sits on the shoe.
const count = SIZE * SIZE;
const pos = new Float32Array(count * 3);
const facing = new Float32Array(count * 3);
const axis = new Uint8Array(count); // 0 = not used, else dominant normal axis + 1
let [lo, hi] = [Infinity, -Infinity];
for (let i = 2; i < P.length; i += 3) (lo = Math.min(lo, P[i])), (hi = Math.max(hi, P[i]));
const length = hi - lo; // the raw model is longest along Z
for (let t = 0; t < I.length; t += 3) {
  const [a, b, c] = [I[t], I[t + 1], I[t + 2]];
  const [ax, ay, bx, by, cx, cy] = [a, b, c].flatMap((i) => [T[i * 2] * SIZE, T[i * 2 + 1] * SIZE]);
  const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  if (Math.abs(area) < 1e-9) continue;
  const mean = [0, 1, 2].map((k) => (N[a * 3 + k] + N[b * 3 + k] + N[c * 3 + k]) / 3);
  const n = mean.map(Math.abs);
  const dominant = n.indexOf(Math.max(...n)) + 1;
  const [x0, x1] = [Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1), Math.min(SIZE - 1, Math.ceil(Math.max(ax, bx, cx)) + 1)];
  const [y0, y1] = [Math.max(0, Math.floor(Math.min(ay, by, cy)) - 1), Math.min(SIZE - 1, Math.ceil(Math.max(ay, by, cy)) + 1)];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [px, py] = [x + 0.5, y + 0.5];
      const u = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / area;
      const v = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / area;
      const w = 1 - u - v;
      const inside = u >= 0 && v >= 0 && w >= 0;
      if (u < -0.35 || v < -0.35 || w < -0.35) continue;
      const q = y * SIZE + x;
      if (!inside && axis[q]) continue;
      axis[q] = dominant;
      facing.set(mean, q * 3);
      for (let k = 0; k < 3; k++) pos[q * 3 + k] = (P[a * 3 + k] * u + P[b * 3 + k] * v + P[c * 3 + k] * w) / length;
    }
}

// 2. Weave patterns: height 0..1 at a position measured in repeats.
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [smooth(0, 1, x - i), smooth(0, 1, y - j)];
  return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g;
};
const WEAVES = {
  plain: () => 0.62, // colour correction only
  // Open sports mesh: staggered round holes with raised threads between them.
  honeycomb(x, y) {
    const row = Math.round(y / 0.8);
    const nearest = (r) => { const ox = r & 1 ? 0.5 : 0; return Math.hypot(x - ox - Math.round(x - ox), (y - r * 0.8) * 1.05); };
    return smooth(0.22, 0.44, Math.min(nearest(row - 1), nearest(row), nearest(row + 1)));
  },
  // Wavy net: thick cords crossing around wide almond-shaped openings, with a fine knit on the cords.
  wavynet(x, y) {
    const H = 0.3; // row spacing, in repeats
    const row = Math.round(y / H);
    const nearest = (r) => {
      const dx = x - (r & 1 ? 0.5 : 0);
      const u = Math.abs(dx - Math.round(dx)) / 0.36;
      const v = Math.abs(y - r * H) / 0.15;
      return v + u ** 1.6; // pointed left and right, rounded top and bottom
    };
    const cord = smooth(0.62, 1.08, Math.min(nearest(row - 1), nearest(row), nearest(row + 1)));
    const knit = 0.5 + 0.5 * Math.sin(x * 88) * Math.sin(y * 88);
    return cord * (0.88 + 0.12 * knit) + (1 - cord) * 0.16 * knit;
  },
  // Plain canvas: threads passing over and under in a checkerboard.
  canvas(x, y) {
    const over = (Math.floor(x) + Math.floor(y)) & 1;
    const [fx, fy] = [Math.abs((x - Math.floor(x)) * 2 - 1), Math.abs((y - Math.floor(y)) * 2 - 1)];
    return over ? (1 - fy ** 3) * (1 - 0.45 * fx * fx) : (1 - fx ** 3) * (0.82 - 0.4 * fy * fy);
  },
  // Suede: fine, soft, slightly patchy fibres.
  nap: (x, y) => noise(x, y) * 0.6 + noise(x * 2.3 + 9, y * 2.3) * 0.4,
};
const insideShape = (o, x, y) => {
  let hit = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++)
    if (o[i][1] > y !== o[j][1] > y && x < ((o[j][0] - o[i][0]) * (y - o[i][1])) / (o[j][1] - o[i][1]) + o[i][0]) hit = !hit;
  return hit;
};
const weaveAt = (f, q) => {
  const [x, y, z] = [pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]].map((v) => (v + 2) / f.pitch);
  const [s, t] = axis[q] === 1 ? [z, y] : axis[q] === 2 ? [z, x] : [x, y];
  return WEAVES[f.weave](s, t);
};

// 3. Draw them in, only where the texture already has that fabric's colour.
const raw = async (texture, blur) => {
  const s = sharp(await sharp(texture.getImage()).removeAlpha().resize(SIZE, SIZE, { kernel: 'lanczos3' }).png().toBuffer());
  return (blur ? s.blur(blur) : s).raw().toBuffer();
};
const [colour, soft, normal, softNormal, rough] = await Promise.all([
  raw(material.getBaseColorTexture()), raw(material.getBaseColorTexture(), 7),
  raw(material.getNormalTexture()), raw(material.getNormalTexture(), 7),
  raw(material.getMetallicRoughnessTexture()),
]);
for (const f of fabrics) {
  const mask = Buffer.alloc(count);
  for (let q = 0; q < count; q++) {
    if (!axis[q]) continue;
    const [x, y, z] = [0, 1, 2].map((k) => pos[q * 3 + k] * length);
    if (f.where && !f.where(x, y, z, facing[q * 3], facing[q * 3 + 1], facing[q * 3 + 2])) continue;
    if (f.outline || f.hole) {
      const [vx, vy] = [600 + z * 700 * (1200 / 1445), 338.5 - y * 700 * (677 / 1140)];
      if ((f.outline && !insideShape(f.outline, vx, vy)) || (f.hole && insideShape(f.hole, vx, vy))) continue;
    }
    const d = Math.hypot(...f.match.map((m, k) => soft[q * 3 + k] - m));
    mask[q] = 255 * (1 - smooth(f.reach * 0.75, f.reach, d));
  }
  if (f.weave === 'plain') Object.assign(f, { pitch: 1, amount: 0, depth: 0 });
  const m = await sharp(mask, { raw: { width: SIZE, height: SIZE, channels: 1 } }).blur(1.5).toColourspace('b-w').raw().toBuffer();
  const h = new Float32Array(count);
  let covered = 0;
  for (let q = 0; q < count; q++) if (m[q] > 2) (h[q] = weaveAt(f, q)), covered++;
  for (let q = SIZE; q < count - SIZE; q++) {
    const a = m[q] / 255;
    if (a < 0.02) continue;
    const i = q * 3;
    for (let k = 0; k < 3; k++) {
      const target = f.low ? f.low[k] + (f.high[k] - f.low[k]) * h[q] 
        : (f.tint ? (f.amount ? (soft[i + k] + colour[i + k]) / 2 : colour[i + k]) * (f.tint[k] / f.match[k]) : soft[i + k]) * (1 - f.amount * 0.62 + f.amount * h[q]);
      colour[i + k] = Math.min(255, colour[i + k] * (1 - a) + target * a);
    }
    // Slope of the weave becomes real surface relief under the lights.
    const slope = (p) => (m[p] > 2 ? h[p] : h[q]);
    const nx = (softNormal[i] / 127.5 - 1) - (slope(q + 1) - slope(q - 1)) * f.depth;
    const ny = (softNormal[i + 1] / 127.5 - 1) + (slope(q + SIZE) - slope(q - SIZE)) * f.depth;
    const nz = softNormal[i + 2] / 127.5 - 1;
    const l = Math.hypot(nx, ny, nz) || 1;
    [nx, ny, nz].forEach((v, k) => (normal[i + k] = normal[i + k] * (1 - a) + (v / l + 1) * 127.5 * a));
    rough[i + 1] = rough[i + 1] * (1 - a) + 240 * a;
  }
  console.log(`${f.weave}: ${((covered / count) * 100).toFixed(1)}% of the texture`);
}

// 3b. Project photographed fabric.
if (PHOTOS[shoe]) {
  const cfg = PHOTOS[shoe];
  const load = async (path) => {
    const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { data, w: info.width, h: info.height };
  };
  const side = await load(cfg.side);
  const front = await load(cfg.top);
  const sample = (img, x, y, k) => {
    x = Math.min(img.w - 2, Math.max(0, x)); y = Math.min(img.h - 2, Math.max(0, y));
    const [i, j] = [Math.floor(x), Math.floor(y)]; const [f, g] = [x - i, y - j];
    const at = (a, b) => img.data[(b * img.w + a) * 3 + k];
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
  };
  const inside = (o, x, y) => {
    let hit = false;
    for (let i = 0, j = o.length - 1; i < o.length; j = i++)
      if (o[i][1] > y !== o[j][1] > y && x < ((o[j][0] - o[i][0]) * (y - o[i][1])) / (o[j][1] - o[i][1]) + o[i][0]) hit = !hit;
    return hit;
  };
  // Smooth warp from model view to photo: blend the offsets of the nearest pins.
  const warp = (x, y) => {
    let [sx, sy, sw] = [0, 0, 0];
    for (const [a, b, c, d] of cfg.pins) {
      const w = 1 / ((x - a) ** 2 + (y - b) ** 2 + 30) ** 1.5;
      sx += (c - a) * w; sy += (d - b) * w; sw += w;
    }
    return [x + sx / sw, y + sy / sw];
  };
  const toe = cfg.toe && (await load(cfg.toe.image));
  // Smooth quadratic fit through the toe pins (least squares).
  const basis = (x, z) => [1, x, z, x * x, x * z, z * z];
  const fit = (target) => {
    const A = Array.from({ length: 6 }, () => Array(7).fill(0));
    for (const p of cfg.toe.pins) {
      const b = basis(p[0], p[1]);
      b.forEach((u, i) => { b.forEach((v, j) => (A[i][j] += u * v)); A[i][6] += u * p[target]; });
    }
    for (let i = 0; i < 6; i++) {
      const best = A.slice(i).reduce((m, row, k, all) => (Math.abs(row[i]) > Math.abs(all[m][i]) ? k : m), 0) + i;
      [A[i], A[best]] = [A[best], A[i]];
      for (let j = 0; j < 6; j++) if (j !== i) { const t = A[j][i] / A[i][i]; for (let k = i; k < 7; k++) A[j][k] -= t * A[i][k]; }
    }
    return A.map((row, i) => row[6] / row[i]);
  };
  const [toeX, toeY] = toe ? [fit(2), fit(3)] : [];
  const mirror = (v) => { const m = ((v % 2) + 2) % 2; return m > 1 ? 2 - m : m; };
  const [pl, pt, pw, ph] = [cfg.patch[0] * front.w, cfg.patch[1] * front.h, cfg.patch[2] * front.w, cfg.patch[3] * front.h];
  const mask = Buffer.alloc(count);
  const paint = new Float32Array(count * 3);
  const mean = [[0, 0, 0], [0, 0, 0]]; // photo, model
  let n = 0;
  for (let q = 0; q < count; q++) {
    if (!axis[q]) continue;
    const [x, y, z] = [0, 1, 2].map((k) => pos[q * 3 + k] * length);
    // Same view the outline was traced in: 700 px per unit in a 1445x1140 frame, shown at 1200x677.
    const [vx, vy] = [600 + z * 700 * (1200 / 1445), 338.5 - y * 700 * (677 / 1140)];
    if (!inside(cfg.outline, vx, vy) || (cfg.hole && inside(cfg.hole, vx, vy))) continue;
    const nx = facing[q * 3];
    const up = facing[q * 3 + 1];
    if (up < -0.35 || (Math.abs(nx) > 0.2 && nx * x < 0)) continue; // lining, not the outside
    // Leave the raised star outline (rose), ribbon (orange) and eyelets alone.
    const [r, g, b] = [soft[q * 3], soft[q * 3 + 1], soft[q * 3 + 2]];
    if ((r - g > 74 && r - b > 60) || r - b > 84) continue;
    const [px, py] = warp(vx, vy);
    const k0 = side.w / 1200;
    const onToe = toe && z > cfg.toe.from;
    const flat = toe && !onToe ? 1 : smooth(0.3, 0.5, Math.abs(nx)); // 1 = faces the camera
    const [tx, ty] = [pl + mirror(z / length / cfg.patchLength) * pw, pt + mirror((x / length / cfg.patchLength) * (pw / ph)) * ph];
    let over = [front, tx, ty];
    if (onToe) {
      const b = basis(x > cfg.toe.fold ? 2 * cfg.toe.fold - x : x, z);
      over = [toe, ...[toeX, toeY].map((co) => co.reduce((t, v, i) => t + v * b[i], 0))];
    }
    const c = [0, 1, 2].map((k) => sample(side, px * k0, py * k0, k) * flat + (flat < 1 ? sample(...over, k) * (1 - flat) : 0));
    if (c[0] - c[1] > 66 && c[0] > 150) continue; // the photo's own star outline and ribbon
    mask[q] = 255;
    c.forEach((v, k) => { paint[q * 3 + k] = v; mean[0][k] += v; mean[1][k] += soft[q * 3 + k]; });
    n++;
  }
  // Match the photo's exposure to the rest of the model.
  const gain = [0, 1, 2].map((k) => cfg.exposure ?? mean[1][k] / mean[0][k]);
  const m = await sharp(mask, { raw: { width: SIZE, height: SIZE, channels: 1 } }).blur(2).toColourspace('b-w').raw().toBuffer();
  const lum = (q) => (mask[q] ? (paint[q * 3] + paint[q * 3 + 1] + paint[q * 3 + 2]) / 765 : null);
  for (let q = SIZE; q < count - SIZE; q++) {
    if (!mask[q]) continue;
    const a = smooth(0.5, 1, m[q] / 255);
    const i = q * 3;
    const here = lum(q);
    const nx = -((lum(q + 1) ?? here) - (lum(q - 1) ?? here)) * cfg.depth * 2;
    const ny = ((lum(q + SIZE) ?? here) - (lum(q - SIZE) ?? here)) * cfg.depth * 2;
    const l = Math.hypot(nx, ny, 1);
    const relief = [nx / l, ny / l, 1 / l];
    for (let k = 0; k < 3; k++) {
      colour[i + k] = Math.min(255, colour[i + k] * (1 - a) + paint[i + k] * (gain[k] * 0.6 + 0.4) * a);
      normal[i + k] = normal[i + k] * (1 - a) + (relief[k] + 1) * 127.5 * a;
    }
    rough[i + 1] = rough[i + 1] * (1 - a) + 225 * a;
  }
  console.log(`photo fabric: ${((n / count) * 100).toFixed(1)}% of the texture, gain ${gain.map((v) => v.toFixed(2))}`);
}

// 4. Repaint the lettering.
const LETTERS = { width: 1000, height: 300 };
const WORDS = {
  comet: `
      <path d="M-42-8.5A11.6 11.6 0 1 0-42 8.5"/><circle cx="-26" cy="0" r="11.6"/>
      <path d="M-7 15.1V-11L4.5 4L16-11V15.1" stroke-linejoin="bevel"/>
      <path d="M23 0H44.500A11.6 11.6 0 1 0 41.5 8.2" transform="translate(-1 0)"/>
      <path d="M46-11.600H66M56-11.600V15.1" transform="translate(1.5 0)"/>
    `,
  aeon: `
      <path d="M-62 14L-48-12L-34 14M-56 5H-40"/>
      <path d="M-28 0H-6A11.6 11.6 0 1 0-9.5 8.2"/><circle cx="18" cy="0" r="11.6"/>
      <path d="M40-14V14L62-12V14" stroke-linejoin="bevel"/>`,
};
const drawWord = (word) => sharp(
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="300" viewBox="-68 -20.4 136 40.8">
    <rect x="-68" y="-20.4" width="136" height="40.8" fill="#000"/>
    <g transform="translate(-1.5 0)" fill="none" stroke="#fff" stroke-width="7">${WORDS[word]}</g></svg>`),
).greyscale().raw().toBuffer();
const dot = (v, q, from) => v[0] * from[q * 3] + v[1] * from[q * 3 + 1] + v[2] * from[q * 3 + 2];
for (const logo of LOGOS[shoe] ?? []) {
  const letters = await drawWord(logo.word ?? 'comet');
  const hits = [];
  let front = -Infinity;
  for (let q = 0; q < count; q++) {
    if (!axis[q] || dot(logo.facing, q, facing) < 0.05) continue;
    const x = dot(logo.right, q, pos) * length - logo.at[0];
    const y = dot(logo.up, q, pos) * length - logo.at[1];
    if (Math.abs(x) > logo.clear[0] / 2 || Math.abs(y) > logo.clear[1] / 2) continue;
    const depth = dot(logo.facing, q, pos) * length;
    front = Math.max(front, depth);
    hits.push([q, x, y, depth]);
  }
  for (const [q, x, y, depth] of hits) {
    if (depth < front - 0.12) continue; // hidden surfaces behind the logo
    const edge = Math.min(logo.clear[0] / 2 - Math.abs(x), logo.clear[1] / 2 - Math.abs(y));
    const wipe = smooth(0, 0.007, edge);
    const lx = Math.round((x / logo.width + 0.5) * LETTERS.width);
    const ly = Math.round((0.5 - (y / logo.width) * (LETTERS.width / LETTERS.height)) * LETTERS.height);
    const ink = lx >= 0 && lx < LETTERS.width && ly >= 0 && ly < LETTERS.height ? letters[ly * LETTERS.width + lx] / 255 : 0;
    for (let k = 0; k < 3; k++) {
      const grain = logo.grain ? 1 - logo.grain * 0.62 + logo.grain * weaveAt({ weave: 'nap', pitch: 0.003 }, q) : 1;
      const painted = logo.back[k] * grain * (1 - ink) + logo.ink[k] * ink;
      colour[q * 3 + k] = colour[q * 3 + k] * (1 - wipe) + painted * wipe;
      normal[q * 3 + k] = normal[q * 3 + k] * (1 - wipe) + [128, 128, 255][k] * wipe;
    }
  }
}

const save = async (texture, data) =>
  texture.setImage(await sharp(data, { raw: { width: SIZE, height: SIZE, channels: 3 } }).png().toBuffer()).setMimeType('image/png');
await Promise.all([save(material.getBaseColorTexture(), colour), save(material.getNormalTexture(), normal), save(material.getMetallicRoughnessTexture(), rough)]);
await io.write(output, doc);
console.log('wrote', output);
