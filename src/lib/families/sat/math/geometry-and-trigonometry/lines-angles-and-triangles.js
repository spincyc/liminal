(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const S = node ? require("../../../shared") : root.LiminalFamilyShared;
  const C = node ? require("./common") : (root.LiminalFamilyCommon || {})["sat/math/geometry-and-trigonometry"];
  const families = factory(S, C);
  if (node) module.exports = families;
  else S.register(families);
})(typeof self !== "undefined" ? self : this, function (S, C) {
  "use strict";

  // Lines, angles, and triangles templates (Geometry and Trigonometry), ordered Easy, Medium, Hard.

  const { MINUS, num } = S;
  const {
    P, GEO, isClean, fmt, shown, retry, add, sub, mul, unit, lerp, mid, dist, toRad, centroid, close, angleAt,
    shoelace, fitPoints, r1, seg, measure, name, nameAway, normalAway, sideLabel, angleArc, angleLabel, DOMAIN,
    heading, segHard, packSpread, wrongFor, round4, labelsClash, surd, balanceTwins,
  } = C;

  function polyline(points, width = 1.5) {
    return `<polyline points="${points.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }

  // Parallel-line arrowhead on segment pq, pointing from p toward q.
  function arrow(p, q, at = 0.5) {
    const u = unit(sub(q, p));
    const n = [-u[1], u[0]];
    const tip = add(lerp(p, q, at), mul(u, 4));
    const back = add(tip, mul(u, -7));
    return polyline([add(back, mul(n, 5)), tip, add(back, mul(n, -5))], 1.8);
  }

  /* ====================================== angle-pair-single-step (Easy) */

  // At each crossing of line t with a horizontal line, the four angles are
  // named by the rays that bound them. UR and LL measure φ (t's inclination).
  const QUAD_RAYS = { UR: ["right", "up"], UL: ["left", "up"], LL: ["left", "down"], LR: ["right", "down"] };

  const quadMeasure = (quad, phi) => (quad === "UR" || quad === "LL" ? phi : 180 - phi);

  const NAMED_PAIRS = [
    { a: ["top", "LR"], b: ["bot", "UR"], kind: "same-side interior angles" },
    { a: ["top", "LL"], b: ["bot", "UL"], kind: "same-side interior angles" },
    { a: ["top", "LR"], b: ["bot", "UL"], kind: "alternate interior angles" },
    { a: ["top", "LL"], b: ["bot", "UR"], kind: "alternate interior angles" },
    { a: ["top", "UR"], b: ["bot", "LL"], kind: "alternate exterior angles" },
    { a: ["top", "UL"], b: ["bot", "LR"], kind: "alternate exterior angles" },
    { a: ["top", "UR"], b: ["bot", "UR"], kind: "corresponding angles" },
    { a: ["top", "LL"], b: ["bot", "LL"], kind: "corresponding angles" },
    { a: ["top", "UL"], b: ["bot", "UL"], kind: "corresponding angles" },
    { a: ["top", "LR"], b: ["bot", "LR"], kind: "corresponding angles" },
    { a: ["top", "UR"], b: ["top", "LL"], kind: "vertical angles" },
    { a: ["bot", "UL"], b: ["bot", "LR"], kind: "vertical angles" },
    { a: ["top", "UR"], b: ["top", "UL"], kind: "a linear pair" },
    { a: ["bot", "LL"], b: ["bot", "LR"], kind: "a linear pair" },
  ];

  // Names for the two parallel lines and the transversal.
  const LINE_NAMES = [["ℓ", "m", "t"], ["p", "q", "r"], ["j", "k", "n"], ["a", "b", "c"]];

  function transversalFigure(phi, marks, lines = LINE_NAMES[0]) {
    const yl = 86;
    const ym = 196;
    const up = [Math.cos(toRad(phi)), -Math.sin(toRad(phi))];
    const run = (ym - yl) / Math.tan(toRad(phi));
    const T1 = [200 + run / 2, yl];
    const T2 = add(T1, mul(up, -(ym - yl) / Math.sin(toRad(phi))));
    const rays = { right: [1, 0], left: [-1, 0], up, down: mul(up, -1) };
    const topEnd = add(T1, mul(up, 56));
    const parts = [
      seg([14, yl], [386, yl]),
      seg([14, ym], [386, ym]),
      seg(topEnd, add(T2, mul(up, -56))),
      arrow([14, yl], [386, yl], 0.08),
      arrow([14, ym], [386, ym], 0.08),
      P.text(376, yl - 14, lines[0]),
      P.text(376, ym - 14, lines[1]),
      P.text(topEnd[0] + (up[0] >= 0 ? 12 : -12), topEnd[1] + 2, lines[2]),
    ];
    const at = { top: T1, bot: T2 };
    marks.forEach(({ where, quad, text }) => {
      const vertex = at[where];
      const [first, second] = QUAD_RAYS[quad];
      const p = add(vertex, rays[first]);
      const q = add(vertex, rays[second]);
      const gap = Math.max(28, 15 / Math.sin(toRad(angleAt(vertex, p, q) / 2)));
      parts.push(angleArc(vertex, p, q, 15));
      parts.push(angleLabel(vertex, p, q, text, gap));
    });
    return { parts, T1, T2, rays };
  }

  const QUAD_WORDS = {
    UR: "above the line and to the right of t",
    UL: "above the line and to the left of t",
    LL: "below the line and to the left of t",
    LR: "below the line and to the right of t",
  };

  /* ==================================== crossing-similar-triangles (Medium) */

  const BOWTIE_NAMES = [["A", "B", "C", "D", "E"], ["P", "Q", "R", "S", "T"], ["J", "K", "L", "M", "N"], ["F", "G", "H", "J", "K"]];

  const SCALE_PAIRS = [[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3], [4, 5], [5, 4]];

  // Top triangle ABC (AB horizontal, C below it) and bottom triangle EDC,
  // with E = C + k(C − A) and D = C + k(C − B), so DE ∥ AB, D below-left of C
  // and E below-right. Coordinates are ordinary (y up).
  function bowtie(c, fx, depth, k) {
    const A = [0, 0];
    const B = [c, 0];
    const C = [fx * c, -depth];
    const E = add(C, mul(sub(C, A), k));
    const D = add(C, mul(sub(C, B), k));
    return { A, B, C, D, E };
  }

  // Congruence tick marks across segment pq.
  function ticks(p, q, count = 1, at = 0.5) {
    const u = unit(sub(q, p));
    const n = [-u[1], u[0]];
    const center = lerp(p, q, at);
    const out = [];
    for (let index = 0; index < count; index += 1) {
      const c = add(center, mul(u, (index - (count - 1) / 2) * 5));
      out.push(segHard(add(c, mul(n, 6)), add(c, mul(n, -6)), 1.5));
    }
    return out.join("");
  }

  // Parallel-line arrowheads on segment pq, pointing from p toward q.
  function arrows(p, q, count = 1, at = 0.5) {
    const u = unit(sub(q, p));
    const n = [-u[1], u[0]];
    const center = lerp(p, q, at);
    const out = [];
    for (let index = 0; index < count; index += 1) {
      const tip = add(center, mul(u, 4 + index * 7));
      const back = add(tip, mul(u, -7));
      out.push(polyline([add(back, mul(n, 5)), tip, add(back, mul(n, -5))], 1.8));
    }
    return out.join("");
  }

  /* ------------------------------------------------------------- notation */

  // "(3x + 15)°", or "4x°" when there is no constant.
  const degExpr = (a, b) => (b === 0 ? `${S.lin(a, 0)}°` : `(${S.lin(a, b)})°`);

  /* =================================================== similar triangles */

  const TRIANGLE_NAMES = [
    ["A", "B", "C", "D", "E"],
    ["P", "Q", "R", "S", "T"],
    ["J", "K", "L", "M", "N"],
    ["R", "S", "T", "U", "V"],
  ];

  // All part ratios (XM : MY) for figures drawn to scale; for figures drawn
  // with M at the midpoint, only ratios whose true fraction XM/XY lies
  // between 1/3 and 2/3, so the drawing is noticeably but not absurdly off.
  const PART_RATIOS = [[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3]];

  const MIDPOINT_RATIOS = [[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [3, 5], [5, 3]];

  // Apex X at the top, base YZ at the bottom, M on XY and N on XZ. With
  // `fraction` (XM/XY) and `dims` ({ whole, base }: the labeled side and the
  // base, in the item's units) the triangle is built from those lengths, so
  // every labeled length is drawn to one scale; without them, M and N are
  // drawn at the midpoints so MN reads as a midsegment. Returns null when the
  // lengths make a triangle too flat or too narrow to draw well.
  function cutFigure(t, names, onLeft, shown, fraction = null, dims = null) {
    const [X, Y, Z, M, N] = names;
    let A;
    let B;
    let C;
    if (fraction === null) {
      A = [t.int(150, 250), 40];
      B = [t.int(34, 70), 244];
      C = [t.int(330, 366), 244];
    } else {
      const theta = toRad(t.int(50, 78));
      const Ym = [0, 0];
      const Zm = [dims.base, 0];
      const Xm = onLeft
        ? [dims.whole * Math.cos(theta), dims.whole * Math.sin(theta)]
        : [dims.base - dims.whole * Math.cos(theta), dims.whole * Math.sin(theta)];
      const height = Xm[1];
      const angles = [angleAt(Xm, Ym, Zm), angleAt(Ym, Xm, Zm), angleAt(Zm, Xm, Ym)];
      if (height < 0.42 * dims.base || height > 1.25 * dims.base || Math.min(...angles) < 32) return null;
      const map = fitPoints([Xm, Ym, Zm], 400, 280, 46);
      [A, B, C] = [Xm, Ym, Zm].map(map);
    }
    const f = fraction === null ? t.pick([0.48, 0.5, 0.52]) : fraction;
    const D = lerp(A, B, f);
    const E = lerp(A, C, f);
    const G = centroid([A, B, C]);
    const parts = [
      P.polygon([A, B, C]),
      segHard(D, E),
      arrows(D, E, 1, 0.72),
      arrows(B, C, 1, 0.72),
      nameAway(A, G, X),
      nameAway(B, G, Y),
      nameAway(C, G, Z),
      name(add(D, mul(normalAway(A, B, G), 15)), M),
      name(add(E, mul(normalAway(A, C, G), 15)), N),
    ];
    const words = [];
    const nearSeg = onLeft ? [A, D, X + M] : [A, E, X + N];
    const farSeg = onLeft ? [D, B, M + Y] : [E, C, N + Z];
    if (shown.near !== undefined) {
      parts.push(sideLabel(nearSeg[0], nearSeg[1], G, num(shown.near)));
      words.push(`${nearSeg[2]} = ${num(shown.near)}`);
    }
    if (shown.far !== undefined) {
      parts.push(sideLabel(farSeg[0], farSeg[1], G, num(shown.far)));
      words.push(`${farSeg[2]} = ${num(shown.far)}`);
    }
    if (shown.cut !== undefined) {
      parts.push(measure(add(mid(D, E), [0, -12]), num(shown.cut)));
      words.push(`${M}${N} = ${num(shown.cut)}`);
    }
    if (shown.base !== undefined) {
      parts.push(measure(add(mid(B, C), [0, 18]), num(shown.base)));
      words.push(`${Y}${Z} = ${num(shown.base)}`);
    }
    const alt =
      `Triangle ${X}${Y}${Z} with ${X} at the top and ${Y}${Z} as the base. ${M} is on side ${X}${Y}, ` +
      `${N} is on side ${X}${Z}, and arrow marks show ${M}${N} parallel to ${Y}${Z}.` +
      `${words.length ? ` Labeled lengths: ${words.join(", ")}.` : ""} ` +
      (fraction === null
        ? `${M} and ${N} are drawn at the midpoints of their sides, so ${M}${N} looks like half of ${Y}${Z}.`
        : `The figure is drawn to scale.`);
    return { svg: S.svg(400, 280, parts, alt), alt, notToScale: fraction === null };
  }

  // Builds a real triangle whose side through the cut has length `side`,
  // base `base`, and a 64° base angle; cuts it parallel to the base at
  // distance `near` from the apex; measures the cut and the areas.
  function parallelCut(side, base, near) {
    const Yp = [0, 0];
    const Zp = [base, 0];
    const Xp = [side * Math.cos(toRad(64)), side * Math.sin(toRad(64))];
    const Mp = add(Xp, mul(unit(sub(Yp, Xp)), near));
    const s = (Xp[1] - Mp[1]) / (Xp[1] - Zp[1]);
    const Np = lerp(Xp, Zp, s);
    return {
      cut: dist(Mp, Np),
      small: shoelace([Xp, Mp, Np]),
      whole: shoelace([Xp, Yp, Zp]),
    };
  }

  /* =============================================== angle chase, not to scale */

  const OPPOSITE = { UR: "LL", LL: "UR", UL: "LR", LR: "UL" };

  const PAIRS = [
    { top: "LR", bot: "UR", rel: "supp", kind: "same-side interior" },
    { top: "LL", bot: "UL", rel: "supp", kind: "same-side interior" },
    { top: "UR", bot: "LR", rel: "supp", kind: "same-side exterior" },
    { top: "UL", bot: "LL", rel: "supp", kind: "same-side exterior" },
    { top: "LR", bot: "UL", rel: "equal", kind: "alternate interior" },
    { top: "LL", bot: "UR", rel: "equal", kind: "alternate interior" },
    { top: "UR", bot: "LL", rel: "equal", kind: "alternate exterior" },
    { top: "UL", bot: "LR", rel: "equal", kind: "alternate exterior" },
    { top: "UR", bot: "UR", rel: "equal", kind: "corresponding" },
    { top: "LL", bot: "LL", rel: "equal", kind: "corresponding" },
    { top: "UL", bot: "UL", rel: "equal", kind: "corresponding" },
    { top: "LR", bot: "LR", rel: "equal", kind: "corresponding" },
  ];

  // Parallel lines ℓ (top) and m, crossed by t. With `phiTrue` (t's true
  // inclination) the figure is drawn to scale; without it, t is drawn within
  // a few degrees of perpendicular so every angle looks like a right angle.
  function transversalFigureHard(t, marks, phiTrue = null, lines = LINE_NAMES[0]) {
    const yl = 86;
    const ym = 196;
    const phiDrawn = phiTrue === null ? 90 + t.pick([-1, 1]) * t.int(3, 6) : phiTrue;
    const up = heading(phiDrawn);
    // Center the crossing segment horizontally so steep and shallow t both fit.
    const run = (ym - yl) / Math.tan(toRad(phiDrawn));
    const T1 = [200 + run / 2 + t.int(-12, 12), yl];
    const T2 = add(T1, mul(up, -(ym - yl) / Math.sin(toRad(phiDrawn))));
    const rays = { right: [1, 0], left: [-1, 0], up, down: mul(up, -1) };
    const reach = phiTrue === null ? 62 : 50;
    const topEnd = add(T1, mul(up, reach));
    const parts = [
      segHard([14, yl], [386, yl]),
      segHard([14, ym], [386, ym]),
      segHard(topEnd, add(T2, mul(up, -reach))),
      arrows([14, yl], [386, yl], 1, 0.08),
      arrows([14, ym], [386, ym], 1, 0.08),
      P.text(376, yl - 14, lines[0]),
      P.text(376, ym - 14, lines[1]),
      P.text(topEnd[0] + (up[0] >= 0 ? 12 : -12), topEnd[1] + 2, lines[2]),
    ];
    marks.forEach(({ at, quad, text }) => {
      const vertex = at === "top" ? T1 : T2;
      const [first, second] = QUAD_RAYS[quad];
      const p = add(vertex, rays[first]);
      const q = add(vertex, rays[second]);
      // Keep the label clear of both rays, however narrow the angle.
      const gap = Math.max(28, 15 / Math.sin(toRad(angleAt(vertex, p, q) / 2)));
      parts.push(angleArc(vertex, p, q, 15));
      parts.push(angleLabel(vertex, p, q, text, gap));
    });
    const described = marks
      .map(({ at, quad, text }) => `at line ${at === "top" ? lines[0] : lines[1]}, the angle ${QUAD_WORDS[quad].replace(/ t$/, ` ${lines[2]}`)} is labeled ${text}`)
      .join("; ");
    const alt =
      `Horizontal lines ${lines[0]} (top) and ${lines[1]} (bottom), marked parallel with arrows, are crossed by line ${lines[2]}` +
      (phiTrue === null
        ? `, which is drawn almost perpendicular to them, so every angle at the two intersections looks like a right angle. `
        : `, which is drawn to scale, slanting ${phiTrue < 90 ? "up to the right" : "up to the left"}. `) +
      `${described.charAt(0).toUpperCase()}${described.slice(1)}.`;
    if (labelsClash(parts, 400, 270)) return null;
    return { svg: S.svg(400, 270, parts, alt), alt, notToScale: phiTrue === null };
  }

  function transversalItem(t, numeric, accurate) {
    // A figure not drawn to scale always offers the answer its drawing suggests.
    const choose = (correct, list) => wrongFor(t, numeric, correct, list, { keep: accurate ? 0 : 1, whole: true, positive: true });
    for (;;) {
      const lines = t.pick(LINE_NAMES);
      const [L1, L2, L3] = lines;
      // Not to scale: t is drawn near 90°, so keep its true inclination 12°–28°
      // away from that; to scale: any clearly slanted inclination.
      const phi = accurate
        ? (t.chance(0.5) ? t.int(38, 76) : t.int(104, 142))
        : (t.chance(0.5) ? t.int(62, 78) : t.int(102, 118));
      const pair = t.chance(accurate ? 0.7 : 0.6) ? t.pick(PAIRS.slice(0, 4)) : t.pick(PAIRS.slice(4));
      const th1 = quadMeasure(pair.top, phi);
      const th2 = quadMeasure(pair.bot, phi);
      const x = t.int(6, 24);
      const a1 = t.int(2, 7);
      const a2 = t.int(2, 7);
      if (a1 === a2) continue;
      const b1 = th1 - a1 * x;
      const b2 = th2 - a2 * x;
      if (!b1 || !b2 || Math.abs(b1) > 60 || Math.abs(b2) > 60) continue;
      const supp = pair.rel === "supp";
      const e1 = degExpr(a1, b1);
      const e2 = degExpr(a2, b2);
      const xSwap = supp ? (b2 - b1) / (a1 - a2) : (180 - b1 - b2) / (a1 + a2);
      // The swapped relationship must give a whole x and real angles to be a
      // believable wrong answer.
      const swapOk = Number.isInteger(xSwap) && xSwap >= 2 &&
        [a1 * xSwap + b1, a2 * xSwap + b2].every((value) => value > 5 && value < 175);
      if (!numeric && !swapOk) continue;
      // A drawing to scale shows every angle's size, so it asks only for x.
      const askY = !accurate && t.chance(0.45);
      const intro = t.pick([
        `In the figure shown, line ${L1} is parallel to line ${L2}.`,
        `In the figure shown, lines ${L1} and ${L2} are parallel, and line ${L3} intersects both of them.`,
      ]);
      const relationText = supp
        ? `The angles labeled ${e1} and ${e2} are ${pair.kind} angles, so they are supplementary${accurate ? "" : ", even though the figure makes them look equal"}.`
        : `The angles labeled ${e1} and ${e2} are ${pair.kind} angles, so they are equal.`;
      const equation = supp ? `${S.lin(a1 + a2, b1 + b2)} = 180` : `${S.lin(a1, b1)} = ${S.lin(a2, b2)}`;
      const solveStep = `${supp ? `${S.lin(a1, b1)} + ${S.lin(a2, b2)} = 180` : equation}, so x = ${x}.`;
      const geometry = (quad) => {
        const upRay = [Math.cos(toRad(phi)), Math.sin(toRad(phi))];
        const rays = { right: [1, 0], left: [-1, 0], up: upRay, down: mul(upRay, -1) };
        return angleAt([0, 0], rays[QUAD_RAYS[quad][0]], rays[QUAD_RAYS[quad][1]]);
      };
      const common = {
        responseType: numeric ? "numeric" : "multiple-choice",
        estimatedSeconds: 110,
        stimulus: null,
        hint: "Which labeled angles are guaranteed equal by the parallel lines, and which are not?",
        principles: [
          "When a line crosses two parallel lines, corresponding, alternate interior, and alternate exterior angles are equal.",
          "Same-side interior angles, and same-side exterior angles, are supplementary.",
          "A figure marked not drawn to scale can make angles look right or equal when they are not; a figure without that note can be trusted.",
        ],
      };

      if (!askY) {
        const xFig = (90 - b1) / a1;
        if (!accurate && (!Number.isInteger(xFig) || xFig <= 0)) continue;
        // Sign slip while solving a1x + b1 = a2x + b2.
        const xSlip = supp ? null : (b1 + b2) / (a1 - a2);
        const wrong = choose(x, [
          [accurate ? null : xFig, `Sets ${e1} equal to 90 because line ${L3} looks perpendicular to ${L1} and ${L2} in the figure; the figure is not drawn to scale.`],
          [swapOk ? xSwap : null, supp
            ? `Sets the two labeled angles equal, but ${pair.kind} angles are supplementary.`
            : `Makes the two labeled angles add to 180°, but ${pair.kind} angles are equal.`],
          [th1, `Gives the measure of the angle labeled ${e1}, not the value of x.`],
          [th2, `Gives the measure of the angle labeled ${e2}, not the value of x.`],
          [supp && Number.isInteger((90 - b1 - b2) / (a1 + a2)) ? (90 - b1 - b2) / (a1 + a2) : null,
            `Makes the two labeled angles complementary (sum 90°) instead of supplementary.`],
          [xSlip !== null && Number.isInteger(xSlip) ? xSlip : null, "Moves a constant to the other side without changing its sign while solving."],
        ]);
        if (!wrong) continue;
        const figure = transversalFigureHard(t, [{ at: "top", quad: pair.top, text: e1 }, { at: "bot", quad: pair.bot, text: e2 }], accurate ? phi : null, lines);
        if (!figure) continue;
        return {
          ...common,
          figure,
          // A grid-in names the labeled angles in words too.
          stem: numeric
            ? `${intro} The angles labeled ${e1} and ${e2} are formed where line ${L3} crosses lines ${L1} and ${L2}. What is the value of x?`
            : `${intro} What is the value of x?`,
          correct: x,
          wrong,
          explanation:
            `${relationText} ${solveStep} Each angle then measures ${th1}° and ${th2}°` +
            (accurate ? ", as the figure shows." : `; line ${L3} only looks perpendicular because the figure is not drawn to scale.`),
          steps: [
            `Locate the labeled angles: one is ${QUAD_WORDS[pair.top].replace("the line", L1).replace(/ t$/, ` ${L3}`)}, the other ${QUAD_WORDS[pair.bot].replace("the line", L2).replace(/ t$/, ` ${L3}`)}.`,
            `They are ${pair.kind} angles, so they are ${supp ? "supplementary" : "equal"}.`,
            `Write the equation: ${supp ? `(${S.lin(a1, b1)}) + (${S.lin(a2, b2)}) = 180` : equation}.`,
            `Solve: x = ${x}.`,
          ],
          trap: accurate
            ? `${supp ? "Setting the angles equal" : "Making the angles add to 180°"} uses the wrong relationship; ${pair.kind} angles are ${supp ? "supplementary" : "equal"}.`
            : `Line ${L3} looks perpendicular in the figure, which is not drawn to scale, so both angles look like 90°. ` +
              `${supp ? "Setting them equal" : "Making them add to 180°"} uses the wrong relationship.`,
          verify: () => close(a1 * x + b1, geometry(pair.top)) && close(a2 * x + b2, geometry(pair.bot)),
        };
      }

      // Third angle y at one of the intersections (not-to-scale figures only).
      const atTop = t.chance(0.5);
      const own = atTop ? pair.top : pair.bot;
      const q3 = t.pick(["UR", "UL", "LL", "LR"].filter((quad) => quad !== own));
      const y = quadMeasure(q3, phi);
      const vertical = OPPOSITE[own] === q3;
      const ownExpr = atTop ? e1 : e2;
      const ownValue = atTop ? th1 : th2;
      let ySwap = null;
      if (swapOk) {
        const swapped = atTop ? a1 * xSwap + b1 : a2 * xSwap + b2;
        const candidate = vertical ? swapped : 180 - swapped;
        if (swapped > 0 && swapped < 180 && candidate > 0 && candidate < 180) ySwap = candidate;
      }
      const wrong = choose(y, [
        [90, `Reads the angle marked y° as a right angle because line ${L3} looks perpendicular in the figure; the figure is not drawn to scale.`],
        [ySwap, supp
          ? `Sets the two labeled angles equal instead of supplementary, then carries the wrong x through to y.`
          : `Makes the two labeled angles add to 180° instead of setting them equal, then carries the wrong x through to y.`],
        [180 - y, `Gives the supplement of y; the angle marked y° and the angle labeled ${ownExpr} ${vertical ? "are vertical angles" : "form a linear pair"}.`],
        [x, "Gives the value of x instead of y."],
      ]);
      if (!wrong) continue;
      const marks = [
        { at: "top", quad: pair.top, text: e1 },
        { at: "bot", quad: pair.bot, text: e2 },
        { at: atTop ? "top" : "bot", quad: q3, text: "y°" },
      ];
      const figure = transversalFigureHard(t, marks, null, lines);
      if (!figure) continue;
      return {
        ...common,
        figure,
        stem: numeric
          ? `${intro} The angles labeled ${e1}, ${e2}, and y° are formed where line ${L3} crosses lines ${L1} and ${L2}. What is the value of y?`
          : `${intro} What is the value of y?`,
        correct: y,
        wrong,
        explanation:
          `${relationText} ${solveStep} The angle labeled ${ownExpr} measures ${ownValue}°. The angle marked y° ` +
          `${vertical ? `is vertical to it, so y = ${ownValue}` : `forms a linear pair with it, so y = 180 − ${ownValue} = ${y}`}. ` +
          `The figure is not drawn to scale; no angle here is a right angle.`,
        steps: [
          `The labeled angles are ${pair.kind} angles, so they are ${supp ? "supplementary" : "equal"}.`,
          solveStep,
          `The angle labeled ${ownExpr} measures ${ownValue}°.`,
          vertical ? `y° is vertical to it: y = ${ownValue}.` : `y° forms a linear pair with it: y = 180 − ${ownValue} = ${y}.`,
        ],
        trap: `Line ${L3} looks perpendicular in the figure, which is not drawn to scale, so y looks like 90.`,
        verify: () =>
          close(a1 * x + b1, geometry(pair.top)) && close(a2 * x + b2, geometry(pair.bot)) && close(y, geometry(q3)),
      };
    }
  }

  const ISO_NAMES = [["A", "B", "C", "D"], ["P", "Q", "R", "S"], ["J", "K", "L", "M"]];

  // Isosceles triangle (apex top) with the base extended past the right
  // vertex. With `apexTrue` it is drawn to scale; otherwise it is drawn so the
  // apex looks right-angled or the triangle looks equilateral.
  function isoscelesFigure(t, look, names, apexText, extText, apexTrue = null) {
    const [A, B, C, D] = names;
    const baseY = 214;
    let w;
    let height;
    if (apexTrue === null) {
      w = look === "right" ? t.int(92, 100) : t.int(78, 86);
      height = w * Math.tan(toRad(look === "right" ? 45 + t.pick([-2, -1, 1, 2]) : 60 + t.pick([-1, 0, 1])));
    } else {
      const slope = Math.tan(toRad(apexTrue / 2));
      w = Math.min(100, 165 * slope);
      height = w / slope;
    }
    const Bp = [t.int(44, 66), baseY];
    const Cp = [Bp[0] + 2 * w, baseY];
    const Ap = [Bp[0] + w, baseY - height];
    const Dp = [Cp[0] + 88, baseY];
    // Apex label deep enough that the triangle is wide enough to hold it.
    const depth = apexTrue === null
      ? (look === "right" ? 44 : 60)
      : Math.min(0.72 * height, Math.max(44, 42 / Math.tan(toRad(apexTrue / 2))));
    const parts = [
      segHard(Ap, Bp),
      segHard(Ap, Cp),
      segHard(Bp, Dp),
      ticks(Ap, Bp),
      ticks(Ap, Cp),
      angleArc(Ap, Bp, Cp, 18),
      measure(add(Ap, [0, depth]), apexText, "middle", 14),
      angleArc(Cp, Ap, Dp, 16),
      angleLabel(Cp, Ap, Dp, extText, 30, 14),
      name(add(Ap, [0, -15]), A),
      name(add(Bp, [-10, 14]), B),
      name(add(Cp, [0, 17]), C),
      name(add(Dp, [0, 17]), D),
    ];
    const alt =
      `Triangle ${A}${B}${C} with ${A} at the top; tick marks show ${A}${B} = ${A}${C}. Side ${B}${C} is extended past ${C} to ${D}. ` +
      `Angle ${B}${A}${C} is labeled ${apexText} and exterior angle ${A}${C}${D} is labeled ${extText}. ` +
      (apexTrue !== null
        ? "The figure is drawn to scale."
        : look === "right"
          ? `The triangle is drawn so that angle ${B}${A}${C} looks like a right angle.`
          : "The triangle is drawn so that it looks equilateral.");
    return { svg: S.svg(400, 250, parts, alt), alt, notToScale: apexTrue === null };
  }

  function isoscelesGeometry(apexDegrees) {
    const half = toRad(apexDegrees / 2);
    const A = [0, 10];
    const B = [-10 * Math.tan(half), 0];
    const C = [10 * Math.tan(half), 0];
    const D = [C[0] + 5, 0];
    return { base: angleAt(B, A, C), ext: angleAt(C, A, D), equalSides: close(dist(A, B), dist(A, C)) };
  }

  function isoscelesItem(t, numeric, accurate) {
    // A figure not drawn to scale always offers the answer its drawing suggests.
    const choose = (correct, list) => wrongFor(t, numeric, correct, list, { keep: accurate ? 0 : 1, whole: true, positive: true });
    for (;;) {
      const names = t.pick(ISO_NAMES);
      const [A, B, C, D] = names;
      const look = t.pick(["right", "equilateral"]);
      // Not to scale: the true vertex angle stays 16°–26° from the look it
      // imitates. To scale: any vertex angle the drawing can hold.
      const apex = t.pick(accurate
        ? [44, 48, 52, 56, 64, 68, 72, 76, 80, 84, 96, 100, 104, 108, 112, 116, 120, 124, 128]
        : look === "right"
          ? [64, 68, 72, 76, 104, 108, 112, 116]
          : [36, 40, 44, 76, 80, 84]);
      const baseAngle = 90 - apex / 2;
      const ext = 90 + apex / 2;
      const x = t.int(8, 30);
      const a = t.int(1, 4);
      const c = t.int(2, 6);
      if (2 * c === a) continue;
      const b = apex - a * x;
      const d = ext - c * x;
      if (!b || !d || Math.abs(b) > 70 || Math.abs(d) > 70) continue;
      // A drawing to scale shows the angles' sizes, so it asks only for x.
      const askX = accurate || t.chance(0.4);
      const apexText = degExpr(a, b);
      const extText = degExpr(c, d);
      const lookAngle = look === "right" ? 90 : 60;
      // Tick marks misread: angles A and B taken as the equal pair, so ACD = 2·A.
      const xMis = (2 * b - d) / (c - 2 * a);
      const baseMis = Number.isInteger(xMis) ? a * xMis + b : null;
      // ACD treated as supplementary to the apex angle.
      const xSup = (180 - b - d) / (a + c);
      const baseSup = Number.isInteger(xSup) ? 180 - (c * xSup + d) : null;
      const xFig = (lookAngle - b) / a;
      const statesEqual = t.chance(0.6);
      const intro = statesEqual
        ? `In the figure shown, ${A}${B} = ${A}${C}, and point ${D} lies on the extension of ${B}${C} beyond ${C}.`
        : `In the figure shown, points ${B}, ${C}, and ${D} lie on a line.`;
      const misReason = `Takes angles ${A} and ${B} as the equal pair; since ${A}${B} = ${A}${C}, the equal angles are at ${B} and ${C}.`;
      const supReason = `Treats angle ${A}${C}${D} as supplementary to angle ${B}${A}${C}; it is supplementary to angle ${A}${C}${B}.`;
      const common = {
        responseType: numeric ? "numeric" : "multiple-choice",
        estimatedSeconds: 120,
        stimulus: null,
        hint: `Which two angles of the triangle do the tick marks make equal, and how is angle ${A}${C}${D} related to them?`,
        explanation:
          `Because ${A}${B} = ${A}${C}, the base angles at ${B} and ${C} are equal. Angle ${A}${C}${D} is supplementary to angle ${A}${C}${B}, ` +
          `so each base angle is 180 − (${S.lin(c, d)}). The exterior angle also equals the sum of the two remote interior angles: ` +
          `${S.lin(c, d)} = (${S.lin(a, b)}) + 180 − (${S.lin(c, d)}). This simplifies to ${S.lin(2 * c - a, 2 * d - b)} = 180, so x = ${x}. ` +
          `Then angle ${B}${A}${C} = ${apex}°, angle ${A}${C}${D} = ${ext}°, and angle ${A}${B}${C} = ${baseAngle}°.` +
          (accurate
            ? ""
            : ` The figure is not drawn to scale: ${look === "right" ? `angle ${B}${A}${C} only looks like a right angle.` : "the triangle only looks equilateral."}`),
        steps: [
          `${A}${B} = ${A}${C}, so angle ${A}${B}${C} = angle ${A}${C}${B}; call each b.`,
          `Linear pair at ${C}: b = 180 − (${S.lin(c, d)}).`,
          `Exterior angle: ${S.lin(c, d)} = (${S.lin(a, b)}) + b, which gives ${S.lin(2 * c - a, 2 * d - b)} = 180.`,
          `x = ${x}, so angle ${A}${B}${C} = 180 − ${ext} = ${baseAngle}°.`,
        ],
        principles: [
          "Angles opposite congruent sides of a triangle are congruent.",
          "An exterior angle of a triangle equals the sum of the two remote interior angles and is supplementary to the adjacent interior angle.",
        ],
        trap: accurate
          ? `Taking angles ${A} and ${B} as the equal pair, or treating angle ${A}${C}${D} as supplementary to the vertex angle, sets up the wrong equation.`
          : look === "right"
            ? `Angle ${B}${A}${C} looks like a right angle in the figure, which is not drawn to scale; it measures ${apex}°.`
            : `The triangle looks equilateral in the figure, which is not drawn to scale; its angles are ${apex}°, ${baseAngle}°, and ${baseAngle}°.`,
        figure: isoscelesFigure(t, look, names, apexText, extText, accurate ? apex : null),
      };
      const check = () => {
        const g = isoscelesGeometry(a * x + b);
        return g.equalSides && close(g.ext, c * x + d) && close(g.base, baseAngle);
      };
      if (askX) {
        if (!accurate && (!Number.isInteger(xFig) || xFig <= 0)) continue;
        const wrong = choose(x, [
          [accurate ? null : xFig, look === "right"
            ? `Sets ${apexText} equal to 90 because angle ${B}${A}${C} looks like a right angle in the figure; the figure is not drawn to scale.`
            : `Sets ${apexText} equal to 60 because the triangle looks equilateral in the figure; the figure is not drawn to scale.`],
          [Number.isInteger(xMis) && xMis > 0 ? xMis : null, misReason],
          [Number.isInteger(xSup) && xSup > 0 ? xSup : null, supReason],
          [baseAngle, `Gives the measure of angle ${A}${B}${C} instead of the value of x.`],
          [apex, `Gives the measure of angle ${B}${A}${C} instead of the value of x.`],
        ]);
        if (!wrong) continue;
        return {
          ...common,
          stem: numeric
            ? `${intro} Angle ${B}${A}${C} measures ${apexText}, and angle ${A}${C}${D} measures ${extText}. What is the value of x?`
            : `${intro} What is the value of x?`,
          correct: x,
          wrong,
          verify: check,
        };
      }
      const wrong = choose(baseAngle, [
        [look === "right" ? 45 : 60, look === "right"
          ? `Reads angle ${B}${A}${C} as a right angle, as the figure suggests, making each base angle 45°; the figure is not drawn to scale.`
          : "Treats the triangle as equilateral because it looks equilateral in the figure; the figure is not drawn to scale."],
        [baseMis !== null && baseMis > 0 && baseMis < 90 ? baseMis : null, misReason],
        [baseSup !== null && baseSup > 0 && baseSup < 90 ? baseSup : null, supReason],
        [apex, `Gives the measure of angle ${B}${A}${C}, the vertex angle, instead of angle ${A}${B}${C}.`],
        [x, "Gives the value of x instead of the angle's measure."],
        [ext, `Gives the measure of exterior angle ${A}${C}${D} instead of angle ${A}${B}${C}.`],
      ]);
      if (!wrong) continue;
      return {
        ...common,
        stem: `${intro} What is the measure, in degrees, of angle ${A}${B}${C}?`,
        correct: baseAngle,
        wrong,
        verify: check,
      };
    }
  }

  const BEND_NAMES = [["Q", "P", "R"], ["A", "B", "C"], ["J", "K", "L"], ["E", "F", "G"]];

  // Parallel lines with a bend point between them. With `truth` ({ alpha,
  // beta }) the bend is drawn to scale; otherwise it is drawn so the angle at
  // the bend looks like a right angle and the two outer angles look equal.
  function bendFigure(t, names, labels, truth = null, lines = LINE_NAMES[0]) {
    const [Qn, Pn, Rn] = names;
    const yl = 52;
    const ym = 212;
    const alphaDrawn = truth ? truth.alpha : t.int(42, 48);
    const betaDrawn = truth ? truth.beta : 90 - alphaDrawn + t.int(-2, 2);
    const qx = t.int(62, 100);
    const rx = t.int(62, 100);
    const ca = Math.cos(toRad(alphaDrawn));
    const sa = Math.sin(toRad(alphaDrawn));
    const cb = Math.cos(toRad(betaDrawn));
    const sb = Math.sin(toRad(betaDrawn));
    const det = ca * sb + cb * sa;
    const s = ((rx - qx) * sb + (ym - yl) * cb) / det;
    const flip = t.chance(0.5);
    const toward = [flip ? -1 : 1, 0];
    // Labels sit far enough along each bisector to clear both rays.
    const gap = (vertex, p, q, least) => Math.max(least, 15 / Math.sin(toRad(angleAt(vertex, p, q) / 2)));
    // The bend slides along the lines until no label overprints another or
    // runs off the drawing.
    for (const dx of [0, 30, 60, 90, 120, -30]) {
      const fx = (point) => (flip ? [400 - point[0] - dx, point[1]] : [point[0] + dx, point[1]]);
      const Q = fx([qx, yl]);
      const R = fx([rx, ym]);
      const Pt = fx([qx + s * ca, yl + s * sa]);
      if ([Q, R, Pt].some(([x]) => x < 24 || x > 376)) continue;
      const parts = [
        segHard([12, yl], [388, yl]),
        segHard([12, ym], [388, ym]),
        segHard(Q, Pt),
        segHard(Pt, R),
        arrows(flip ? [388, yl] : [12, yl], flip ? [12, yl] : [388, yl], 1, 0.85),
        arrows(flip ? [388, ym] : [12, ym], flip ? [12, ym] : [388, ym], 1, 0.85),
        P.text(flip ? 22 : 378, yl - 14, lines[0]),
        P.text(flip ? 22 : 378, ym - 14, lines[1]),
        angleArc(Q, add(Q, toward), Pt, 20),
        angleArc(R, add(R, toward), Pt, 20),
        angleArc(Pt, Q, R, 18),
        angleLabel(Q, add(Q, toward), Pt, labels.Q, gap(Q, add(Q, toward), Pt, 38)),
        angleLabel(R, add(R, toward), Pt, labels.R, gap(R, add(R, toward), Pt, 38)),
        angleLabel(Pt, Q, R, labels.P, gap(Pt, Q, R, 32)),
        name(add(Q, [0, -15]), Qn),
        name(add(R, [0, 17]), Rn),
        name(add(Pt, [flip ? -15 : 15, 0]), Pn),
      ];
      if (labelsClash(parts, 400, 264)) continue;
      const [l1, l2] = lines;
      const alt =
        `Horizontal parallel lines ${l1} (top) and ${l2} (bottom), marked with arrows. Point ${Qn} is on ${l1}, point ${Rn} is on ${l2}, and point ${Pn} ` +
        `lies between the lines; segments ${Qn}${Pn} and ${Pn}${Rn} form a bend. The angle between ${l1} and ${Qn}${Pn} is labeled ${labels.Q}, ` +
        `the angle between ${l2} and ${Rn}${Pn} is labeled ${labels.R}, and angle ${Qn}${Pn}${Rn} is labeled ${labels.P}. ` +
        (truth
          ? "The figure is drawn to scale."
          : `The bend is drawn so that angle ${Qn}${Pn}${Rn} looks like a right angle and the angles at ${Qn} and ${Rn} look equal.`);
      return { svg: S.svg(400, 264, parts, alt), alt, notToScale: !truth };
    }
    return null;
  }

  function bendGeometry(alpha, beta) {
    const Q = [0, 0];
    const Pt = [60 / Math.tan(toRad(alpha)), -60];
    const R = [Pt[0] - 40 / Math.tan(toRad(beta)), -100];
    return {
      atQ: angleAt(Q, [1, 0], Pt),
      atR: angleAt(R, add(R, [1, 0]), Pt),
      atP: angleAt(Pt, Q, R),
    };
  }

  function bendItem(t, numeric, accurate) {
    // A figure not drawn to scale always offers the answer its drawing suggests.
    const choose = (correct, list) => wrongFor(t, numeric, correct, list, { keep: accurate ? 0 : 1, whole: true, positive: true });
    for (;;) {
      const names = t.pick(BEND_NAMES);
      const lines = t.pick(LINE_NAMES);
      const [L1, L2] = lines;
      const [Qn, Pn, Rn] = names;
      // Not to scale: both outer angles are drawn near 45° and the bend near
      // 90°, so keep each outer angle within 15° of 45° and the bend 12°–28°
      // from 90°. To scale: a wider range, drawn as it is.
      const alpha = accurate ? t.int(24, 70) : t.int(30, 60);
      const beta = accurate ? t.int(24, 70) : t.int(30, 60);
      const sum = alpha + beta;
      if (accurate ? Math.abs(sum - 90) < 8 || sum > 135 : Math.abs(sum - 90) < 12 || Math.abs(sum - 90) > 28 || Math.abs(alpha - beta) < 9) continue;
      // A drawing to scale shows every angle's size, so it asks only for x in an expression.
      const kind = accurate ? "expr" : t.pick(["bend", "arm", "expr"]);
      const angleName = `${Qn}${Pn}${Rn}`;
      const intro = `In the figure shown, line ${L1} is parallel to line ${L2}.`;
      const auxiliary =
        `Draw a line through ${Pn} parallel to ${L1} and ${L2}. It splits angle ${angleName} into two parts: one is an alternate interior ` +
        `angle to the angle at ${Qn}, the other to the angle at ${Rn}. So angle ${angleName} equals the sum of the angles at ${Qn} and ${Rn}.`;
      const triReason = `Treats the angles at ${Qn}, ${Pn}, and ${Rn} as the three angles of a triangle, making them sum to 180°.`;
      const fullReason = `Makes the three angles sum to 360°, which holds only when the angles at ${Qn} and ${Rn} are measured on the other side of the segments.`;
      const common = {
        responseType: numeric ? "numeric" : "multiple-choice",
        estimatedSeconds: 115,
        stimulus: null,
        hint: `Angle ${angleName} can be split into two pieces. What could each piece be matched with?`,
        principles: [
          "Alternate interior angles formed by a transversal of parallel lines are equal.",
          "A line through the bend parallel to the given lines splits the bend angle into two such angles.",
        ],
      };
      const g = () => bendGeometry(alpha, beta);

      if (kind === "bend") {
        const labels = { Q: `${alpha}°`, R: `${beta}°`, P: "x°" };
        const larger = Math.max(alpha, beta);
        const wrong = choose(sum, [
          [90, `Reads angle ${angleName} as a right angle, as it looks in the figure; the figure is not drawn to scale.`],
          [180 - sum, triReason],
          [larger, `Matches angle ${angleName} with the ${larger}° angle alone, missing the part of it that matches the other marked angle.`],
        ]);
        if (!wrong) continue;
        const figure = bendFigure(t, names, labels, null, lines);
        if (!figure) continue;
        return {
          ...common,
          figure,
          stem: numeric
            ? `${intro} The angle between line ${L1} and segment ${Qn}${Pn} measures ${alpha}°, and the angle between line ${L2} and segment ${Rn}${Pn} measures ${beta}°. What is the value of x?`
            : `${intro} What is the value of x?`,
          correct: sum,
          wrong,
          explanation: `${auxiliary} x = ${alpha} + ${beta} = ${sum}. The angle only looks like a right angle because the figure is not drawn to scale.`,
          steps: [
            `Add a line through ${Pn} parallel to ${L1} and ${L2}.`,
            `The upper part of angle ${angleName} equals the ${alpha}° angle (alternate interior angles).`,
            `The lower part equals the ${beta}° angle (alternate interior angles).`,
            `x = ${alpha} + ${beta} = ${sum}.`,
          ],
          trap: `Angle ${angleName} looks like a right angle in the figure, which is not drawn to scale, and there is no triangle whose angles sum to 180°.`,
          verify: () => close(g().atP, sum) && close(g().atQ, alpha) && close(g().atR, beta),
        };
      }

      if (kind === "arm") {
        const labels = { Q: "x°", R: `${beta}°`, P: `${sum}°` };
        const wrong = choose(alpha, [
          [beta, `Takes the angles at ${Qn} and ${Rn} as equal because they look equal in the figure; the figure is not drawn to scale.`],
          [180 - sum - beta > 0 ? 180 - sum - beta : null, triReason],
          [360 - sum - beta < 180 ? 360 - sum - beta : null, fullReason],
          [sum, `Gives the measure of angle ${angleName} instead of x.`],
        ]);
        if (!wrong) continue;
        const figure = bendFigure(t, names, labels, null, lines);
        if (!figure) continue;
        return {
          ...common,
          figure,
          stem: numeric
            ? `${intro} Angle ${angleName} measures ${sum}°, and the angle between line ${L2} and segment ${Rn}${Pn} measures ${beta}°. What is the value of x?`
            : `${intro} What is the value of x?`,
          correct: alpha,
          wrong,
          explanation: `${auxiliary} So x + ${beta} = ${sum}, and x = ${alpha}. The angles at ${Qn} and ${Rn} only look equal because the figure is not drawn to scale.`,
          steps: [
            `Add a line through ${Pn} parallel to ${L1} and ${L2}.`,
            `Angle ${angleName} is the sum of the angles at ${Qn} and ${Rn}: ${sum} = x + ${beta}.`,
            `Solve: x = ${sum} − ${beta} = ${alpha}.`,
          ],
          trap: `The angles at ${Qn} and ${Rn} look equal in the figure, which is not drawn to scale; and the three marked angles do not form a triangle.`,
          verify: () => close(g().atQ, alpha) && close(g().atP, sum),
        };
      }

      const x = t.int(5, 22);
      const a1 = t.int(1, 4);
      const a3 = t.int(2, 6);
      if (a1 === a3) continue;
      const b1 = alpha - a1 * x;
      const b3 = sum - a3 * x;
      if (!b1 || !b3 || Math.abs(b1) > 70 || Math.abs(b3) > 70) continue;
      const labels = { Q: degExpr(a1, b1), R: `${beta}°`, P: degExpr(a3, b3) };
      const xFig = (90 - b3) / a3;
      if (!accurate && (!Number.isInteger(xFig) || xFig <= 0)) continue;
      const xTri = (180 - b1 - beta - b3) / (a1 + a3);
      const xFull = (360 - b1 - beta - b3) / (a1 + a3);
      // Bend angle matched with the angle at Q alone.
      const xOne = (b1 - b3) / (a3 - a1);
      // A wrong x is only believable if it leaves every marked angle between 0° and 180°.
      const real = (value) => [a1 * value + b1, a3 * value + b3].every((angle) => angle > 0 && angle < 180);
      const wrong = choose(x, [
        [accurate ? null : xFig, `Sets ${labels.P} equal to 90 because angle ${angleName} looks like a right angle in the figure; the figure is not drawn to scale.`],
        [Number.isInteger(xTri) && xTri > 0 && real(xTri) ? xTri : null, triReason],
        [Number.isInteger(xFull) && real(xFull) ? xFull : null, fullReason],
        [Number.isInteger(xOne) && xOne > 0 && real(xOne) ? xOne : null,
          `Sets angle ${angleName} equal to the angle at ${Qn} alone, missing the part that matches the ${beta}° angle.`],
        [sum, `Gives the measure of angle ${angleName} instead of the value of x.`],
        [alpha, `Gives the measure of the angle at ${Qn} instead of the value of x.`],
      ]);
      if (!wrong) continue;
      const figure = bendFigure(t, names, labels, accurate ? { alpha, beta } : null, lines);
      if (!figure) continue;
      return {
        ...common,
        figure,
        stem: numeric
          ? `${intro} The angles labeled ${labels.Q}, ${labels.R}, and ${labels.P} are at ${Qn}, ${Rn}, and ${Pn}, respectively. What is the value of x?`
          : `${intro} What is the value of x?`,
        correct: x,
        wrong,
        explanation:
          `${auxiliary} So (${S.lin(a1, b1)}) + ${beta} = ${S.lin(a3, b3)}, which gives x = ${x}. The angle at ${Pn} measures ${sum}°` +
          (accurate ? "." : `, not the 90° it appears to be in the figure.`),
        steps: [
          `Add a line through ${Pn} parallel to ${L1} and ${L2}.`,
          `Angle ${angleName} is the sum of the angles at ${Qn} and ${Rn}.`,
          `Equation: ${S.lin(a1, b1 + beta)} = ${S.lin(a3, b3)}.`,
          `Solve: x = ${x}.`,
        ],
        trap: accurate
          ? `The three marked angles do not form a triangle, and angle ${angleName} matches both outer angles, not just one.`
          : `Angle ${angleName} looks like a right angle in the figure, which is not drawn to scale; it measures ${sum}°.`,
        verify: () => close(g().atQ, a1 * x + b1) && close(g().atP, a3 * x + b3) && close(g().atR, beta),
      };
    }
  }

  const anglePair = {
    id: "angle-pair-single-step",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "angle relationships",
    difficulty: "Easy",
    title: "One angle relationship",
    recognize:
      "Name how the two angles are related before computing: equal (vertical, corresponding, alternate) or supplementary " +
      "(a linear pair, same-side interior); an exterior angle of a triangle equals the sum of the two remote interior angles.",
    rubric: { steps: 0, concept: 0, interpretation: 1, distractors: 1, abstraction: 0, synthesis: 0, trap: 1 },
    tricks: ["neighbouring-rule", "intermediate-value"],
    build(t) {
      const form = t.pick(["parallel", "parallel", "exterior", "remote"]);
      // A grid-in states the given angles in its stem; the transversal
      // figure's labels cannot be restated naturally, so it stays multiple choice.
      const numeric = form !== "parallel" && t.chance(0.55);
      return retry(() => {
        if (form === "parallel") {
          const phi = t.chance(0.5) ? t.int(35, 80) : t.int(100, 145);
          if (phi === 45 || phi === 135) return null;
          const pair = t.pick(NAMED_PAIRS);
          const [given, asked] = t.chance(0.5) ? [pair.a, pair.b] : [pair.b, pair.a];
          const a = quadMeasure(given[1], phi);
          const key = quadMeasure(asked[1], phi);
          const equal = key === a;
          const lines = t.pick(LINE_NAMES);
          const [ln1, ln2, ln3] = lines;
          const marks = [
            { where: given[0], quad: given[1], text: `${a}°` },
            { where: asked[0], quad: asked[1], text: "x°" },
          ];
          const drawn = transversalFigure(phi, marks, lines);
          const quadWords = (quad) => QUAD_WORDS[quad].replace(/ t$/, ` ${ln3}`);
          const describe = ({ where, quad }) => `at line ${where === "top" ? ln1 : ln2}, the angle ${quadWords(quad)}`;
          const alt =
            `Horizontal lines ${ln1} (top) and ${ln2} (bottom), marked parallel with arrows, crossed by line ${ln3}, which slants ${phi < 90 ? "up to the right" : "up to the left"}. ` +
            `${describe(marks[0]).charAt(0).toUpperCase()}${describe(marks[0]).slice(1)} is labeled ${a}°; ${describe(marks[1])} is labeled x°. The figure is drawn to scale.`;
          const figure = { svg: S.svg(400, 270, drawn.parts, alt), alt, notToScale: false };
          return packSpread(t, numeric, key, fmt(key), [
            [shown(equal ? 180 - a : a, 0), equal ? `Treats the angles as supplementary; ${pair.kind} are equal.` : `Treats the angles as equal; ${pair.kind} are supplementary.`],
            [shown(Math.abs(90 - a), 0), "Treats the angles as complementary; no right angle is involved."],
            [shown(360 - a, 0), "Subtracts from 360°, as if the two angles made a full turn."],
            [shown(a / 2, 1), `Halves the ${a}° angle, as if the transversal bisected it.`],
            [shown(180 - key / 2, 0), `Halves the angle marked x° and subtracts from 180°, mixing up the two relationships.`],
          ], {
            stimulus: null,
            figure,
            stem: `In the figure shown, line ${ln1} is parallel to line ${ln2}${pair.kind === "vertical angles" || pair.kind === "a linear pair" ? "" : `, and line ${ln3} intersects both lines`}. What is the value of x?`,
            explanation: `The angle labeled x° and the ${a}° angle are ${pair.kind}, so ${equal ? `they are equal: x = ${a}` : `they are supplementary: x = 180 ${MINUS} ${a} = ${key}`}.`,
            steps: [
              `Locate both angles: ${describe(marks[0])}, and ${describe(marks[1])}.`,
              `They are ${pair.kind}, which are ${equal ? "equal" : "supplementary"}.`,
              equal ? `x = ${a}.` : `x = 180 ${MINUS} ${a} = ${key}.`,
            ],
            principles: [
              "When parallel lines are cut by a transversal, corresponding, alternate interior, and alternate exterior angles are equal, and same-side interior angles are supplementary.",
              "Vertical angles are equal; angles that form a linear pair are supplementary.",
            ],
            trap: equal ? `The two angles are ${pair.kind}, so they are equal; 180 ${MINUS} ${a} = ${180 - a} is the neighbouring angle.` : `The angles are ${pair.kind}, so they add to 180°; one is acute and the other obtuse, so they cannot be equal.`,
            hint: "Is one of the two angles acute and the other obtuse, or are they the same kind?",
            estimatedSeconds: 55,
            verify: () => {
              const vertex = given[0] === asked[0] ? null : 1;
              const measureAt = ([where, quad]) => {
                const v = where === "top" ? drawn.T1 : drawn.T2;
                const [first, second] = QUAD_RAYS[quad];
                return angleAt(v, add(v, drawn.rays[first]), add(v, drawn.rays[second]));
              };
              return vertex !== undefined && close(measureAt(given), a, 1e-3) && close(measureAt(asked), key, 1e-3);
            },
          });
        }
        // Triangle ABC with BC extended past C to D.
        const beta = t.int(35, 80);
        const gamma = t.int(35, 85);
        const alpha = 180 - beta - gamma;
        if (alpha < 30 || alpha > 105 || alpha === beta) return null;
        const ext = alpha + beta;
        const names = t.pick([["A", "B", "C", "D"], ["P", "Q", "R", "S"], ["J", "K", "L", "M"]]);
        const [A, B, C, D] = names;
        const Bm = [0, 0];
        const Cm = [10, 0];
        const side = (10 * Math.sin(toRad(gamma))) / Math.sin(toRad(alpha));
        const Am = [side * Math.cos(toRad(beta)), side * Math.sin(toRad(beta))];
        const Dm = [15.5, 0];
        const map = fitPoints([Am, Bm, Cm, Dm], 400, 250, 42);
        const [As, Bs, Cs, Ds] = [Am, Bm, Cm, Dm].map(map);
        const G = centroid([As, Bs, Cs]);
        const askExterior = form === "exterior";
        const labelA = `${alpha}°`;
        const labelB = askExterior ? `${beta}°` : "x°";
        const labelExt = askExterior ? "x°" : `${ext}°`;
        const parts = [
          P.polygon([As, Bs, Cs]),
          seg(Cs, Ds),
          angleArc(As, Bs, Cs, 16), angleLabel(As, Bs, Cs, labelA, 30, 14),
          angleArc(Bs, As, Cs, 16), angleLabel(Bs, As, Cs, labelB, 30, 14),
          angleArc(Cs, As, Ds, 16), angleLabel(Cs, As, Ds, labelExt, 30, 14),
          nameAway(As, G, A, 16), name(add(Bs, [-12, 12]), B), name(add(Cs, [0, 18]), C), name(add(Ds, [0, 18]), D),
        ];
        const alt =
          `Triangle ${A}${B}${C} with side ${B}${C} extended past ${C} to point ${D}. Angle ${A} is labeled ${labelA}, angle ${B} is labeled ${labelB}, ` +
          `and exterior angle ${A}${C}${D} is labeled ${labelExt}. The figure is drawn to scale.`;
        const figure = { svg: S.svg(400, 250, parts, alt), alt, notToScale: false };
        const key = askExterior ? ext : beta;
        const candidates = askExterior
          ? [
            [shown(gamma, 0), `Gives angle ${A}${C}${B}, the interior angle at ${C}, instead of the exterior angle.`],
            [shown(180 - alpha, 0), `Subtracts only angle ${A} from 180°.`],
            [shown(180 - beta, 0), `Subtracts only angle ${B} from 180°.`],
            [shown(360 - ext, 0), "Subtracts the sum of the two angles from 360°."],
          ]
          : [
            [shown(gamma, 0), `Gives angle ${A}${C}${B}, the interior angle next to the exterior angle.`],
            [ext + alpha < 180 ? shown(ext + alpha, 0) : null, `Adds angle ${A} to the exterior angle instead of subtracting it.`],
            [shown(180 - alpha, 0), `Subtracts angle ${A} from 180° instead of from the exterior angle.`],
            [shown(180 - ext, 0) === shown(gamma, 0) ? null : shown(180 - ext, 0), "Subtracts the exterior angle from 180°."],
            [shown(ext / 2, 1), "Halves the exterior angle."],
          ];
        return packSpread(t, numeric, key, fmt(key), candidates, {
          stimulus: null,
          figure,
          stem: numeric
            ? askExterior
              ? `In triangle ${A}${B}${C} shown, side ${B}${C} is extended to point ${D}. The measure of angle ${B}${A}${C} is ${alpha}°, and the measure of angle ${A}${B}${C} is ${beta}°. What is the value of x?`
              : `In triangle ${A}${B}${C} shown, side ${B}${C} is extended to point ${D}. The measure of angle ${B}${A}${C} is ${alpha}°, and the measure of angle ${A}${C}${D} is ${ext}°. What is the value of x?`
            : `In the figure shown, points ${B}, ${C}, and ${D} lie on a line. What is the value of x?`,
          explanation: askExterior
            ? `The exterior angle ${A}${C}${D} equals the sum of the two remote interior angles: x = ${alpha} + ${beta} = ${ext}.`
            : `The exterior angle ${A}${C}${D} equals the sum of the two remote interior angles: ${ext} = ${alpha} + x, so x = ${ext} ${MINUS} ${alpha} = ${beta}.`,
          steps: askExterior
            ? [
              `Angle ${A}${C}${D} is an exterior angle of triangle ${A}${B}${C}.`,
              `Its remote interior angles are at ${A} (${alpha}°) and ${B} (${beta}°).`,
              `x = ${alpha} + ${beta} = ${ext}.`,
            ]
            : [
              `Angle ${A}${C}${D} (${ext}°) is an exterior angle of triangle ${A}${B}${C}.`,
              `It equals angle ${A} plus angle ${B}: ${ext} = ${alpha} + x.`,
              `x = ${ext} ${MINUS} ${alpha} = ${beta}.`,
            ],
          principles: [
            "An exterior angle of a triangle equals the sum of the two interior angles that are not next to it.",
            "The three interior angles of a triangle add to 180°, and angles on a line add to 180°.",
          ],
          trap: askExterior
            ? `180 ${MINUS} ${alpha} ${MINUS} ${beta} = ${gamma} is the interior angle at ${C}; the exterior angle is its supplement.`
            : `The interior angle at ${C} (${gamma}°) is a step on the way, not angle ${B}.`,
          hint: `How is angle ${A}${C}${D} related to the angles of the triangle?`,
          estimatedSeconds: 60,
          verify: () => {
            const measured = { A: angleAt(Am, Bm, Cm), B: angleAt(Bm, Am, Cm), ext: angleAt(Cm, Am, Dm) };
            return close(measured.A, alpha, 1e-6) && close(measured.B, beta, 1e-6) && close(measured.ext, ext, 1e-6) &&
              close(askExterior ? measured.ext : measured.B, key, 1e-6);
          },
        });
      });
    },
  };

  const crossingSimilar = {
    id: "crossing-similar-triangles",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "similarity",
    difficulty: "Medium",
    title: "Similar triangles at a crossing",
    recognize:
      "Two segments crossing between parallel segments make two similar triangles, matched by their equal angles (vertical " +
      "angles at the crossing, alternate interior angles at the ends), not by their positions on the page; find the scale " +
      "factor from one pair of corresponding sides.",
    rubric: { steps: 1, concept: 1, interpretation: 1, distractors: 1, abstraction: 0, synthesis: 0, trap: 1 },
    tricks: ["part-vs-whole", "wrong-quantity", "neighbouring-rule"],
    build(t) {
      const form = t.pick(["side", "side", "part", "perimeter"]);
      const numeric = t.chance(0.3);
      return retry(() => {
        const [p, q] = t.pick(SCALE_PAIRS);
        const k = q / p;
        const names = t.pick(BOWTIE_NAMES);
        const [A, B, C, D, E] = names;
        let c;
        let b;
        let a;
        let fx;
        let depth;
        if (form === "perimeter") {
          const u = t.int(2, 6);
          const v = t.int(2, 6);
          const w = t.int(2, 7);
          c = p * w;
          b = p * u;
          a = p * v;
          if (b + a <= c || b + c <= a || a + c <= b) return null;
          const x = (b * b + c * c - a * a) / (2 * c);
          fx = x / c;
          depth = Math.sqrt(Math.max(0, b * b - x * x));
        } else {
          c = p * t.int(2, 7);
          b = p * t.int(2, 6);
          fx = t.int(30, 70) / 100;
          depth = Math.sqrt(Math.max(0, b * b - (fx * c) ** 2));
        }
        if (fx < 0.22 || fx > 0.78 || depth < 0.45 * c || depth > 1.5 * c) return null;
        const pts = bowtie(c, fx, depth, k);
        const AC = dist(pts.A, pts.C);
        const CE = dist(pts.C, pts.E);
        const AB = dist(pts.A, pts.B);
        const DE = dist(pts.D, pts.E);
        const BC = dist(pts.B, pts.C);
        const CD = dist(pts.C, pts.D);
        const map = fitPoints(Object.values(pts), 400, 280, 40);
        const s = Object.fromEntries(Object.entries(pts).map(([key, point]) => [key, map(point)]));
        const labels = {};
        const intro = `In the figure shown, segments ${A}${E} and ${B}${D} intersect at point ${C}, and ${A}${B} is parallel to ${D}${E}.`;
        let stem;
        let key;
        let candidates;
        let explanation;
        let steps;
        let trap;
        let check;
        const factor = S.frac(q, p);
        const round = (value) => Math.round(value * 1e6) / 1e6;
        if (form === "side") {
          const bottomFirst = t.chance(0.5);
          if (!bottomFirst) {
            labels.AC = round(AC); labels.CE = round(CE); labels.AB = round(AB);
            key = round(DE);
            stem = `${intro} What is the length of ${D}${E}?`;
            candidates = [
              [shown((AB * AC) / CE, 2), `Uses ${C}${E}/${A}${C}, the scale factor upside down.`],
              [shown(AB + CE - AC, 2), `Adds the difference ${C}${E} ${MINUS} ${A}${C} to ${A}${B}, as if the triangles differed by a fixed amount instead of by a ratio.`],
              [shown((AB * (AC + CE)) / AC, 2), `Uses the whole segment ${A}${E} in place of ${C}${E}.`],
              [shown((AB * CE) / (AC + CE), 2), `Compares ${C}${E} with the whole segment ${A}${E} instead of with ${A}${C}.`],
              [shown((AB * CE * CE) / (AC * AC), 2), "Squares the scale factor, as for areas; lengths scale by the factor itself."],
              [shown((AB * Math.abs(CE - AC)) / AC, 2), `Multiplies ${A}${B} by (${C}${E} − ${A}${C})/${A}${C}, the fraction by which the sides change, instead of by the scale factor.`],
            ];
            explanation = `Triangles ${A}${B}${C} and ${E}${D}${C} are similar, with ${A} matching ${E} and ${B} matching ${D}. The scale factor from the top triangle to the bottom one is ${C}${E}/${A}${C} = ${num(labels.CE)} ÷ ${num(labels.AC)} = ${factor}, so ${D}${E} = ${factor} × ${num(labels.AB)} = ${num(key)}.`;
            steps = [
              `Angles ${A}${C}${B} and ${E}${C}${D} are vertical angles, and angles ${A} and ${E} are alternate interior angles, so the triangles are similar with ${A} ↔ ${E}, ${B} ↔ ${D}.`,
              `${A}${C} corresponds to ${E}${C}, so the scale factor is ${num(labels.CE)} ÷ ${num(labels.AC)} = ${factor}.`,
              `${D}${E} corresponds to ${A}${B}: ${D}${E} = ${factor} × ${num(labels.AB)} = ${num(key)}.`,
            ];
            trap = `The factor is ${C}${E}/${A}${C}, bottom over top; inverting it gives ${S.frac(Math.round(AB) * p, q)}.`;
            check = () => close(DE, key);
          } else {
            labels.CD = round(CD); labels.BC = round(BC); labels.DE = round(DE);
            key = round(AB);
            stem = `${intro} What is the length of ${A}${B}?`;
            candidates = [
              [shown((DE * CD) / BC, 2), `Uses ${C}${D}/${B}${C}, the scale factor upside down.`],
              [shown(DE + BC - CD, 2), `Adds the difference ${B}${C} ${MINUS} ${C}${D} to ${D}${E}, as if the triangles differed by a fixed amount instead of by a ratio.`],
              [shown((DE * (BC + CD)) / CD, 2), `Uses the whole segment ${B}${D} in place of ${B}${C}.`],
              [shown((DE * BC) / (BC + CD), 2), `Compares ${B}${C} with the whole segment ${B}${D} instead of with ${C}${D}.`],
              [shown((DE * BC * BC) / (CD * CD), 2), "Squares the scale factor, as for areas; lengths scale by the factor itself."],
              [shown((DE * Math.abs(BC - CD)) / CD, 2), `Multiplies ${D}${E} by (${B}${C} − ${C}${D})/${C}${D}, the fraction by which the sides change, instead of by the scale factor.`],
            ];
            explanation = `Triangles ${A}${B}${C} and ${E}${D}${C} are similar, with ${B} matching ${D}. The scale factor from the bottom triangle to the top one is ${B}${C}/${C}${D} = ${num(labels.BC)} ÷ ${num(labels.CD)} = ${S.frac(p, q)}, so ${A}${B} = ${S.frac(p, q)} × ${num(labels.DE)} = ${num(key)}.`;
            steps = [
              `Angles ${A}${C}${B} and ${E}${C}${D} are vertical angles, and angles ${B} and ${D} are alternate interior angles, so the triangles are similar with ${B} ↔ ${D}, ${A} ↔ ${E}.`,
              `${B}${C} corresponds to ${D}${C}, so the scale factor is ${num(labels.BC)} ÷ ${num(labels.CD)} = ${S.frac(p, q)}.`,
              `${A}${B} corresponds to ${D}${E}: ${A}${B} = ${S.frac(p, q)} × ${num(labels.DE)} = ${num(key)}.`,
            ];
            trap = `The factor is ${B}${C}/${C}${D}, top over bottom; inverting it gives ${S.frac(Math.round(DE) * q, p)}.`;
            check = () => close(AB, key);
          }
        } else if (form === "part") {
          labels.AB = round(AB); labels.DE = round(DE);
          const AE = round(AC + CE);
          key = round(AC);
          stem = `${intro} If ${A}${E} = ${num(AE)}, what is the length of ${A}${C}?`;
          candidates = [
            [shown(CE, 2), `Gives ${C}${E}, the other part of ${A}${E}.`],
            [shown((AE * AB) / DE, 2), `Treats ${A}${B}/${D}${E} as ${A}${C}/${A}${E}, comparing a part of ${A}${E} with the whole segment.`],
            [shown(AE / 2, 2), `Assumes ${C} is the midpoint of ${A}${E}.`],
            [shown((AE * DE) / AB, 2), `Scales the whole segment ${A}${E} by ${D}${E}/${A}${B}.`],
          ];
          explanation = `Triangles ${A}${B}${C} and ${E}${D}${C} are similar, so ${A}${C}/${C}${E} = ${A}${B}/${E}${D} = ${num(labels.AB)} ÷ ${num(labels.DE)} = ${S.frac(p, q)}. So ${A}${E} splits into ${p} + ${q} = ${p + q} equal parts, ${p} of them in ${A}${C}: ${A}${C} = ${num(AE)} × ${p}/${p + q} = ${num(key)}.`;
          steps = [
            `The triangles are similar with ${A} ↔ ${E}, so ${A}${C} : ${C}${E} = ${A}${B} : ${E}${D} = ${p} : ${q}.`,
            `${A}${E} = ${A}${C} + ${C}${E} is ${p} + ${q} = ${p + q} parts, each ${num(AE)} ÷ ${p + q} = ${num(round(AE / (p + q)))}.`,
            `${A}${C} is ${p} parts: ${p} × ${num(round(AE / (p + q)))} = ${num(key)}.`,
          ];
          trap = `${A}${B}/${D}${E} compares ${A}${C} with ${C}${E}, a part with a part; ${A}${E} is the whole.`;
          check = () => close(AC, key) && close(AC + CE, AE);
        } else {
          labels.AB = round(AB); labels.DE = round(DE);
          const P1 = round(AB + BC + AC);
          key = round(DE + CD + CE);
          stem = `${intro} The perimeter of triangle ${A}${B}${C} is ${num(P1)}. What is the perimeter of triangle ${C}${D}${E}?`;
          candidates = [
            [shown(P1 + DE - AB, 2), `Adds the difference ${D}${E} ${MINUS} ${A}${B} once, as if only one side changed.`],
            [shown(P1 * k * k, 2), "Squares the scale factor, as for areas; perimeters scale by the factor itself."],
            [shown(P1 / k, 2), "Uses the scale factor upside down."],
            [shown(P1 + 3 * (DE - AB), 2), "Adds the same difference to each side instead of scaling each side."],
            [shown(P1 * Math.abs(k - 1), 2), "Finds only the change in perimeter, (scale factor − 1) × perimeter, instead of the new perimeter."],
          ];
          explanation = `The triangles are similar with scale factor ${D}${E}/${A}${B} = ${num(labels.DE)} ÷ ${num(labels.AB)} = ${factor}, and every length, including the perimeter, scales by it: ${factor} × ${num(P1)} = ${num(key)}.`;
          steps = [
            `The triangles are similar: vertical angles at ${C}, alternate interior angles at the parallel segments.`,
            `Scale factor: ${D}${E}/${A}${B} = ${factor}.`,
            `Perimeter: ${factor} × ${num(P1)} = ${num(key)}.`,
          ];
          trap = `Perimeter is a length, so it scales by ${factor}, not by its square.`;
          check = () => close(DE + CD + CE, key) && close((DE + CD + CE) / (AB + BC + AC), k);
        }
        if (!isClean(key, 2) || Object.values(labels).some((value) => !isClean(value, 2))) return null;
        const G1 = centroid([s.A, s.B, s.C]);
        const G2 = centroid([s.C, s.D, s.E]);
        const parts = [
          seg(s.A, s.B), seg(s.D, s.E), seg(s.A, s.E), seg(s.B, s.D),
          arrow(s.A, s.B, 0.5), arrow(s.D, s.E, 0.5),
          name(add(s.A, [-12, -8]), A), name(add(s.B, [12, -8]), B),
          name(add(s.D, [-12, 10]), D), name(add(s.E, [12, 10]), E),
          nameAway(s.C, mid(s.A, s.D), C, 16),
        ];
        const words = [];
        const place = (from, to, away, text, wordName) => {
          parts.push(sideLabel(from, to, away, text));
          words.push(`${wordName} = ${text}`);
        };
        if (labels.AB !== undefined) place(s.A, s.B, G1, num(labels.AB), A + B);
        if (labels.DE !== undefined) place(s.D, s.E, G2, num(labels.DE), D + E);
        if (labels.AC !== undefined) place(s.A, s.C, s.B, num(labels.AC), A + C);
        if (labels.CE !== undefined) place(s.C, s.E, s.D, num(labels.CE), C + E);
        if (labels.BC !== undefined) place(s.B, s.C, s.A, num(labels.BC), B + C);
        if (labels.CD !== undefined) place(s.C, s.D, s.E, num(labels.CD), C + D);
        const alt =
          `Segment ${A}${B} at the top and segment ${D}${E} at the bottom, marked parallel with arrows. Segments ${A}${E} and ${B}${D} cross at ${C}, ` +
          `forming triangle ${A}${B}${C} above ${C} and triangle ${C}${D}${E} below it; ${D} is below ${A}'s side and ${E} below ${B}'s side. ` +
          `Labeled lengths: ${words.join(", ")}. The figure is drawn to scale.`;
        // A grid-in (and some multiple-choice items) also states the labeled
        // lengths, so the question is complete in words.
        const statesLengths = form === "side" && (numeric || t.chance(0.3));
        const stated = statesLengths ? ` In the figure, ${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}.` : "";
        return packSpread(t, numeric, key, fmt(key), candidates, {
          stimulus: null,
          figure: { svg: S.svg(400, 280, parts, alt), alt, notToScale: false },
          stem: stated ? stem.replace(/(\.) (What|If|The)/, `.${stated} $2`) : stem,
          explanation,
          steps,
          principles: [
            "Two triangles with two pairs of equal angles are similar; corresponding sides are opposite equal angles.",
            "In similar triangles, every length (sides, perimeters) scales by the same factor; areas scale by its square.",
          ],
          trap,
          hint: "Which angle in the bottom triangle equals angle " + A + "?",
          estimatedSeconds: 100,
          verify: check,
        });
      });
    },
  };

  const similarTriangles = {
    id: "similar-triangles-parallel",
    domain: DOMAIN,
    skill: "Lines, angles, and triangles",
    subskill: "similarity",
    difficulty: "Medium",
    title: "Parallel cut in a triangle: part versus whole side",
    recognize:
      "A segment parallel to one side cuts off a smaller triangle similar to the whole. The scale factor " +
      "compares a part of a side with the whole side, and areas scale by its square. Trust a figure drawn to scale; " +
      "when it is marked not drawn to scale, apparent midpoints mean nothing.",
    rubric: { steps: 1, concept: 1, interpretation: 1, distractors: 2, abstraction: 0, synthesis: 1, trap: 2 },
    tricks: ["not-to-scale-figure", "part-vs-whole", "neighbouring-rule", "intermediate-value"],
    build(t) {
      // Chosen once, outside the retry loop, so retries do not tilt the mix.
      const form = t.pick(["base", "base", "cut", "part", "part", "area", "area", "ratio"]);
      const numeric = form !== "ratio" && t.chance(0.34);
      const accurate = t.chance(0.35);
      for (;;) {
        const names = t.pick(TRIANGLE_NAMES);
        const [X, Y, Z, M, N] = names;
        const [p, q] = t.pick(accurate ? PART_RATIOS : MIDPOINT_RATIOS);
        const onLeft = t.chance(0.5);
        const u = t.int(1, 4);
        const m = t.int(2, 6);
        const w = p === 1 ? t.int(2, 6) : t.int(1, 5);
        const inText = (form === "base" || form === "cut" || form === "part") && t.chance(0.3);

        const near = p * u;
        const far = q * u;
        const whole = (p + q) * u;
        const cut = p * m;
        const base = (p + q) * m;
        const nearName = onLeft ? X + M : X + N;
        const farName = onLeft ? M + Y : N + Z;
        const wholeName = onLeft ? X + Y : X + Z;
        const cutName = M + N;
        const baseName = Y + Z;
        const cutPoint = onLeft ? M : N;
        const small = `triangle ${X}${M}${N}`;
        const big = `triangle ${X}${Y}${Z}`;
        const quad = `quadrilateral ${M}${Y}${Z}${N}`;
        const k = S.frac(near, whole);
        // The drawing lure exists only when the figure is not drawn to scale.
        const lure = (value, reason) => (accurate ? [null, reason] : [value, reason]);
        const figureFor = (shown) => cutFigure(t, names, onLeft, shown, accurate ? p / (p + q) : null, { whole, base });
        // Wrong answers spread around the key; the drawing's lure is always
        // offered when the figure is not drawn to scale.
        const choose = (correct, list) => wrongFor(t, numeric, correct, list, { keep: accurate ? 0 : 1, whole: true, positive: true });
        const figureNote = (text) => (accurate ? "" : ` ${text}`);

        const intro = t.pick([
          `In triangle ${X}${Y}${Z} shown, points ${M} and ${N} lie on sides ${X}${Y} and ${X}${Z}, respectively, and ${cutName} is parallel to ${baseName}.`,
          `In the figure shown, ${M} lies on ${X}${Y}, ${N} lies on ${X}${Z}, and segment ${cutName} is parallel to segment ${baseName}.`,
          `In the figure shown, segment ${cutName} is parallel to segment ${baseName}.`,
        ]);
        const similarStep =
          `Because ${cutName} ∥ ${baseName}, the triangles share angle ${X} and have equal corresponding angles, ` +
          `so ${small} is similar to ${big}.`;
        const wholeStep =
          `The whole side is ${wholeName} = ${near} + ${far} = ${whole}, so the small-to-large scale factor is ` +
          `${nearName}/${wholeName} = ${k}.`;
        const principles = [
          "A line parallel to one side of a triangle cuts off a triangle similar to the original.",
          "Similar triangles compare a part of a side with the whole side, never with the remaining part.",
        ];
        const common = {
          responseType: numeric ? "numeric" : "multiple-choice",
          estimatedSeconds: 110,
          hint: `Which two triangles in the figure have the same shape, and how long are their full sides?`,
          stimulus: null,
        };
        // Given lengths go on the figure, or into the stem with a bare figure.
        const ask = (givens, question) => {
          if (!inText) return { shown: Object.fromEntries(givens.map(([key, , value]) => [key, value])), text: `${intro} ${question}` };
          const list = givens.map(([, label, value]) => `${label} = ${value}`);
          const joined = `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
          return { shown: {}, text: `${intro} If ${joined}, ${question.charAt(0).toLowerCase()}${question.slice(1)}` };
        };

        if (form === "base") {
          const { shown, text } = ask(
            [["near", nearName, near], ["far", farName, far], ["cut", cutName, cut]],
            `What is the length of ${baseName}?`,
          );
          const figure = figureFor(shown);
          if (!figure) continue;
          const wrong = choose(base, [
            lure(2 * cut, `Treats ${cutName} as a midsegment because ${M} and ${N} look like midpoints in the figure; the figure is not drawn to scale.`),
            [(cut * far) / near, `Uses ${nearName}/${farName}, a part-to-part ratio, as the scale factor instead of ${nearName}/${wholeName}.`],
            [cut + far, `Adds ${farName} to ${cutName}, as if the triangle grew by equal amounts instead of in proportion.`],
            [(cut * whole) / far, `Scales ${cutName} by ${wholeName}/${farName}, pairing it with the wrong part of the side.`],
            [whole, `Finds the whole side ${wholeName} = ${whole} on the way and stops there instead of scaling ${cutName}.`],
          ]);
          if (!wrong) continue;
          return {
            ...common,
            figure,
            stem: text,
            correct: base,
            wrong: wrong || [],
            explanation:
              `${similarStep} The scale factor compares ${nearName} with the whole side ${wholeName}, not with ${farName}: ` +
              `${nearName}/${wholeName} = ${near}/${whole}${`${near}/${whole}` === k ? "" : ` = ${k}`}. So ${baseName} = ${cut} ÷ ${k} = ${base}.` +
              figureNote(`The figure makes ${cutName} look like a midsegment, but ${nearName} ≠ ${farName}, so ${baseName} is not twice ${cutName}.`),
            steps: [
              similarStep,
              wholeStep,
              `Corresponding sides share that factor: ${cutName}/${baseName} = ${k}.`,
              `So ${baseName} = ${cut} × ${S.frac(whole, near)} = ${base}.`,
            ],
            principles,
            trap:
              (accurate ? "" : `The figure is not drawn to scale: ${M} and ${N} look like midpoints, which suggests ${baseName} = 2 × ${cut} = ${2 * cut}. `) +
              `Using ${nearName}/${farName} instead of ${nearName}/${wholeName} gives ${num((cut * far) / near)}.`,
            verify: () => close(parallelCut(near + far, base, near).cut, cut),
          };
        }

        if (form === "cut") {
          if (base % 2) continue;
          const { shown, text } = ask(
            [["near", nearName, near], ["far", farName, far], ["base", baseName, base]],
            `What is the length of ${cutName}?`,
          );
          const figure = figureFor(shown);
          if (!figure) continue;
          const wrong = choose(cut, [
            lure(base / 2, `Takes ${cutName} as half of ${baseName} because ${M} and ${N} look like midpoints in the figure; the figure is not drawn to scale.`),
            [(base * near) / far, `Uses ${nearName}/${farName}, a part-to-part ratio, as the scale factor instead of ${nearName}/${wholeName}.`],
            [base - far, `Subtracts ${farName} from ${baseName}, shrinking by a fixed amount instead of by a ratio.`],
            [(base * far) / whole, `Uses ${farName}/${wholeName}, which pairs ${cutName} with the wrong part of side ${wholeName}.`],
          ]);
          if (!wrong) continue;
          return {
            ...common,
            figure,
            stem: text,
            correct: cut,
            wrong,
            explanation:
              `${similarStep} The scale factor is ${nearName}/${wholeName} = ${near}/${whole}${`${near}/${whole}` === k ? "" : ` = ${k}`}, so ${cutName} = ${k} × ${base} = ${cut}.` +
              figureNote(`The figure is not drawn to scale; ${cutName} only looks like half of ${baseName}.`),
            steps: [similarStep, wholeStep, `Corresponding sides share that factor: ${cutName} = ${k} × ${baseName}.`, `${cutName} = ${k} × ${base} = ${cut}.`],
            principles,
            trap:
              (accurate ? "" : `${cutName} looks like half of ${baseName} in a figure that is not drawn to scale, and `) +
              `${accurate ? "T" : "t"}he ratio ${nearName}/${farName} is not the scale factor because ${farName} is only part of a side.`,
            verify: () => close(parallelCut(near + far, base, near).cut, cut),
          };
        }

        if (form === "part") {
          if (u === m || q * m === p * u || q * m === whole) continue;
          const { shown, text } = ask(
            [["near", nearName, near], ["cut", cutName, cut], ["base", baseName, base]],
            `What is the length of ${farName}?`,
          );
          const factor = S.frac(cut, base);
          const figure = figureFor(shown);
          if (!figure) continue;
          const wrong = choose(far, [
            [near, accurate
              ? `Finds ${wholeName} = ${whole}, then takes ${farName} as ${wholeName} × ${cutName}/${baseName}; that product is ${nearName}, not ${farName}.`
              : `Takes ${cutPoint} as the midpoint of ${wholeName}, as it appears in the figure, so ${farName} = ${nearName}; the figure is not drawn to scale.`],
            [whole, `Finds the whole side ${wholeName} and stops; ${farName} is only the part below ${cutPoint}.`],
            [base - cut, `Takes ${farName} as ${baseName} − ${cutName}, as if the side grew by the same amount as the parallel segments instead of in proportion.`],
          ]);
          if (!wrong) continue;
          return {
            ...common,
            figure,
            stem: text,
            correct: far,
            wrong,
            explanation:
              `${similarStep} The scale factor is ${cutName}/${baseName} = ${cut}/${base} = ${factor}, and it compares ${nearName} ` +
              `with the whole side ${wholeName}: ${wholeName} = ${near} ÷ ${factor} = ${whole}. So ${farName} = ${whole} − ${near} = ${far}.`,
            steps: [
              similarStep,
              `Scale factor from the parallel sides: ${cutName}/${baseName} = ${factor}.`,
              `${nearName} corresponds to the whole side: ${wholeName} = ${near} ÷ ${factor} = ${whole}.`,
              `Subtract the top part: ${farName} = ${whole} − ${near} = ${far}.`,
            ],
            principles,
            trap:
              (accurate ? "Setting" : `${cutPoint} looks like a midpoint in the figure, which is not drawn to scale; and setting`) +
              ` ${farName}/${nearName} = ${baseName}/${cutName} gives ${whole}, which is the whole side ${wholeName}.`,
            verify: () => close(parallelCut(near + far, base, near).cut, cut),
          };
        }

        if (form === "area") {
          const smallArea = p * p * w;
          const bigArea = (p + q) * (p + q) * w;
          const quadArea = bigArea - smallArea;
          const askQuad = t.chance(0.6);
          const areaIntro = `${intro} The area of ${small} is ${smallArea}.`;
          const figure = figureFor({ near, far });
          if (!figure) continue;
          const kk = S.frac(near * near, whole * whole);
          const steps = [
            similarStep,
            wholeStep,
            `Areas scale by the square of the factor: area(${small})/area(${big}) = ${kk}.`,
            `area(${big}) = ${smallArea} ÷ ${kk} = ${bigArea}.`,
          ];
          if (askQuad) {
            const wrong = choose(quadArea, [
              lure(3 * smallArea, `Treats ${cutName} as a midsegment, as the figure suggests, so ${big} looks 4 times as large as ${small}; the figure is not drawn to scale.`),
              [bigArea, `Finds the area of ${big} and stops before subtracting ${small}.`],
              [p * q * w, `Scales the area by the length ratio ${wholeName}/${nearName} instead of its square.`],
              [q * q * w, `Scales by (${farName}/${nearName})², a part-to-part ratio of sides.`],
            ]);
            if (!wrong) continue;
            return {
              ...common,
              figure,
              stem: `${areaIntro} What is the area of ${quad}?`,
              correct: quadArea,
              wrong,
              explanation:
                `${similarStep} The scale factor is ${nearName}/${wholeName} = ${k}, so the areas are in the ratio ${kk}. ` +
                `The area of ${big} is ${smallArea} ÷ ${kk} = ${bigArea}, and the quadrilateral is what remains: ${bigArea} − ${smallArea} = ${quadArea}.`,
              steps: steps.concat([`area(${quad}) = ${bigArea} − ${smallArea} = ${quadArea}.`]),
              principles: principles.concat(["Areas of similar figures are in the ratio of the square of the scale factor."]),
              trap:
                (accurate ? "" : `The figure is not drawn to scale; reading ${cutName} as a midsegment gives ${3 * smallArea}. `) +
                "Scaling area by the length ratio, or stopping at the whole triangle, are the common reflexes.",
              verify: () => {
                const g = parallelCut(near + far, 10, near);
                return close(((g.whole - g.small) * smallArea) / g.small, quadArea, 1e-9);
              },
            };
          }
          const wrong = choose(bigArea, [
            lure(4 * smallArea, `Treats ${cutName} as a midsegment, as the figure suggests, making ${big} 4 times as large; the figure is not drawn to scale.`),
            [p * (p + q) * w, `Scales the area by the length ratio ${wholeName}/${nearName} instead of its square.`],
            [quadArea, `Finds only the area of ${quad}, the part of ${big} below ${cutName}.`],
            [smallArea + q * q * w, `Adds a triangle scaled by (${farName}/${nearName})², treating the lower strip as similar to ${small}.`],
          ]);
          if (!wrong) continue;
          return {
            ...common,
            figure,
            stem: `${areaIntro} What is the area of ${big}?`,
            correct: bigArea,
            wrong,
            explanation:
              `${similarStep} The scale factor is ${nearName}/${wholeName} = ${k}, so the areas are in the ratio ${kk}, and the area of ` +
              `${big} is ${smallArea} ÷ ${kk} = ${bigArea}.`,
            steps,
            principles: principles.concat(["Areas of similar figures are in the ratio of the square of the scale factor."]),
            trap:
              (accurate ? "" : `The figure is not drawn to scale; reading ${cutName} as a midsegment gives ${4 * smallArea}. `) +
              `Scaling area by the length ratio instead of its square gives ${p * (p + q) * w}.`,
            verify: () => {
              const g = parallelCut(near + far, 10, near);
              return close((g.whole * smallArea) / g.small, bigArea, 1e-9);
            },
          };
        }

        // ratio: what fraction of an area the small triangle is. Every
        // choice is a proper fraction: an area that is part of another is less
        // than it, so a choice of 1 or more could be eliminated on sight.
        const toQuad = t.chance(0.45);
        const pp = p * p;
        const ww = (p + q) * (p + q);
        if (toQuad && 2 * pp >= ww) continue;
        const correct = toQuad ? S.frac(pp, ww - pp) : S.frac(pp, ww);
        const proper = (entry) => [entry[0] !== null && C.fractionValue(entry[0]) < 1 ? entry[0] : null, entry[1]];
        const figure = figureFor({ near, far });
        if (!figure) continue;
        const wrong = choose(
          correct,
          toQuad
            ? [
              lure("1/3", `Treats ${cutName} as a midsegment, as the figure suggests, so the quadrilateral looks 3 times the small triangle; the figure is not drawn to scale.`),
              [S.frac(pp, ww), `Compares ${small} with all of ${big} instead of with the quadrilateral.`],
              [S.frac(p, q), `Uses the part-to-part length ratio ${nearName}/${farName} as if it were an area ratio.`],
              [S.frac(pp, q * q), `Squares ${nearName}/${farName}, a ratio of two parts of a side rather than part to whole.`],
              [S.frac(p ** 3, (p + q) ** 3 - p ** 3), "Cubes the length ratio, as for the volumes of similar solids, instead of squaring it."],
            ].map(proper)
            : [
              lure("1/4", `Treats ${cutName} as a midsegment, as the figure suggests, so the small triangle looks like a quarter of the large one; the figure is not drawn to scale.`),
              [S.frac(p, p + q), `Uses the length ratio ${nearName}/${wholeName} without squaring it for area.`],
              [S.frac(pp, ww - pp), `Compares ${small} with ${quad} instead of with the whole triangle.`],
              [S.frac(pp, q * q), `Squares ${nearName}/${farName}, a ratio of two parts of a side rather than part to whole.`],
              [S.frac(p ** 3, (p + q) ** 3), "Cubes the length ratio, as for the volumes of similar solids, instead of squaring it."],
            ].map(proper),
        );
        if (!wrong) continue;
        const target = toQuad ? quad : big;
        return {
          ...common,
          responseType: "multiple-choice",
          figure,
          stem: `${intro} The area of ${small} is what fraction of the area of ${target}?`,
          correct,
          wrong,
          explanation:
            `${similarStep} The scale factor is ${nearName}/${wholeName} = ${k}, so area(${small})/area(${big}) = (${k})² = ${S.frac(pp, ww)}. ` +
            (toQuad
              ? `Take ${pp} parts for the small triangle and ${ww} for the whole; the quadrilateral holds ${ww} − ${pp} = ${ww - pp} parts, so the fraction is ${pp}/${ww - pp}${`${pp}/${ww - pp}` === correct ? "" : ` = ${correct}`}.`
              : `That is the requested fraction, ${correct}.`),
          steps: [
            similarStep,
            wholeStep,
            `Square the factor for areas: (${k})² = ${S.frac(pp, ww)}.`,
            toQuad ? `The quadrilateral is the rest: ${ww - pp} parts of ${ww}, so the fraction is ${pp}/${ww - pp}${`${pp}/${ww - pp}` === correct ? "" : ` = ${correct}`}.` : `The fraction is ${correct}.`,
          ],
          principles: principles.concat(["Areas of similar figures are in the ratio of the square of the scale factor."]),
          trap:
            (accurate ? "" : `The figure is not drawn to scale, so the midsegment reading (${toQuad ? "1/3" : "1/4"}) is wrong. `) +
            "A length ratio is not an area ratio.",
          verify: () => {
            const g = parallelCut(near + far, 10, near);
            const value = toQuad ? g.small / (g.whole - g.small) : g.small / g.whole;
            return close(value, toQuad ? pp / (ww - pp) : pp / ww, 1e-9);
          },
        };
      }
    },
  };

  const angleChase = {
    id: "angle-chase-not-to-scale",
    domain: DOMAIN,
    skill: "Lines, angles, and triangles",
    subskill: "angle relationships",
    difficulty: "Medium",
    title: "Angle chase through a misleading figure",
    recognize:
      "Decide which angle relationships the given facts guarantee (parallel lines, congruent sides) before computing. " +
      "A figure without the not-to-scale note can be trusted; with it, the angle that looks right, or looks equal to another, usually is not.",
    rubric: { steps: 1, concept: 1, interpretation: 1, distractors: 2, abstraction: 1, synthesis: 0, trap: 2 },
    tricks: ["not-to-scale-figure", "neighbouring-rule", "wrong-quantity"],
    build(t) {
      const form = t.pick(["transversal", "isosceles", "bend"]);
      const numeric = t.chance(0.3);
      const accurate = t.chance(0.35);
      if (form === "transversal") return transversalItem(t, numeric, accurate);
      if (form === "isosceles") return isoscelesItem(t, numeric, accurate);
      return bendItem(t, numeric, accurate);
    },
  };

  /* ========================================== triangle-side-bounds (Easy) */

  const SIDE_CONTEXTS = [
    { lead: (p, q) => `Three straight fences form a triangular pen. Two of the fences are ${p} meters and ${q} meters long.`, unit: "meters", what: "the third fence" },
    { lead: (p, q) => `A garden in the shape of a triangle has two sides that are ${p} feet and ${q} feet long.`, unit: "feet", what: "the third side of the garden" },
    { lead: (p, q) => `Three sticks are placed end to end to form a triangle. Two of the sticks are ${p} inches and ${q} inches long.`, unit: "inches", what: "the third stick" },
  ];

  // Whether sides p, q, r close up into a triangle: put p on the x-axis, find
  // the third vertex from its distances q and r, and require it off the axis.
  function closes(p, q, r) {
    const x = (p * p + q * q - r * r) / (2 * p);
    return q * q - x * x > 1e-9;
  }

  const sideBounds = {
    id: "triangle-side-bounds",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "triangle geometry",
    difficulty: "Easy",
    title: "Possible lengths for a third side",
    recognize:
      "Any side of a triangle is shorter than the other two combined and longer than their difference, with neither bound " +
      "allowed: at either bound the three sides lie flat along one segment.",
    rubric: { steps: 1, concept: 0, interpretation: 0, distractors: 1, abstraction: 0, synthesis: 0, trap: 1 },
    tricks: ["context-constraint", "wrong-quantity"],
    build(t) {
      const form = t.pick(["could", "could", "greatest", "least"]);
      const numeric = form !== "could" && t.chance(0.7);
      const withContext = t.chance(0.4);
      return retry(() => {
        const a = t.int(3, 14);
        const b = t.int(a + 2, a + 16);
        const [p, q] = t.chance(0.5) ? [a, b] : [b, a];
        const ctx = withContext ? t.pick(SIDE_CONTEXTS) : null;
        const low = b - a;
        const high = a + b;
        const principles = [
          "Each side of a triangle is shorter than the sum of the other two sides and longer than their difference.",
        ];
        const common = {
          stimulus: null,
          figure: null,
          principles,
          hint: "If the third side were very short or very long, could the two given sides still meet?",
          estimatedSeconds: 55,
        };
        const range = `${low} < ${ctx ? "length" : "x"} < ${high}`;
        if (form === "could") {
          const key = t.int(low + 1, high - 1);
          if (key === a || key === b) return null;
          // Wrong lengths fall outside the interval on either side, as many
          // below as the key's rank, so the key is not always in the middle.
          const below = [[low, `Equals the difference ${b} − ${a}; a third side that short makes the triangle collapse into a segment.`]];
          for (let value = low - t.int(1, 2); value >= 1 && below.length < 3; value -= t.int(1, 2)) {
            below.push([value, `Is shorter than the difference of the other two sides (${low}), so the sides cannot meet.`]);
          }
          const above = [[high, `Equals the sum ${a} + ${b}; the three sides would lie flat along one segment.`]];
          for (let value = high + t.int(1, 3); above.length < 3; value += t.int(1, 3)) {
            above.push([value, `Is longer than the other two sides combined (${high}), so the sides cannot meet.`]);
          }
          const rank = t.pick([0, 1, 2, 3].filter((count) => count <= below.length));
          const wrong = [...below.slice(0, rank), ...above.slice(0, 3 - rank)];
          return {
            ...common,
            responseType: "multiple-choice",
            correct: fmt(key),
            wrong: wrong.map(([value, reason]) => [fmt(value), reason]),
            stem: ctx
              ? `${ctx.lead(p, q)} Which of the following could be the length, in ${ctx.unit}, of ${ctx.what}?`
              : `A triangle has two sides of lengths ${p} and ${q}. Which of the following could be the length of the third side?`,
            explanation:
              `The third side must be longer than ${b} − ${a} = ${low} and shorter than ${a} + ${b} = ${high}. Of the choices, only ${key} is strictly between them.`,
            steps: [`Longer than the difference: more than ${b} − ${a} = ${low}.`, `Shorter than the sum: less than ${a} + ${b} = ${high}.`, `Only ${key} satisfies ${range}.`],
            trap: `A third side of exactly ${low} or ${high} does not make a triangle: the sides would lie flat.`,
            verify: () => closes(a, b, key) && wrong.every(([value]) => !closes(a, b, value)),
          };
        }
        const greatest = form === "greatest";
        const key = greatest ? high - 1 : low + 1;
        const ask = greatest ? "greatest" : "least";
        const stem = ctx
          ? `${ctx.lead(p, q)} The length of ${ctx.what} is a whole number of ${ctx.unit}. What is the ${ask} possible length, in ${ctx.unit}, of ${ctx.what}?`
          : `The lengths of the sides of a triangle are ${p}, ${q}, and x, where x is an integer. What is the ${ask} possible value of x?`;
        return packSpread(t, numeric, key, fmt(key), greatest
          ? [
            [fmt(high), `Equals the sum ${a} + ${b}; a side that long makes the triangle flatten into a segment.`],
            [fmt(b), `Assumes the third side can be no longer than the longest given side, ${b}.`],
            [fmt(low + 1), "Gives the least possible length instead of the greatest."],
          ]
          : [
            [fmt(low), `Equals the difference ${b} − ${a}; a side that short makes the triangle collapse into a segment.`],
            [fmt(1), "Assumes any positive length works for the third side."],
            [fmt(high - 1), "Gives the greatest possible length instead of the least."],
          ], {
          ...common,
          stem,
          explanation:
            `The third side must satisfy ${b} − ${a} < ${ctx ? "length" : "x"} < ${a} + ${b}, that is, ${range}. ` +
            `The ${ask} whole number in that range is ${key}; ${greatest ? high : low} itself is not allowed.`,
          steps: [
            `Bounds: more than ${b} − ${a} = ${low} and less than ${a} + ${b} = ${high}.`,
            `Neither bound is allowed, so the ${ask} whole number is ${key}.`,
          ],
          trap: `${greatest ? high : low} is the bound itself; a side of that length makes the three sides lie along one segment, so it is not a triangle.`,
          verify: () => closes(a, b, key) && !closes(a, b, greatest ? key + 1 : key - 1),
        });
      });
    },
  };

  /* ===================================== shared-height-area-ratio (Medium) */

  const CEVIAN_NAMES = [["A", "B", "C", "D"], ["P", "Q", "R", "S"], ["J", "K", "L", "M"], ["E", "F", "G", "H"]];

  const sharedHeight = {
    id: "shared-height-area-ratio",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "triangle geometry",
    difficulty: "Medium",
    title: "Triangles that share a height",
    recognize:
      "Triangles with a common vertex and bases along one line have the same height, so their areas are in the ratio of " +
      "their bases. Compare a part of the base with the whole base when the whole triangle is involved, and do not square: " +
      "these triangles are not similar.",
    rubric: { steps: 1, concept: 1, interpretation: 1, distractors: 1, abstraction: 0, synthesis: 0, trap: 1 },
    tricks: ["part-vs-whole", "neighbouring-rule", "intermediate-value"],
    build(t) {
      const form = t.pick(["whole", "whole", "part", "part", "length"]);
      const numeric = t.chance(0.35);
      const inText = form === "length" || t.chance(0.35);
      return retry(() => {
        const [A, B, Cn, D] = t.pick(CEVIAN_NAMES);
        const m = t.int(2, 12);
        const n = t.int(2, 12);
        if (m === n || m + n < 7) return null;
        const u = t.int(2, 15);
        const aspect = (2 * u) / (m + n);
        if (aspect < 0.35 || aspect > 1) return null;
        const xA = (m + n) * t.int(20, 80) / 100;
        if (Math.abs(xA - m) < 0.12 * (m + n)) return null;
        const model = { A: [xA, 2 * u], B: [0, 0], C: [m + n, 0], D: [m, 0] };
        const map = fitPoints(Object.values(model), 400, 250, 44);
        const s = Object.fromEntries(Object.entries(model).map(([key, point]) => [key, map(point)]));
        const G = centroid([s.A, s.B, s.C]);
        const parts = [
          P.polygon([s.A, s.B, s.C]),
          seg(s.A, s.D, 1.8),
          nameAway(s.A, G, A), name(add(s.B, [-12, 12]), B), name(add(s.C, [12, 12]), Cn), name(add(s.D, [0, 18]), D),
        ];
        if (!inText) {
          parts.push(measure(add(mid(s.B, s.D), [0, 18]), num(m)));
          parts.push(measure(add(mid(s.D, s.C), [0, 18]), num(n)));
        }
        const alt =
          `Triangle ${A}${B}${Cn} with base ${B}${Cn} along the bottom and ${A} above it. Point ${D} lies on ${B}${Cn}, and segment ${A}${D} is drawn, ` +
          `forming triangles ${A}${B}${D} and ${A}${D}${Cn}.` +
          (inText ? "" : ` ${B}${D} is labeled ${m} and ${D}${Cn} is labeled ${n}.`) + " The figure is drawn to scale.";
        const figure = { svg: S.svg(400, 250, parts, alt), alt, notToScale: false };
        const tri = { left: `${A}${B}${D}`, right: `${A}${D}${Cn}`, whole: `${A}${B}${Cn}` };
        const seg1 = { left: `${B}${D}`, right: `${D}${Cn}` };
        const base = { left: m, right: n };
        const area = { left: m * u, right: n * u };
        // The length form asks for a part of the base, so it never states the parts.
        const lengths = inText && form !== "length" ? `, ${B}${D} = ${m}, and ${D}${Cn} = ${n}` : "";
        const intro = inText
          ? `In triangle ${A}${B}${Cn} shown, point ${D} lies on ${B}${Cn}${lengths}.`
          : `In the figure shown, point ${D} lies on side ${B}${Cn} of triangle ${A}${B}${Cn}.`;
        const sameHeight =
          `Triangles ${tri.left}, ${tri.right}, and ${tri.whole} all have the same height, the distance from ${A} to line ${B}${Cn}, ` +
          "so their areas are in the same ratio as their bases.";
        const principles = [
          "The area of a triangle is (1/2) × base × height.",
          "Triangles with the same height have areas in the same ratio as their bases.",
        ];
        const common = { stimulus: null, figure, principles, estimatedSeconds: 95, hint: `What do triangles ${tri.left} and ${tri.whole} have in common?` };
        const check = (value) => () => {
          const left = shoelace([model.A, model.B, model.D]);
          const right = shoelace([model.A, model.D, model.C]);
          return close(left, area.left) && close(right, area.right) && close(left + right, shoelace([model.A, model.B, model.C])) && value();
        };
        const side = t.pick(["left", "right"]);
        const other = side === "left" ? "right" : "left";
        const g = base[side];
        const o = base[other];
        if (form === "whole") {
          const Ag = area[side];
          const key = (m + n) * u;
          return packSpread(t, numeric, key, fmt(key), [
            [shown(area[other], 2), `Gives the area of triangle ${tri[other]}, only part of triangle ${tri.whole}.`],
            [shown((Ag * (g + o) ** 2) / (g * g), 2), `Squares the ratio of the bases, as for similar triangles; triangles ${tri[side]} and ${tri.whole} share a height but are not similar.`],
            [shown((Ag * (g + o)) / o, 2), `Scales by ${B}${Cn}/${seg1[other]}, matching triangle ${tri[side]} with the wrong part of the base.`],
            [shown(Ag + o, 2), `Adds the length ${seg1[other]} to the area.`],
            [shown(2 * Ag, 2), `Doubles the area of triangle ${tri[side]}, as if ${D} were the midpoint of ${B}${Cn}.`],
            [shown(Ag * (g + o), 2), `Multiplies the area by ${B}${Cn} = ${g + o} instead of by the ratio of the bases.`],
          ], {
            ...common,
            stem: `${intro} The area of triangle ${tri[side]} is ${fmt(Ag)}. What is the area of triangle ${tri.whole}?`,
            explanation:
              `${sameHeight} Base ${seg1[side]} = ${g} is ${g} out of ${B}${Cn} = ${g + o}, so area(${tri.whole}) = ${fmt(Ag)} × ${g + o}/${g} = ${fmt(key)}.`,
            steps: [
              `The triangles share the height from ${A}, so area is proportional to base.`,
              `${B}${Cn} = ${m} + ${n} = ${m + n}, and area(${tri[side]}) : area(${tri.whole}) = ${g} : ${g + o}.`,
              `area(${tri.whole}) = ${fmt(Ag)} × ${g + o}/${g} = ${fmt(key)}.`,
            ],
            trap: `Triangle ${tri[other]} (area ${fmt(area[other])}) is only part of triangle ${tri.whole}; and the bases are not squared, since the triangles are not similar.`,
            verify: check(() => close((shoelace([model.A, model.B, model.C]) / shoelace(side === "left" ? [model.A, model.B, model.D] : [model.A, model.D, model.C])) * Ag, key)),
          });
        }
        if (form === "part") {
          const K = (m + n) * u;
          const key = area[side];
          return packSpread(t, numeric, key, fmt(key), [
            [shown(area[other], 2), `Gives the area of triangle ${tri[other]} instead of triangle ${tri[side]}.`],
            [shown((K * g) / o, 2), `Uses ${seg1[side]}/${seg1[other]}, a ratio of the two parts of the base, instead of ${seg1[side]}/${B}${Cn}.`],
            [shown((K * g * g) / (g + o) ** 2, 2), `Squares the ratio of the bases, as for similar triangles; these triangles share a height but are not similar.`],
            [shown(K / 2, 2), `Splits the area of triangle ${tri.whole} evenly, as if ${D} were the midpoint of ${B}${Cn}.`],
          ], {
            ...common,
            stem: `${intro} The area of triangle ${tri.whole} is ${fmt(K)}. What is the area of triangle ${tri[side]}?`,
            explanation: `${sameHeight} Base ${seg1[side]} = ${g} is ${g}/${g + o} of ${B}${Cn}, so area(${tri[side]}) = ${fmt(K)} × ${g}/${g + o} = ${fmt(key)}.`,
            steps: [
              `The triangles share the height from ${A}, so area is proportional to base.`,
              `${seg1[side]} is ${g} of the ${g + o} units of ${B}${Cn}.`,
              `area(${tri[side]}) = ${fmt(K)} × ${g}/${g + o} = ${fmt(key)}.`,
            ],
            trap: `The fraction is ${seg1[side]}/${B}${Cn}, part over whole; ${seg1[side]}/${seg1[other]} compares two parts and gives ${S.frac(K * g, o)}.`,
            verify: check(() => close(shoelace(side === "left" ? [model.A, model.B, model.D] : [model.A, model.D, model.C]), key)),
          });
        }
        // length: the areas of both parts and BC given; one part of the base asked.
        const key = g;
        const h = 2 * u;
        return packSpread(t, numeric, key, fmt(key), [
          [shown(o, 2), `Gives the length of ${seg1[other]} instead of ${seg1[side]}.`],
          [shown(((m + n) * area[side]) / area[other], 2), `Takes ${fmt(area[side])}/${fmt(area[other])}, the ratio of the two areas, as the fraction of ${B}${Cn} instead of ${fmt(area[side])}/${fmt(area[side] + area[other])}.`],
          [h === m + n ? null : shown(h, 2), `Finds the height of the triangles, ${h}, and stops.`],
          [shown((m + n) / 2, 2), `Assumes ${D} is the midpoint of ${B}${Cn}.`],
        ], {
          ...common,
          stem:
            `${intro} The length of ${B}${Cn} is ${m + n}, and the areas of triangles ${tri.left} and ${tri.right} are ${fmt(area.left)} and ${fmt(area.right)}, respectively. ` +
            `What is the length of ${seg1[side]}?`,
          explanation:
            `${sameHeight} Triangle ${tri[side]} has ${fmt(area[side])} of the total area ${fmt(area.left + area.right)}, so ${seg1[side]} is that same fraction of ${B}${Cn}: ` +
            `${m + n} × ${fmt(area[side])}/${fmt(area.left + area.right)} = ${key}.`,
          steps: [
            `Total area: ${fmt(area.left)} + ${fmt(area.right)} = ${fmt(area.left + area.right)}.`,
            `The triangles share a height, so ${seg1[side]}/${B}${Cn} = ${fmt(area[side])}/${fmt(area.left + area.right)}.`,
            `${seg1[side]} = ${m + n} × ${fmt(area[side])}/${fmt(area.left + area.right)} = ${key}.`,
          ],
          trap: `The fraction of ${B}${Cn} is area(${tri[side]}) over the whole area, not over the other part.`,
          verify: check(() => close(dist(model.B, model.D), m) && close(side === "left" ? dist(model.B, model.D) : dist(model.D, model.C), key)),
        });
      });
    },
  };

  /* ============================= altitude-hypotenuse-similarity (Hard) */

  // A printable length: a whole number, a two-place decimal, or a radical.
  const lengthText = (value) => {
    if (!Number.isFinite(value) || value <= 0) return null;
    if (isClean(value, 2)) return round4(value);
    return surd(value);
  };

  const ALTITUDE_NAMES = [["A", "B", "C", "D"], ["P", "Q", "R", "S"], ["J", "K", "L", "M"], ["E", "F", "G", "H"]];

  const altitudeHypotenuse = {
    id: "altitude-hypotenuse-similarity",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "similarity",
    difficulty: "Medium",
    title: "The altitude to the hypotenuse",
    recognize:
      "The altitude to the hypotenuse splits a right triangle into two triangles similar to it and to each other. Match " +
      "angles to pair sides: the altitude is the geometric mean of the two parts of the hypotenuse, and each leg is the " +
      "geometric mean of the hypotenuse and the part next to it. The Pythagorean theorem alone leaves two unknowns.",
    // Medium (relabelled from Hard, 2026-09-26 review): a known structure
    // (the three similar right triangles) applied with one proportion.
    rubric: { steps: 1, concept: 2, interpretation: 1, distractors: 2, abstraction: 0, synthesis: 0, trap: 2 },
    tricks: ["neighbouring-rule", "part-vs-whole", "wrong-quantity"],
    build(t) {
      const ask = t.pick(["altitude", "leg", "part", "hypotenuse"]);
      const numeric = t.chance(0.3);
      return retry(() => {
        const [A, B, Cn, D] = t.pick(ALTITUDE_NAMES);
        // AD = s·m², DB = s·n², so CD = s·m·n; AC = s·m·√(m² + n²).
        const s = t.pick([1, 1, 2, 3, 4, 5]);
        const m = t.int(1, 5);
        const n = t.int(1, 6);
        if (m === n) return null;
        const AD = s * m * m;
        const DB = s * n * n;
        const AB = AD + DB;
        const CD = s * m * n;
        const AC = Math.sqrt(AD * AB);
        const BC = Math.sqrt(DB * AB);
        if (AB > 80 || AB < 5) return null;
        const text = { AD, DB, AB, CD, AC: lengthText(AC), BC: lengthText(BC) };
        if (!text.AC || !text.BC) return null;
        const seg2 = (key) => ({ AD: `${A}${D}`, DB: `${D}${B}`, AB: `${A}${B}`, CD: `${Cn}${D}`, AC: `${A}${Cn}`, BC: `${B}${Cn}` }[key]);
        let given;
        let key;
        let keyValue;
        let list;
        let explanation;
        let steps;
        if (ask === "altitude") {
          given = ["AD", "DB"];
          keyValue = CD;
          key = CD;
          list = [
            [(AD + DB) / 2, `Averages ${seg2("AD")} and ${seg2("DB")}; the altitude is their geometric mean, not their average.`],
            [DB > AD ? Math.sqrt(DB * DB - AD * AD) : null, `Treats ${seg2("CD")} as a leg of a right triangle with hypotenuse ${seg2("DB")} and other leg ${seg2("AD")}; those segments are not in one right triangle.`],
            [Math.sqrt(AD * AD + DB * DB), `Adds the squares of ${seg2("AD")} and ${seg2("DB")}, as if they were legs of one right triangle.`],
            [AC, `Gives ${seg2("AC")}, the hypotenuse of triangle ${A}${Cn}${D}, instead of the altitude.`],
            [Math.abs(DB - AD), `Subtracts ${seg2("AD")} from ${seg2("DB")}.`],
          ];
          explanation =
            `Triangles ${A}${D}${Cn} and ${Cn}${D}${B} are similar (each shares an acute angle with triangle ${A}${Cn}${B}), with ${A}${D} matching ${Cn}${D} ` +
            `and ${Cn}${D} matching ${D}${B}. So ${A}${D}/${Cn}${D} = ${Cn}${D}/${D}${B}, which gives ${Cn}${D}² = ${AD} × ${DB} = ${fmt(AD * DB)} and ${Cn}${D} = ${CD}.`;
          steps = [
            `Angle ${A} is in both triangle ${A}${D}${Cn} and triangle ${A}${Cn}${B}, and angle ${B} is in both triangle ${Cn}${D}${B} and triangle ${A}${Cn}${B}, so all three right triangles are similar.`,
            `In triangles ${A}${D}${Cn} and ${Cn}${D}${B}: ${A}${D}/${Cn}${D} = ${Cn}${D}/${D}${B}.`,
            `${Cn}${D}² = ${AD} × ${DB} = ${fmt(AD * DB)}, so ${Cn}${D} = ${CD}.`,
          ];
        } else if (ask === "leg") {
          given = ["AD", "AB"];
          keyValue = AC;
          key = text.AC;
          list = [
            [Math.sqrt(AB * AB - AD * AD), `Treats ${seg2("AD")} and ${seg2("AB")} as a leg and the hypotenuse of one right triangle; ${seg2("AB")} is not a side of triangle ${A}${D}${Cn}.`],
            [(AD + AB) / 2, `Averages ${seg2("AD")} and ${seg2("AB")}; the leg is their geometric mean.`],
            [CD, `Gives ${seg2("CD")}, the altitude, instead of the leg ${seg2("AC")}.`],
            [BC, `Pairs ${seg2("AB")} with ${seg2("DB")} instead of ${seg2("AD")}, which gives ${seg2("BC")}.`],
            [DB, `Gives ${seg2("DB")}, the rest of the hypotenuse.`],
          ];
          explanation =
            `Triangle ${A}${D}${Cn} is similar to triangle ${A}${Cn}${B} (they share angle ${A}), with ${A}${D} matching ${A}${Cn} and ${A}${Cn} matching ${A}${B}. ` +
            `So ${A}${D}/${A}${Cn} = ${A}${Cn}/${A}${B}, which gives ${A}${Cn}² = ${AD} × ${AB} = ${fmt(AD * AB)} and ${A}${Cn} = ${S.label(text.AC)}.`;
          steps = [
            `Triangles ${A}${D}${Cn} and ${A}${Cn}${B} share angle ${A} and each has a right angle, so they are similar.`,
            `Corresponding sides: ${A}${D}/${A}${Cn} = ${A}${Cn}/${A}${B}.`,
            `${A}${Cn}² = ${AD} × ${AB} = ${fmt(AD * AB)}, so ${A}${Cn} = ${S.label(text.AC)}.`,
          ];
        } else if (ask === "part") {
          given = ["CD", "AD"];
          keyValue = DB;
          key = DB;
          list = [
            [(AD * AD) / CD, `Sets up the proportion upside down, ${D}${B}/${Cn}${D} = ${Cn}${D}/${A}${D} read as ${D}${B} = ${A}${D}²/${Cn}${D}.`],
            [CD > AD ? Math.sqrt(CD * CD - AD * AD) : null, `Treats ${seg2("DB")} as a leg of a right triangle with hypotenuse ${seg2("CD")}.`],
            [AC, `Gives ${seg2("AC")}, the hypotenuse of triangle ${A}${D}${Cn}.`],
            [2 * CD - AD, `Assumes ${seg2("CD")} is the average of ${seg2("AD")} and ${seg2("DB")}.`],
            [AB, `Gives the whole hypotenuse ${seg2("AB")} instead of ${seg2("DB")}.`],
          ];
          explanation =
            `Triangles ${A}${D}${Cn} and ${Cn}${D}${B} are similar, with ${A}${D} matching ${Cn}${D} and ${Cn}${D} matching ${D}${B}: ` +
            `${A}${D}/${Cn}${D} = ${Cn}${D}/${D}${B}, so ${D}${B} = ${CD}² ÷ ${AD} = ${DB}.`;
          steps = [
            `Triangles ${A}${D}${Cn}, ${Cn}${D}${B}, and ${A}${Cn}${B} are similar right triangles.`,
            `${A}${D}/${Cn}${D} = ${Cn}${D}/${D}${B}.`,
            `${D}${B} = ${CD}² ÷ ${AD} = ${fmt(CD * CD)} ÷ ${AD} = ${DB}.`,
          ];
        } else {
          given = ["AC", "AD"];
          keyValue = AB;
          key = AB;
          list = [
            [Math.sqrt(AC * AC + AD * AD), `Adds the squares of ${seg2("AC")} and ${seg2("AD")}, as if ${seg2("AB")} were the hypotenuse of a right triangle with those legs.`],
            [AC + AD, `Adds ${seg2("AC")} and ${seg2("AD")}.`],
            [CD, `Gives ${seg2("CD")}, the other leg of triangle ${A}${D}${Cn}.`],
            [DB, `Gives ${seg2("DB")} instead of the whole hypotenuse ${seg2("AB")}.`],
            [(AD * AD) / AC, `Sets up the proportion upside down, reading ${seg2("AD")}/${seg2("AC")} = ${seg2("AC")}/${seg2("AB")} as ${seg2("AB")} = ${seg2("AD")}²/${seg2("AC")}.`],
          ];
          explanation =
            `Triangle ${A}${D}${Cn} is similar to triangle ${A}${Cn}${B}, so ${A}${D}/${A}${Cn} = ${A}${Cn}/${A}${B}. ` +
            `Then ${A}${B} = ${A}${Cn}² ÷ ${A}${D} = ${fmt(Math.round(AC * AC))} ÷ ${AD} = ${AB}.`;
          steps = [
            `Triangles ${A}${D}${Cn} and ${A}${Cn}${B} share angle ${A} and each has a right angle, so they are similar.`,
            `${A}${D}/${A}${Cn} = ${A}${Cn}/${A}${B}.`,
            `${A}${B} = ${A}${Cn}² ÷ ${A}${D} = ${fmt(Math.round(AC * AC))} ÷ ${AD} = ${AB}.`,
          ];
        }
        if (numeric && typeof key !== "number") return null;
        const printed = list.map(([value, reason]) => [value === null ? null : lengthText(value), reason]);
        const wrong = wrongFor(t, numeric, key, printed, { whole: true, positive: true });
        if (!wrong) return null;
        // Figure: hypotenuse along the bottom, drawn to scale.
        const model = { A: [0, 0], B: [AB, 0], D: [AD, 0], C: [AD, CD] };
        const map = fitPoints(Object.values(model), 400, 260, 46);
        const sc = Object.fromEntries(Object.entries(model).map(([k2, p]) => [k2, map(p)]));
        const G = centroid([sc.A, sc.B, sc.C]);
        const parts = [
          P.polygon([sc.A, sc.B, sc.C]),
          seg(sc.C, sc.D, 1.8),
          C.rightMark(sc.C, sc.A, sc.B, 11),
          C.rightMark(sc.D, sc.B, sc.C, 10),
          nameAway(sc.A, G, A), nameAway(sc.B, G, B), name(add(sc.C, [0, -15]), Cn), name(add(sc.D, [0, 18]), D),
        ];
        const labelFor = {
          AD: () => measure(add(mid(sc.A, sc.D), [0, 18]), num(AD)),
          DB: () => measure(add(mid(sc.D, sc.B), [0, 18]), num(DB)),
          CD: () => measure(add(mid(sc.C, sc.D), [-8, 0]), num(CD), "end"),
          AC: () => sideLabel(sc.A, sc.C, sc.B, S.label(text.AC)),
          AB: null,
        };
        const onFigure = given.filter((k2) => labelFor[k2]);
        onFigure.forEach((k2) => parts.push(labelFor[k2]()));
        if (labelsClash(parts, 400, 260)) return null;
        const givenText = given.map((k2) => `${seg2(k2)} = ${S.label(text[k2])}`);
        const alt =
          `Right triangle ${A}${Cn}${B} with the right angle at ${Cn} and hypotenuse ${A}${B} along the bottom. Segment ${Cn}${D} is drawn from ${Cn} ` +
          `to ${D} on ${A}${B}, perpendicular to ${A}${B}. ${onFigure.map((k2) => `${seg2(k2)} is labeled ${S.label(text[k2])}`).join(", and ")}. The figure is drawn to scale.`;
        const askName = { altitude: seg2("CD"), leg: seg2("AC"), part: seg2("DB"), hypotenuse: seg2("AB") }[ask];
        return {
          responseType: numeric ? "numeric" : "multiple-choice",
          estimatedSeconds: 120,
          stimulus: null,
          figure: { svg: S.svg(400, 260, parts, alt), alt, notToScale: false },
          stem:
            `In the figure shown, triangle ${A}${Cn}${B} has a right angle at ${Cn}, and ${Cn}${D} is perpendicular to ${A}${B}. ` +
            `If ${givenText.join(" and ")}, what is the length of ${askName}?`,
          correct: key,
          wrong,
          hint: `Which triangles in the figure have the same angles as triangle ${A}${Cn}${B}?`,
          explanation,
          steps,
          principles: [
            "The altitude to the hypotenuse of a right triangle forms two triangles similar to the original triangle and to each other.",
            "Corresponding sides of similar triangles are proportional; pair sides that are opposite equal angles.",
          ],
          trap: `With only the Pythagorean theorem there are two unknowns; averaging the parts, or treating ${seg2("AD")} and ${seg2("AB")} as sides of one right triangle, gives an offered wrong answer.`,
          verify: () => {
            // Measure the constructed triangle: right angle at C, CD ⊥ AB.
            const right = close(angleAt(model.C, model.A, model.B), 90) && close(angleAt(model.D, model.B, model.C), 90);
            const measured = { altitude: dist(model.C, model.D), leg: dist(model.A, model.C), part: dist(model.D, model.B), hypotenuse: dist(model.A, model.B) }[ask];
            return right && close(measured, keyValue) && close(C.surdValue(S.label(key)), keyValue);
          },
        };
      });
    },
  };

  /* ==================================== nonparallel-similarity (Hard) */

  const ANTI_NAMES = [["A", "B", "C", "D", "E"], ["P", "Q", "R", "S", "T"], ["J", "K", "L", "M", "N"], ["F", "G", "H", "J", "K"]];

  const antiparallel = {
    id: "nonparallel-similarity",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "similarity",
    difficulty: "Hard",
    title: "Similar triangles matched by angles, not by position",
    recognize:
      "Two marked equal angles make the small triangle similar to the large one, but the segment is not parallel to the " +
      "third side: match vertices by the equal angles, so the side next to the shared angle in one triangle pairs with " +
      "the side across from it in the other. The side-splitter proportion for parallel lines does not apply.",
    rubric: { steps: 1, concept: 2, interpretation: 2, distractors: 2, abstraction: 0, synthesis: 0, trap: 2 },
    tricks: ["neighbouring-rule", "part-vs-whole", "wrong-quantity"],
    build(t) {
      const ask = t.pick(["DB", "EC", "DE"]);
      const numeric = t.chance(0.3);
      return retry(() => {
        const [A, B, Cn, D, E] = t.pick(ANTI_NAMES);
        const b = t.int(6, 20); // AB
        const c = t.int(6, 20); // AC
        if (Math.abs(b - c) < 3) return null;
        const [r, q] = t.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]);
        const k = r / q;
        // Triangle AED ~ triangle ABC with E ↔ B and D ↔ C: AE = k·AB, AD = k·AC.
        const AE = k * b;
        const AD = k * c;
        if (!Number.isInteger(AE) || !Number.isInteger(AD) || AD >= b - 1 || AE >= c - 1) return null;
        // Build the triangle from three whole-number sides, so a stated BC
        // matches the drawing.
        const BC = t.int(Math.abs(b - c) + 2, b + c - 2);
        const alpha = Math.acos((b * b + c * c - BC * BC) / (2 * b * c)) * 180 / Math.PI;
        if (alpha < 40 || alpha > 85) return null;
        const half = toRad(alpha / 2);
        const model = { A: [0, 0], B: [-b * Math.sin(half), -b * Math.cos(half)], C: [c * Math.sin(half), -c * Math.cos(half)] };
        model.D = lerp(model.A, model.B, AD / b);
        model.E = lerp(model.A, model.C, AE / c);
        const angB = angleAt(model.B, model.A, model.C);
        const angC = angleAt(model.C, model.A, model.B);
        if (Math.min(angB, angC) < 32) return null;
        let key;
        let given;
        let list;
        let explanation;
        let steps;
        const parallelNote = `that proportion needs ${D}${E} parallel to ${B}${Cn}, and it is not`;
        if (ask === "DB") {
          // Given AD, AE, AC; AB = AE·AC/AD.
          key = b - AD;
          const wrongAB = (AD * c) / AE;
          given = [`${A}${D} = ${AD}`, `${A}${E} = ${AE}`, `${A}${Cn} = ${c}`];
          list = [
            [wrongAB - AD, `Uses the parallel-line proportion ${A}${D}/${A}${B} = ${A}${E}/${A}${Cn}; ${parallelNote}.`],
            [b, `Finds ${A}${B} = ${b} and stops; ${D}${B} is the part of ${A}${B} beyond ${D}.`],
            [c - AD, `Subtracts ${A}${D} from ${A}${Cn} instead of from ${A}${B}.`],
            [wrongAB, `Uses the parallel-line proportion and gives ${A}${B} instead of ${D}${B}.`],
            [c - AE, `Gives ${E}${Cn}, the part of ${A}${Cn} beyond ${E}.`],
          ];
          explanation =
            `Angle ${A} is shared and angle ${A}${E}${D} = angle ${A}${B}${Cn}, so triangle ${A}${E}${D} is similar to triangle ${A}${B}${Cn} with ${E} ↔ ${B} and ${D} ↔ ${Cn}. ` +
            `Then ${A}${E}/${A}${B} = ${A}${D}/${A}${Cn}: ${AE}/${A}${B} = ${AD}/${c}, so ${A}${B} = ${AE} × ${c} ÷ ${AD} = ${b} and ${D}${B} = ${b} − ${AD} = ${key}.`;
          steps = [
            `Match by angles: ${A} ↔ ${A}, ${E} ↔ ${B}, ${D} ↔ ${Cn}, so triangle ${A}${E}${D} ~ triangle ${A}${B}${Cn}.`,
            `${A}${E}/${A}${B} = ${A}${D}/${A}${Cn}, so ${A}${B} = ${AE} × ${c} ÷ ${AD} = ${b}.`,
            `${D}${B} = ${A}${B} − ${A}${D} = ${b} − ${AD} = ${key}.`,
          ];
        } else if (ask === "EC") {
          // Given AD, AE, AB; AC = AD·AB/AE.
          key = c - AE;
          const wrongAC = (AE * b) / AD;
          given = [`${A}${D} = ${AD}`, `${A}${E} = ${AE}`, `${A}${B} = ${b}`];
          list = [
            [wrongAC - AE, `Uses the parallel-line proportion ${A}${D}/${A}${B} = ${A}${E}/${A}${Cn}; ${parallelNote}.`],
            [c, `Finds ${A}${Cn} = ${c} and stops; ${E}${Cn} is the part of ${A}${Cn} beyond ${E}.`],
            [b - AE, `Subtracts ${A}${E} from ${A}${B} instead of from ${A}${Cn}.`],
            [wrongAC, `Uses the parallel-line proportion and gives ${A}${Cn} instead of ${E}${Cn}.`],
            [b - AD, `Gives ${D}${B}, the part of ${A}${B} beyond ${D}.`],
          ];
          explanation =
            `Angle ${A} is shared and angle ${A}${E}${D} = angle ${A}${B}${Cn}, so triangle ${A}${E}${D} is similar to triangle ${A}${B}${Cn} with ${E} ↔ ${B} and ${D} ↔ ${Cn}. ` +
            `Then ${A}${D}/${A}${Cn} = ${A}${E}/${A}${B}: ${AD}/${A}${Cn} = ${AE}/${b}, so ${A}${Cn} = ${AD} × ${b} ÷ ${AE} = ${c} and ${E}${Cn} = ${c} − ${AE} = ${key}.`;
          steps = [
            `Match by angles: ${A} ↔ ${A}, ${E} ↔ ${B}, ${D} ↔ ${Cn}, so triangle ${A}${E}${D} ~ triangle ${A}${B}${Cn}.`,
            `${A}${D}/${A}${Cn} = ${A}${E}/${A}${B}, so ${A}${Cn} = ${AD} × ${b} ÷ ${AE} = ${c}.`,
            `${E}${Cn} = ${A}${Cn} − ${A}${E} = ${c} − ${AE} = ${key}.`,
          ];
        } else {
          // Given AD, AE, AB, BC; DE = BC·AE/AB.
          const BCtext = BC;
          key = (BC * AE) / b;
          given = [`${A}${D} = ${AD}`, `${A}${E} = ${AE}`, `${A}${B} = ${b}`, `${B}${Cn} = ${BCtext}`];
          list = [
            [(BC * AD) / b, `Pairs ${D}${E} with ${B}${Cn} through ${A}${D}/${A}${B}, as if ${D}${E} were parallel to ${B}${Cn}.`],
            [(BC * b) / AE, `Uses the scale factor upside down.`],
            [BC - (b - AE), `Subtracts the difference ${A}${B} − ${A}${E} from ${B}${Cn}, as if the triangles differed by a fixed amount.`],
            [(BC * AE * AE) / (b * b), "Squares the scale factor, as for areas."],
          ];
          explanation =
            `Triangle ${A}${E}${D} is similar to triangle ${A}${B}${Cn} with ${E} ↔ ${B} and ${D} ↔ ${Cn}, so ${E}${D} corresponds to ${B}${Cn} and the scale factor is ` +
            `${A}${E}/${A}${B} = ${AE}/${b}. So ${D}${E} = ${BCtext} × ${AE}/${b} = ${num(round4(key))}.`;
          steps = [
            `Match by angles: ${E} ↔ ${B}, ${D} ↔ ${Cn}, so triangle ${A}${E}${D} ~ triangle ${A}${B}${Cn}.`,
            `Scale factor: ${A}${E}/${A}${B} = ${AE}/${b} (not ${A}${D}/${A}${B}).`,
            `${D}${E} = ${BCtext} × ${AE}/${b} = ${num(round4(key))}.`,
          ];
        }
        if (!isClean(key, 2) || key <= 0) return null;
        key = round4(key);
        const printed = list.map(([value, reason]) => [Number.isFinite(value) && value > 0 && isClean(value, 2) ? round4(value) : null, reason]);
        // The parallel-line answer is the trap this item exists for: always offered.
        if (printed[0][0] === null) return null;
        const wrong = wrongFor(t, numeric, key, printed, { keep: 1, positive: true });
        if (!wrong) return null;
        if (numeric && !C.fitsGrid(key)) return null;
        // Figure to scale; the equal angles are marked with a single arc each.
        const pts = [model.A, model.B, model.C, model.D, model.E];
        const map = fitPoints(pts, 400, 270, 44);
        const [As, Bs, Cs, Ds, Es] = pts.map(map);
        const G = centroid([As, Bs, Cs]);
        const parts = [
          P.polygon([As, Bs, Cs]),
          segHard(Ds, Es),
          angleArc(Es, As, Ds, 16),
          angleArc(Bs, As, Cs, 16),
          nameAway(As, G, A), nameAway(Bs, G, B), nameAway(Cs, G, Cn),
          name(add(Ds, mul(normalAway(As, Bs, G), 15)), D),
          name(add(Es, mul(normalAway(As, Cs, G), 15)), E),
        ];
        if (labelsClash(parts, 400, 270)) return null;
        const alt =
          `Triangle ${A}${B}${Cn} with ${A} at the top. Point ${D} is on side ${A}${B} and point ${E} is on side ${A}${Cn}, and segment ${D}${E} is drawn; ` +
          `${D}${E} is not parallel to ${B}${Cn}. Angle ${A}${E}${D} and angle ${A}${B}${Cn} are each marked with one arc, showing they are equal. The figure is drawn to scale.`;
        const askName = { DB: `${D}${B}`, EC: `${E}${Cn}`, DE: `${D}${E}` }[ask];
        return {
          responseType: numeric ? "numeric" : "multiple-choice",
          estimatedSeconds: 125,
          stimulus: null,
          figure: { svg: S.svg(400, 270, parts, alt), alt, notToScale: false },
          stem:
            `In the figure shown, ${D} lies on ${A}${B}, ${E} lies on ${A}${Cn}, and angle ${A}${E}${D} has the same measure as angle ${A}${B}${Cn}. ` +
            `If ${given.slice(0, -1).join(", ")}, and ${given[given.length - 1]}, what is the length of ${askName}?`,
          correct: key,
          wrong,
          hint: `Which angle of triangle ${A}${E}${D} matches angle ${Cn}?`,
          explanation,
          steps,
          principles: [
            "Two triangles with two pairs of equal angles are similar; corresponding sides lie opposite equal angles.",
            "The side-splitter proportion (a segment parallel to a side divides the other two sides proportionally) needs parallel lines.",
          ],
          trap: `The figure looks like a parallel cut, but ${D}${E} is not parallel to ${B}${Cn}: ${A}${D} pairs with ${A}${Cn} and ${A}${E} with ${A}${B}.`,
          verify: () => {
            const equal = close(angleAt(model.E, model.A, model.D), angleAt(model.B, model.A, model.C), 1e-9);
            const measured = { DB: dist(model.D, model.B), EC: dist(model.E, model.C), DE: dist(model.D, model.E) }[ask];
            return equal && close(measured, key, 1e-6) && close(dist(model.A, model.D), AD) && close(dist(model.A, model.E), AE);
          },
        };
      });
    },
  };

  /* ====================================== regular-polygon-angles (Hard) */

  const interiorAngle = (n) => 180 - 360 / n;

  // A regular polygon from its interior-to-exterior angle ratio (Medium).
  function polygonItem(t, form) {
      const numeric = t.chance(0.35);
      // An interior angle and its exterior angle add to 180°, a look-alike
      // pair; so do a number of sides and its half. Each item offers one
      // such pair on the key or one among the wrong answers, never a
      // pattern that marks the key.
      const pairOnKey = t.chance(0.5);
      const common = {
        principles: [
          "The exterior angles of any convex polygon add to 360°; a regular polygon with n sides has exterior angles of 360°/n.",
          "At each vertex, the interior angle and the exterior angle add to 180°.",
        ],
        hint: "What is true of the exterior angles of every polygon?",
        estimatedSeconds: 115,
        stimulus: null,
      };
      return retry(() => {
        if (form === "ratio") {
          // Interior : exterior = a : b, so the exterior angle is 180b/(a + b).
          // Whole-number sides need b = 1 (n = 2a + 2) or b = 2 with a odd (n = a + 2).
          const [a, b] = t.chance(0.6) ? [t.int(2, 17), 1] : [2 * t.int(1, 15) + 1, 2];
          const e = (180 * b) / (a + b);
          const n = 360 / e;
          if (!Number.isInteger(n) || !isClean(e, 2)) return null;
          const k = a / b;
          const asTimes = b === 1 && t.chance(0.6);
          // Some items ask for the sum of the interior angles instead of n.
          const askSum = t.chance(0.35);
          const half = [n / 2, "Divides 180° by the exterior angle instead of 360°; the exterior angles, one at each vertex, add to 360°."];
          const exterior = [round4(e), "Gives the measure of each exterior angle instead of the number of sides."];
          const interior = [round4(180 - e), "Gives the measure of each interior angle instead of the number of sides."];
          const rest = [
            [b === 1 ? 2 * a : Number.isInteger(360 / ((180 * b) / a)) ? 360 / ((180 * b) / a) : null, `Takes the exterior angle to be ${b === 1 ? `180°/${a}` : `${b}/${a} of 180°`}, leaving the exterior angle out of the 180°.`],
            [a + b, `Adds the parts of the ratio, ${a} + ${b}, and stops.`],
            [a + 2, `Adds 2 to ${a}, borrowing the n − 2 from the interior-angle sum.`],
          ];
          const label = t.pick(["P", "Q", "R", "S", "T", "W"]);
          const relation = asTimes
            ? t.pick([
              `Each interior angle of regular polygon ${label} is ${a} times as large as each of its exterior angles.`,
              `The measure of each interior angle of regular polygon ${label} is ${a} times the measure of each exterior angle.`,
              `In regular polygon ${label}, each exterior angle measures 1/${a} of each interior angle.`,
            ])
            : t.pick([
              `In regular polygon ${label}, the ratio of the measure of each interior angle to the measure of each exterior angle is ${a} to ${b}.`,
              `The measures of each interior angle and each exterior angle of regular polygon ${label} are in the ratio ${a} : ${b}.`,
            ]);
          const sum = 180 * (n - 2);
          if (askSum) {
            const wrongSum = wrongFor(t, numeric, sum, [
              [180 * n, `Multiplies 180° by the number of sides, ${n}, instead of by n − 2.`],
              [n > 5 ? 180 * (n / 2 - 2) : null, "Finds the number of sides as 180 ÷ (exterior angle), half the true count, before using 180(n − 2)."],
              [360, "Gives the sum of the exterior angles, which is 360° for every polygon."],
              [180 * (n - 1), "Multiplies 180° by n − 1 instead of n − 2."],
              [round4(180 - e), "Gives the measure of one interior angle instead of the sum."],
            ], { whole: true, positive: true });
            if (!wrongSum) return null;
            const relationText = relation;
            return {
              ...common,
              responseType: numeric ? "numeric" : "multiple-choice",
              figure: null,
              stem: `${relationText} What is the sum, in degrees, of the measures of the interior angles of the polygon?`,
              correct: numeric ? sum : fmt(sum),
              wrong: numeric ? wrongSum : wrongSum.map(([value, reason]) => [typeof value === "number" ? fmt(value) : value, reason]),
              explanation:
                `The exterior angle is ${b}/${a + b} of 180°, which is ${num(round4(e))}°, so the polygon has 360 ÷ ${num(round4(e))} = ${n} sides and its ` +
                `interior angles add to 180(${n} − 2) = ${fmt(sum)}°.`,
              steps: [
                `Interior + exterior = 180°, so the exterior angle is ${num(round4(e))}°.`,
                `n = 360 ÷ ${num(round4(e))} = ${n}.`,
                `Sum of the interior angles: 180(${n} − 2) = ${fmt(sum)}°.`,
              ],
              trap: "The sum of the interior angles needs the number of sides first; 180n counts two triangles too many.",
              verify: () => {
                let sides = 3;
                while (sides < 400 && !close(interiorAngle(sides), k * (360 / sides))) sides += 1;
                return close(sides * interiorAngle(sides), sum);
              },
            };
          }
          const wrong = wrongFor(t, numeric, n, pairOnKey
            ? [half, exterior, ...rest]
            : [exterior, interior, ...rest], { whole: true, positive: true, keep: pairOnKey ? 1 : 2 });
          if (!wrong) return null;
          return {
            ...common,
            responseType: numeric ? "numeric" : "multiple-choice",
            figure: null,
            stem: `${relation} How many sides does the polygon have?`,
            correct: n,
            wrong,
            explanation:
              `Write the exterior angle as ${b}u and the interior angle as ${a}u. They add to 180°, so ${a + b}u = 180 and the exterior angle is ${num(round4(e))}°. ` +
              `The exterior angles add to 360°, so the polygon has 360 ÷ ${num(round4(e))} = ${n} sides.`,
            steps: [
              `Interior + exterior = 180°: ${a}u + ${b}u = 180, so u = ${num(round4(180 / (a + b)))}.`,
              b === 1 ? `Exterior angle: u = ${num(round4(e))}°.` : `Exterior angle: ${b} × ${num(round4(180 / (a + b)))} = ${num(round4(e))}°.`,
              `n = 360 ÷ ${num(round4(e))} = ${n}.`,
            ],
            trap: `${num(round4(e))}° is the exterior angle, a step on the way; and 180 ÷ e counts only half of the turn around the polygon.`,
            verify: () => {
              let sides = 3;
              while (sides < 400 && !close(interiorAngle(sides), k * (360 / sides))) sides += 1;
              return sides === n;
            },
          };
        }
      });
  }

  const POLYGON_RECOGNIZE =
    "Work with exterior angles: in any polygon they add to 360°, each interior angle and its exterior angle add to 180°, " +
    "and a regular polygon with n sides has exterior angles of 360°/n. Turn every condition into a statement about the " +
    "exterior angle, then n = 360 ÷ (exterior angle).";

  const polygonAngles = {
    id: "regular-polygon-angles",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "angle relationships",
    difficulty: "Hard",
    title: "Two unknown regular polygons",
    recognize:
      "A regular polygon's exterior angle is inversely proportional to its number of sides. Express both unknown side " +
      "counts using one variable, convert the interior-angle difference into an exterior-angle difference, then solve the resulting equation.",
    // Both side counts are unknown. The additive count relation and the
    // inverse angle relation produce a quadratic, whose negative root is
    // inadmissible. No branch reduces to converting a known polygon's angle.
    rubric: { steps: 2, concept: 2, interpretation: 1, distractors: 2, abstraction: 1, synthesis: 2, trap: 1 },
    tricks: ["neighbouring-rule", "intermediate-value", "wrong-quantity", "context-constraint"],
    build(t) {
      const numeric = t.chance(0.35);
      const askLarger = t.chance(0.5);
      return retry(() => {
        const n = t.int(5, 30);
        const k = t.int(1, 15);
        const m = n + k;
        const difference = 360 * k / (n * m);
        if (!isClean(difference, 2)) return null;
        const [larger, smaller] = t.pick([["P", "Q"], ["R", "S"], ["X", "Y"], ["J", "K"], ["M", "N"]]);
        const asked = askLarger ? larger : smaller;
        const key = askLarger ? m : n;
        const product = n * m;
        const candidates = [
          [askLarger ? n : m, `Gives the number of sides of polygon ${askLarger ? smaller : larger}, rather than polygon ${asked}.`],
          [k, "Gives the difference in the side counts, not either polygon's count."],
          [product, "Stops at the product of the two side counts instead of finding the requested count."],
          [Number.isInteger(product / k) ? product / k : null, "Treats the angle difference as one polygon's exterior angle and divides 360 by it."],
          [Number.isInteger(product / (2 * k)) ? product / (2 * k) : null, "Treats the angle difference as one exterior angle and divides 180 by it."],
          [askLarger ? n - k >= 3 ? n - k : null : m + k, "Applies the stated side-count difference in the wrong direction after finding the other polygon's count."],
          [askLarger ? m + k : n - k >= 3 ? n - k : null, "Applies the difference a second time after already finding the requested side count."],
        ];
        const linearTerm = k === 1 ? "n" : `${k}n`;
        return packSpread(t, numeric, key, fmt(key), C.balanceTwins(t, key, candidates), {
          stimulus: null,
          figure: null,
          estimatedSeconds: 140,
          stem: t.pick([
            `Regular polygon ${larger} has ${S.plural(k, "more side", "more sides")} than regular polygon ${smaller}. Each interior angle of ${larger} is ${num(difference)}° greater than each interior angle of ${smaller}. How many sides does polygon ${asked} have?`,
            `The number of sides of regular polygon ${larger} is ${k} greater than the number of sides of regular polygon ${smaller}. The measure of each interior angle of ${larger} exceeds that of each interior angle of ${smaller} by ${num(difference)}°. What is the number of sides of polygon ${asked}?`,
          ]),
          explanation:
            `Let n be the number of sides of ${smaller}; ${larger} then has n + ${k} sides. A larger interior angle means a smaller exterior angle, so ` +
            `360/n − 360/(n + ${k}) = ${num(difference)}. Combining the fractions gives n(n + ${k}) = ${product}, or ` +
            `n² + ${linearTerm} − ${product} = 0. Factoring gives (n − ${n})(n + ${m}) = 0. The negative root cannot count sides, ` +
            `so ${smaller} has ${n} sides and ${larger} has ${m}; polygon ${asked} has ${key}.`,
          steps: [
            `Let ${smaller} have n sides and ${larger} have n + ${k}. Their exterior angles are 360/n and 360/(n + ${k}).`,
            `Interior and exterior angles add to 180°, so the interior-angle difference equals the exterior-angle difference in reverse order: 360/n − 360/(n + ${k}) = ${num(difference)}.`,
            `The left side is ${360 * k}/(n(n + ${k})). Multiply through to obtain n(n + ${k}) = ${product}.`,
            `n² + ${linearTerm} − ${product} = (n − ${n})(n + ${m}) = 0. Reject n = −${m}; n = ${n}.`,
            `${smaller} has ${n} sides, so ${larger} has ${n} + ${k} = ${m}. The requested count is ${key}.`,
          ],
          principles: [
            "Each exterior angle of a regular n-sided polygon is 360°/n; its interior angle is 180° − 360°/n.",
            "A side count must be an integer of at least 3, so a negative algebraic root is not admissible.",
          ],
          hint: "Write both side counts using one variable. How does each exterior angle depend on its side count?",
          trap: "The given angle difference is neither polygon's exterior angle. Side counts and exterior angles are related by reciprocals, not by equal differences.",
          verify: () => {
            // Independently search the possible positive integer side counts.
            // Any solution satisfies s(s+k)=product, so s cannot exceed product.
            const matches = [];
            for (let s = 3; s <= product; s += 1) {
              if (close(interiorAngle(s + k) - interiorAngle(s), difference, 1e-10)) matches.push(s);
            }
            return matches.length === 1 && (askLarger ? matches[0] + k : matches[0]) === key;
          },
        }, { positive: true, whole: true });
      });
    },
  };

  const polygonAngleRatio = {
    id: "regular-polygon-angle-ratio",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "angle relationships",
    difficulty: "Medium",
    title: "A regular polygon from the ratio of its angles",
    recognize: POLYGON_RECOGNIZE,
    // Medium: one polygon, one relationship (interior + exterior = 180°)
    // and one division.
    rubric: { steps: 1, concept: 1, interpretation: 1, distractors: 2, abstraction: 1, synthesis: 0, trap: 1 },
    tricks: ["intermediate-value", "wrong-quantity"],
    build(t) {
      return polygonItem(t, "ratio");
    },
  };

  /* ==================================== triangle-congruence-sufficient (Med) */

  const CONG_PAIRS = [
    [["A", "B", "C"], ["D", "E", "F"]],
    [["P", "Q", "R"], ["S", "T", "U"]],
    [["J", "K", "L"], ["M", "N", "W"]],
    [["X", "Y", "Z"], ["U", "V", "W"]],
    [["G", "H", "K"], ["M", "N", "P"]],
  ];

  // Congruence tick marks across segment pq.
  function congTicks(p, q, count = 1, at = 0.5) {
    const u = unit(sub(q, p));
    const n = [-u[1], u[0]];
    const center = lerp(p, q, at);
    const out = [];
    for (let index = 0; index < count; index += 1) {
      const c = add(center, mul(u, (index - (count - 1) / 2) * 5));
      out.push(seg(add(c, mul(n, 6)), add(c, mul(n, -6)), 1.5));
    }
    return out.join("");
  }

  // Draws two side-by-side triangles to scale with side ticks or angle arcs.
  function twoTrianglesFigure(names1, names2, mode, s1, s2, ang1, ang2) {
    const [A, B, C] = names1;
    const [D, E, F] = names2;
    let t1;
    let shiftX;
    if (mode === "angles") {
      const base = 10;
      const ang3 = 180 - ang1 - ang2;
      const ac = base * Math.sin(toRad(ang2)) / Math.sin(toRad(ang3));
      const cPt = [ac * Math.cos(toRad(ang1)), ac * Math.sin(toRad(ang1))];
      t1 = [[0, 0], [base, 0], cPt];
      shiftX = Math.max(base, cPt[0]) + 3.4;
    } else {
      const beta = toRad(64);
      const cPt = [s1 - s2 * Math.cos(beta), s2 * Math.sin(beta)];
      t1 = [[0, 0], [s1, 0], cPt];
      shiftX = Math.max(s1, cPt[0]) + s1 * 0.38;
    }
    const t2 = t1.map(([x, y]) => [x + shiftX, y]);
    const map = fitPoints([...t1, ...t2], 420, 210, 34);
    const [pA, pB, pC] = t1.map(map);
    const [pD, pE, pF] = t2.map(map);
    const c1 = centroid([pA, pB, pC]);
    const c2 = centroid([pD, pE, pF]);
    const parts = [
      seg(pA, pB), seg(pB, pC), seg(pC, pA),
      seg(pD, pE), seg(pE, pF), seg(pF, pD),
      nameAway(pA, c1, A, 16), nameAway(pB, c1, B, 16), nameAway(pC, c1, C, 16),
      nameAway(pD, c2, D, 16), nameAway(pE, c2, E, 16), nameAway(pF, c2, F, 16),
    ];
    let alt;
    if (mode === "angles") {
      parts.push(
        angleArc(pA, pB, pC, 18), angleArc(pB, pC, pA, 22), angleArc(pB, pC, pA, 26),
        angleArc(pD, pE, pF, 18), angleArc(pE, pF, pD, 22), angleArc(pE, pF, pD, 26),
        angleLabel(pA, pB, pC, `${ang1}°`, 36, 13), angleLabel(pB, pC, pA, `${ang2}°`, 42, 13),
        angleLabel(pD, pE, pF, `${ang1}°`, 36, 13), angleLabel(pE, pF, pD, `${ang2}°`, 42, 13),
      );
      alt = `Two triangles ${A}${B}${C} and ${D}${E}${F}. Angle ${A} and angle ${D} are each labeled ${ang1} degrees; angle ${B} and angle ${E} are each labeled ${ang2} degrees.`;
    } else {
      parts.push(
        congTicks(pA, pB, 1), congTicks(pD, pE, 1),
        congTicks(pB, pC, 2), congTicks(pE, pF, 2),
        sideLabel(pA, pB, c1, String(s1), 14), sideLabel(pD, pE, c2, String(s1), 14),
        sideLabel(pB, pC, c1, String(s2), 14), sideLabel(pE, pF, c2, String(s2), 14),
      );
      alt = `Two triangles ${A}${B}${C} and ${D}${E}${F}. Sides ${A}${B} and ${D}${E} are each labeled ${s1}; sides ${B}${C} and ${E}${F} are each labeled ${s2}.`;
    }
    return { svg: S.svg(420, 210, parts, alt), alt, notToScale: false };
  }

  const congruenceSufficient = {
    id: "triangle-congruence-sufficient",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "triangle geometry",
    difficulty: "Medium",
    title: "Additional condition sufficient to prove triangle congruence",
    recognize:
      "Check which congruence criterion applies: two sides need the included angle (SAS) or the third side (SSS), never a non-included angle (SSA); two angles need a pair of corresponding sides (ASA or AAS), never the third angle (AAA).",
    rubric: { steps: 1, concept: 2, interpretation: 1, distractors: 1, abstraction: 1, synthesis: 0, trap: 1 },
    tricks: ["neighbouring-rule", "must-vs-could"],
    build(t) {
      const [n1, n2] = t.pick(CONG_PAIRS);
      const [A, B, C] = n1;
      const [D, E, F] = n2;
      const modeRoll = t.int(0, 9);
      const mode = modeRoll < 4 ? "sas" : modeRoll < 7 ? "sss" : "angles";
      // Guarantee s2 < s1 < 2*s2 so:
      // 1) ∠A = ∠D is strictly opposite the shorter given side (s2 < s1), making SSA genuinely ambiguous
      //    (two distinct non-congruent triangles exist, never falling into the unique SsA case), and
      // 2) both (s1, s2, s2) and (s1, s2, s1) satisfy the triangle inequality for SSS distractors.
      const s2 = t.int(5, 11);
      const s1 = t.int(s2 + 2, 2 * s2 - 2);
      const ang1 = t.int(34, 62);
      const ang2 = retry(() => {
        const v = t.int(38, 76);
        const ang3 = 180 - ang1 - v;
        return v !== ang1 && ang3 > 30 && ang3 !== ang1 && ang3 !== v ? v : null;
      });
      const ang3 = 180 - ang1 - ang2;
      const fig = twoTrianglesFigure(n1, n2, mode === "angles" ? "angles" : "sides", s1, s2, ang1, ang2);
      const tri1 = `△${A}${B}${C}`;
      const tri2 = `△${D}${E}${F}`;

      if (mode === "sas") {
        // Two sides given: AB = DE = s1, BC = EF = s2. Key: ∠B = ∠E (SAS).
        // 2x2 symmetric angle set: {B,E}, {B,D}, {A,E}, {A,D} -> balanced hub.
        const correct = `∠${B} = ∠${E}`;
        const wrong = [
          [`∠${A} = ∠${D}`, `Gives a non-included angle (SSA); two different triangles can share ${A}${B} = ${D}${E}, ${B}${C} = ${E}${F}, and ∠${A} = ∠${D} without being congruent.`],
          [`∠${B} = ∠${D}`, `Equates the included angle of ${tri1} to a non-corresponding angle of ${tri2}, which does not guarantee ${tri1} ≅ ${tri2}.`],
          [`∠${A} = ∠${E}`, `Equates a non-included angle of ${tri1} to the included angle of ${tri2}, which matches non-corresponding parts.`],
        ];
        return {
          responseType: "multiple-choice",
          estimatedSeconds: 80,
          stimulus: null,
          figure: fig,
          stem: `In ${tri1} and ${tri2} shown, ${A}${B} = ${D}${E} = ${s1} and ${B}${C} = ${E}${F} = ${s2}. Which additional piece of information is sufficient to prove that ${tri1} is congruent to ${tri2}?`,
          correct,
          wrong,
          explanation:
            `Angle ${B} is the included angle between sides ${A}${B} and ${B}${C}, and angle ${E} is the included angle between corresponding sides ${D}${E} and ${E}${F}. ` +
            `Therefore ${correct} proves ${tri1} ≅ ${tri2} by SAS. Angle ${A} and angle ${D} are not included between the given sides (SSA is ambiguous).`,
          steps: [
            `Match corresponding vertices from ${tri1} ≅ ${tri2}: ${A} ↔ ${D}, ${B} ↔ ${E}, ${C} ↔ ${F}.`,
            `With ${A}${B} = ${D}${E} and ${B}${C} = ${E}${F}, the included angles are ∠${B} and ∠${E}.`,
            `Knowing ${correct} satisfies SAS congruence; the other angle pairings give SSA or match non-corresponding vertices.`,
          ],
          principles: [
            "SAS congruence requires two pairs of corresponding sides and the angle included between them.",
            "SSA (two sides and a non-included angle) does not guarantee triangle congruence.",
          ],
          trap: `Choosing ∠${A} = ∠${D} confuses SSA with SAS; angle ${A} is opposite side ${B}${C}, not between ${A}${B} and ${B}${C}.`,
          hint: "Which angle sits directly between the two sides whose lengths are given in each triangle?",
          verify: () => {
            // Confirm s2 < s1 < 2*s2, SAS determines the third side uniquely, and SSA at ∠A (opposite the shorter side s2)
            // admits two distinct positive third-side lengths for sin(phi) = 0.5 * s2 / s1.
            const sinPhi = 0.5 * s2 / s1;
            const cosPhi = Math.sqrt(1 - sinPhi * sinPhi);
            const disc = s2 * s2 - (s1 * sinPhi) ** 2;
            const third1 = s1 * cosPhi + Math.sqrt(disc);
            const third2 = s1 * cosPhi - Math.sqrt(disc);
            const cSas = Math.hypot(s1 - s2 * Math.cos(toRad(60)), s2 * Math.sin(toRad(60)));
            return s2 < s1 && s1 < 2 * s2 && disc > 0 && third1 > third2 && third2 > 0 && cSas > 0 &&
              new Set([correct, ...wrong.map(([x]) => x)]).size === 4;
          },
        };
      }

      if (mode === "sss") {
        // Two sides given: AB = DE = s1, BC = EF = s2 with s2 < s1 < 2*s2. Key: AC = DF (SSS).
        // ∠A = ∠D is opposite the strictly shorter given side (s2 < s1), so SSA is genuinely ambiguous.
        // Neither AC = EF (leaves DF unconstrained) nor AB = DF (leaves AC unconstrained) forces congruence.
        const correct = `${A}${C} = ${D}${F}`;
        const wrong = [
          [`${A}${C} = ${E}${F}`, `Sets the third side of ${tri1} equal to an already given side of ${tri2} (${E}${F} = ${s2}) without fixing ${D}${F}.`],
          [`${A}${B} = ${D}${F}`, `Sets the third side of ${tri2} equal to an already given side of ${tri1} (${A}${B} = ${s1}) without fixing ${A}${C}.`],
          [`∠${A} = ∠${D}`, `Gives a non-included angle opposite the shorter given side (${s2} < ${s1}); this SSA condition allows two non-congruent triangles.`],
        ];
        return {
          responseType: "multiple-choice",
          estimatedSeconds: 80,
          stimulus: null,
          figure: fig,
          stem: `In ${tri1} and ${tri2} shown, ${A}${B} = ${D}${E} = ${s1} and ${B}${C} = ${E}${F} = ${s2}. Which additional condition guarantees that ${tri1} is congruent to ${tri2}?`,
          correct,
          wrong,
          explanation:
            `Two pairs of corresponding sides are already equal (${A}${B} = ${D}${E} = ${s1} and ${B}${C} = ${E}${F} = ${s2}). Adding the third corresponding pair, ${correct}, proves ${tri1} ≅ ${tri2} by SSS. ` +
            `Angle ${A} and angle ${D} are opposite the shorter given side (${s2} < ${s1}), so ∠${A} = ∠${D} is an ambiguous SSA condition, while ${A}${C} = ${E}${F} and ${A}${B} = ${D}${F} each leave one triangle's third side unconstrained.`,
          steps: [
            `The correspondence ${tri1} ≅ ${tri2} pairs ${A}${B} with ${D}${E}, ${B}${C} with ${E}${F}, and ${A}${C} with ${D}${F}.`,
            `Adding ${correct} makes all three pairs of corresponding sides equal (SSS).`,
            `∠${A} = ∠${D} is ambiguous SSA (opposite the shorter side ${s2} < ${s1}), and equating a third side to an already given side leaves the other triangle's third side unconstrained.`,
          ],
          principles: [
            "SSS congruence guarantees two triangles are congruent when all three pairs of corresponding sides are equal.",
            "Two sides and a non-included angle opposite the shorter side (SSA) do not determine a unique triangle.",
          ],
          trap: `Picking ∠${A} = ∠${D} treats a non-included angle (SSA) as if it were SAS, while equating a third side to an already given side fixes only one of the two triangles.`,
          hint: "Besides the included angle, what other single measurement fixes the remaining corresponding pair in both triangles?",
          verify: () => {
            const sinPhi = 0.5 * s2 / s1;
            const cosPhi = Math.sqrt(1 - sinPhi * sinPhi);
            const disc = s2 * s2 - (s1 * sinPhi) ** 2;
            const third1 = s1 * cosPhi + Math.sqrt(disc);
            const third2 = s1 * cosPhi - Math.sqrt(disc);
            return s2 < s1 && s1 < 2 * s2 && disc > 0 && third1 > third2 && third2 > 0 &&
              new Set([correct, ...wrong.map(([x]) => x)]).size === 4;
          },
        };
      }

      // Two angles given: ∠A = ∠D = ang1, ∠B = ∠E = ang2. Key: one corresponding side pair (ASA or AAS).
      const sideVariant = t.pick(["asa", "aas1", "aas2"]);
      let correct;
      let wrong;
      let rule;
      if (sideVariant === "asa") {
        rule = "ASA";
        correct = `${A}${B} = ${D}${E}`;
        wrong = [
          [`∠${C} = ∠${F}`, `Already follows from ∠${A} = ∠${D} and ∠${B} = ∠${E} (all angles sum to 180°); AAA proves similarity, not congruence.`],
          [`${A}${B} = ${D}${F}`, `Equates non-corresponding sides (${A}${B} is opposite ${ang3}°, while ${D}${F} is opposite ${ang2}°), so the triangles can have different sizes.`],
          [`${B}${C} = ${D}${F}`, `Equates non-corresponding sides (${B}${C} is opposite ${ang1}°, while ${D}${F} is opposite ${ang2}°), which does not force congruence.`],
        ];
      } else if (sideVariant === "aas1") {
        rule = "AAS";
        correct = `${B}${C} = ${E}${F}`;
        wrong = [
          [`∠${C} = ∠${F}`, `Already follows from the two given angles (∠${C} = ∠${F} = ${ang3}°); AAA proves similarity, not congruence.`],
          [`${B}${C} = ${D}${F}`, `Matches side ${B}${C} (opposite ${ang1}°) to side ${D}${F} (opposite ${ang2}°), which are not corresponding sides.`],
          [`${A}${B} = ${D}${F}`, `Matches side ${A}${B} (opposite ${ang3}°) to side ${D}${F} (opposite ${ang2}°), which can produce two similar triangles of different sizes.`],
        ];
      } else {
        rule = "AAS";
        correct = `${A}${C} = ${D}${F}`;
        wrong = [
          [`∠${C} = ∠${F}`, `Gives only the third pair of equal angles (${ang3}°); AAA establishes similarity, not congruence.`],
          [`${A}${C} = ${D}${E}`, `Matches side ${A}${C} (opposite ${ang2}°) to side ${D}${E} (opposite ${ang3}°), which are non-corresponding sides.`],
          [`${B}${C} = ${D}${E}`, `Matches side ${B}${C} (opposite ${ang1}°) to side ${D}${E} (opposite ${ang3}°), leaving the triangles at different scales.`],
        ];
      }
      return {
        responseType: "multiple-choice",
        estimatedSeconds: 80,
        stimulus: null,
        figure: fig,
        stem: `In ${tri1} and ${tri2} shown, ∠${A} = ∠${D} = ${ang1}° and ∠${B} = ∠${E} = ${ang2}°. Which additional piece of information is sufficient to prove that ${tri1} is congruent to ${tri2}?`,
        correct,
        wrong,
        explanation:
          `Because ∠${A} = ∠${D} and ∠${B} = ∠${E}, the triangles are already similar (and ∠${C} = ∠${F} = ${ang3}° automatically). ` +
          `To prove congruence, one pair of corresponding sides must be equal. ${correct} matches corresponding sides and proves ${tri1} ≅ ${tri2} by ${rule}.`,
        steps: [
          `From the triangle angle sum, ∠${C} = ∠${F} = 180° ${MINUS} ${ang1}° ${MINUS} ${ang2}° = ${ang3}°, so the triangles are already similar.`,
          `Similarity alone (AAA) does not fix size; we need one pair of corresponding sides to be equal.`,
          `Under ${tri1} ≅ ${tri2}, ${correct} equates corresponding sides, proving congruence by ${rule}.`,
        ],
        principles: [
          "Two pairs of equal angles already guarantee the third pair is equal (AAA), which proves similarity but not congruence.",
          "With two pairs of equal angles, any one pair of corresponding sides proves congruence (ASA or AAS).",
        ],
        trap: `Choosing ∠${C} = ∠${F} confuses AAA similarity with congruence; matching two non-corresponding sides fixes the wrong scale factor.`,
        hint: "What do two pairs of equal angles already tell you, and what still can differ between the two triangles?",
        verify: () => {
          // Law of sines check: distinct angles mean non-corresponding side equality yields scale factor != 1.
          const sA = Math.sin(toRad(ang1));
          const sB = Math.sin(toRad(ang2));
          const sC = Math.sin(toRad(ang3));
          return Math.abs(sA - sB) > 1e-4 && Math.abs(sB - sC) > 1e-4 && Math.abs(sA - sC) > 1e-4 &&
            new Set([correct, ...wrong.map(([x]) => x)]).size === 4;
        },
      };
    },
  };

  /* ============================== triangle-congruence-not-to-scale (Hard) */

  const CONG_BOWTIE_NAMES = [
    ["A", "B", "C", "D", "E"],
    ["P", "Q", "R", "S", "T"],
    ["J", "K", "M", "N", "L"],
    ["F", "G", "H", "K", "J"],
  ];

  const congruenceNotToScale = {
    id: "triangle-congruence-not-to-scale",
    domain: GEO,
    skill: "Lines, angles, and triangles",
    subskill: "triangle geometry",
    difficulty: "Hard",
    title: "Congruent intersecting triangles drawn not to scale",
    recognize:
      "Parallel segments create alternate interior angles, and the crossing creates vertical angles; paired with one equal side, ASA/AAS proves the triangles congruent with reversed vertex order, overriding how the distorted drawing looks.",
    rubric: { steps: 2, concept: 2, interpretation: 1, distractors: 2, abstraction: 1, synthesis: 0, trap: 2 },
    tricks: ["not-to-scale-figure", "wrong-quantity", "intermediate-value"],
    build(t) {
      const [A, B, C, D, E] = t.pick(CONG_BOWTIE_NAMES);
      const askKind = t.pick(["otherSide", "totalSegment", "perimeter"]);
      const numeric = t.chance(0.35);
      return retry(() => {
        const x = t.int(3, 12);
        const p = t.int(2, 5);
        const r = t.int(p + 1, p + 4);
        const q = t.int(4, 24);
        // AB = p*x + q, DE = r*x - s -> equal at x: s = (r - p)*x - q.
        const s = (r - p) * x - q;
        if (s < 2 || s > 35) return null;
        const ab = p * x + q; // = de
        // Second pair: AC = EC = m*x + n; third pair: BC = DC = kVal.
        const m = t.int(2, 4);
        const n = t.int(2, 12);
        const ac = m * x + n; // = ec
        const bc = t.int(Math.max(4, Math.abs(ab - ac) + 2), ab + ac - 3);
        if (bc === ab || bc === ac || bc > 45 || ab > 45 || ac > 45) return null;
        // Not-to-scale visual lure: the drawing stretches △CDE to ~1.5x the size of △CBA,
        // and tilts it so AB visually resembles CD. Offer the scale-by-eye / mispaired value!
        // Compute mispaired xWrong if student sets AB = bc or equates wrong sides:
        // Specifically, in the drawing, △CDE looks larger, suggesting DE = 1.5 * AB or swapping corresponding sides (equating px + q = mx + n).
        if (p === m) return null;
        const xSwap = (n - q) / (p - m);
        // Also lure: reading the drawing as △CDE being twice or 1.5× △CBA, or taking AB instead of AC/AE.
        const drawLarger = t.chance(0.5);
        const key = askKind === "otherSide" ? ac : askKind === "totalSegment" ? 2 * ac : ab + bc + ac;
        const visualLure = drawLarger
          ? (askKind === "otherSide" ? Math.round(ac * 1.5) : askKind === "totalSegment" ? Math.round(ac * 2.5) : Math.round((ab + bc + ac) * 1.5))
          : (askKind === "otherSide" ? Math.max(2, Math.round(ac * 0.65)) : askKind === "totalSegment" ? Math.round(ac * 1.6) : Math.round((ab + bc + ac) * 0.7));
        if (visualLure === key) return null;
        const xSign = (q - s) / (r - p); // forgetting sign of -s
        const candidates = [
          [visualLure, `Reads the scale from the figure, where △${C}${D}${E} is drawn noticeably ${drawLarger ? "larger" : "smaller"} than △${C}${B}${A}; the figure is not drawn to scale, and ASA proves the two triangles congruent.`],
          [x, `Stops after solving for x = ${x} instead of computing the requested length.`],
          [ab, `Reports ${A}${B} = ${D}${E} = ${ab} instead of the requested quantity.`],
          [askKind === "totalSegment" ? ac : 2 * ac, askKind === "totalSegment"
            ? `Finds ${A}${C} = ${ac} but forgets to double it for the full segment ${A}${E} = ${A}${C} + ${C}${E}.`
            : `Doubles ${A}${C} = ${ac} to give ${A}${E} instead of ${askKind === "otherSide" ? `${C}${E}` : `the perimeter of △${C}${D}${E}`}.`],
          [askKind === "otherSide" ? bc : ab + ac, askKind === "otherSide"
            ? `Uses ${C}${D} = ${bc} instead of the corresponding side ${C}${E} = ${A}${C} = ${ac}.`
            : `Adds only two sides of △${C}${D}${E}, omitting ${C}${D} = ${bc}.`],
          [key + bc, `Adds ${C}${D} = ${bc} on top of the requested length.`],
          [key + ab, `Adds ${D}${E} = ${ab} on top of the requested length.`],
          [xSign > 0 && Number.isInteger(xSign) ? (askKind === "otherSide" ? m * xSign + n : askKind === "totalSegment" ? 2 * (m * xSign + n) : (p * xSign + q) + bc + (m * xSign + n)) : null,
            `Subtracts ${s} instead of adding ${s} when solving ${p}x + ${q} = ${r}x ${MINUS} ${s}.`],
          [xSwap > 0 && Number.isInteger(xSwap) ? (askKind === "otherSide" ? m * xSwap + n : 2 * (m * xSwap + n)) : null,
            `Sets ${A}${B} equal to ${A}${C} instead of matching corresponding sides ${A}${B} = ${D}${E}.`],
        ];
        const balanced = balanceTwins(t, key, candidates, 1, 0.45);
        const wrong = wrongFor(t, numeric, key, balanced, { keep: 1, whole: true, positive: true });
        if (!wrong) return null;

        // Deliberately distorted bowtie figure: △CDE drawn noticeably larger or smaller than △CBA!
        const pC = [0, 0];
        const leftScale = drawLarger ? 1 : 1.5;
        const rightScale = drawLarger ? 1.55 : 1;
        const pA = [-2.6 * leftScale, 2.0 * leftScale];
        const pB = [-2.6 * leftScale, -1.3 * leftScale];
        const pE = [2.6 * rightScale, -2.0 * rightScale];
        const pD = [2.6 * rightScale, 1.3 * rightScale];
        const map = fitPoints([pA, pB, pC, pD, pE], 420, 250, 38);
        const [mA, mB, mC, mD, mE] = [pA, pB, pC, pD, pE].map(map);
        const c1 = centroid([mA, mB, mC]);
        const c2 = centroid([mC, mD, mE]);
        const parts = [
          seg(mA, mB), seg(mD, mE), seg(mA, mE), seg(mB, mD),
          arrow(mB, mA, 0.5), arrow(mE, mD, 0.5),
          congTicks(mB, mC, 1, 0.52), congTicks(mC, mD, 1, 0.52),
          nameAway(mA, c1, A, 16), nameAway(mB, c1, B, 16),
          measure(add(mC, [0, -17]), C, "middle", 15),
          nameAway(mD, c2, D, 16), nameAway(mE, c2, E, 16),
          sideLabel(mA, mB, c1, `${p}x + ${q}`, 16),
          sideLabel(mD, mE, c2, `${r}x ${MINUS} ${s}`, 16),
          sideLabel(mA, mC, c1, `${m}x + ${n}`, 15),
          sideLabel(mB, mC, c1, String(bc), 14),
        ];
        if (labelsClash(parts, 420, 250)) return null;
        const alt =
          `Segments ${A}${E} and ${B}${D} intersect at ${C}, with parallel segments ${A}${B} and ${D}${E} forming two triangles ${A}${B}${C} and ${E}${D}${C} (not drawn to scale; ${C}${D}${E} is drawn ${drawLarger ? "larger" : "smaller"} than ${C}${B}${A}). ` +
          `Tick marks show ${B}${C} = ${C}${D} = ${bc}. Side ${A}${B} is labeled ${p}x + ${q}, side ${D}${E} is labeled ${r}x ${MINUS} ${s}, and side ${A}${C} is labeled ${m}x + ${n}.`;
        const askText = askKind === "otherSide"
          ? `What is the length of segment ${C}${E}?`
          : askKind === "totalSegment"
            ? `What is the length of segment ${A}${E}?`
            : `What is the perimeter of △${C}${D}${E}?`;
        const finalStep = askKind === "otherSide"
          ? `By congruence, ${C}${E} = ${A}${C} = ${m}(${x}) + ${n} = ${ac}.`
          : askKind === "totalSegment"
            ? `By congruence, ${C}${E} = ${A}${C} = ${m}(${x}) + ${n} = ${ac}, so ${A}${E} = ${ac} + ${ac} = ${key}.`
            : `The sides of △${C}${D}${E} match △${C}${B}${A}: ${D}${E} = ${ab}, ${C}${D} = ${bc}, and ${C}${E} = ${ac}, giving perimeter ${ab} + ${bc} + ${ac} = ${key}.`;
        return {
          responseType: numeric ? "numeric" : "multiple-choice",
          estimatedSeconds: 120,
          stimulus: null,
          figure: { svg: S.svg(420, 250, parts, alt), alt, notToScale: true },
          stem:
            `In the figure, segments ${A}${E} and ${B}${D} intersect at point ${C}, ${A}${B} is parallel to ${D}${E}, and ${B}${C} = ${C}${D} = ${bc}. ` +
            `If ${A}${B} = ${p}x + ${q}, ${D}${E} = ${r}x ${MINUS} ${s}, and ${A}${C} = ${m}x + ${n}, ${askText.charAt(0).toLowerCase()}${askText.slice(1)}`,
          correct: numeric ? key : fmt(key),
          wrong: numeric ? [] : wrong,
          explanation:
            `Because ${A}${B} ∥ ${D}${E}, alternate interior angles give ∠${A} = ∠${E} and ∠${B} = ∠${D}; vertical angles give ∠${A}${C}${B} = ∠${E}${C}${D}. ` +
            `With ${B}${C} = ${C}${D}, △${A}${B}${C} ≅ △${E}${D}${C} by ASA (even though the figure is not drawn to scale). ` +
            `Matching corresponding sides gives ${p}x + ${q} = ${r}x ${MINUS} ${s}, so ${r - p === 1 ? `x = ${x}` : `${r - p}x = ${q + s} and x = ${x}`}. ${finalStep}`,
          steps: [
            `Use ${A}${B} ∥ ${D}${E} for alternate interior angles (∠${B} = ∠${D}) and vertical angles (∠${A}${C}${B} = ∠${E}${C}${D}).`,
            `With ${B}${C} = ${C}${D}, prove △${A}${B}${C} ≅ △${E}${D}${C} by ASA, matching ${A}${B} with ${D}${E} and ${A}${C} with ${C}${E}.`,
            r - p === 1
              ? `Solve ${p}x + ${q} = ${r}x ${MINUS} ${s} to get x = ${x}.`
              : `Solve ${p}x + ${q} = ${r}x ${MINUS} ${s}: ${q + s} = ${r - p}x, so x = ${x}.`,
            finalStep,
          ],
          principles: [
            "Parallel lines cut by transversals form equal alternate interior angles; vertical angles are equal.",
            "ASA congruence guarantees corresponding sides are equal even when a figure is deliberately drawn not to scale.",
          ],
          trap: `The figure draws △${C}${D}${E} noticeably ${drawLarger ? "larger" : "smaller"} than △${C}${B}${A}, tempting you to scale by eye; ignore the drawing's proportions and use ASA congruence.`,
          hint: `First prove that △${A}${B}${C} and △${E}${D}${C} are congruent, and check which vertex of one corresponds to which vertex of the other.`,
          verify: () => {
            // Re-solve px + q = rx - s and verify triangle inequality on the resulting sides.
            const xSolved = (q + s) / (r - p);
            const side1 = p * xSolved + q;
            const side2 = r * xSolved - s;
            const side3 = m * xSolved + n;
            const validTri = side1 + side3 > bc && side1 + bc > side3 && side3 + bc > side1;
            const target = askKind === "otherSide" ? side3 : askKind === "totalSegment" ? 2 * side3 : side1 + bc + side3;
            return Number.isInteger(xSolved) && close(side1, side2) && validTri && close(target, key);
          },
        };
      });
    },
  };

  // Existing templates keep their order (a run code rebuilds its questions
  // in this order); new templates are appended.
  return [
    anglePair, sideBounds, crossingSimilar, sharedHeight, similarTriangles, angleChase, altitudeHypotenuse, antiparallel, polygonAngles,
    polygonAngleRatio, congruenceSufficient, congruenceNotToScale,
  ];
});
