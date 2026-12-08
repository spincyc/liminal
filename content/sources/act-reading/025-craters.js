"use strict";

// Original illustrative crater-density curve for this practice passage (invented values).
const ages = [1.0, 2.0, 3.0, 3.5, 3.9, 4.1];
const densities = [8, 16, 25, 42, 130, 240];
const px = (age) => 72 + ((age - 1.0) / 3.2) * 430;
const py = (d) => 246 - (d / 250) * 196;
const figure = {
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 315">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M72 46 V246 H510"/>
${[0, 50, 100, 150, 200, 250].map((v) => `<path d="M66 ${py(v).toFixed(1)} H510" stroke-opacity="0.16"/>`).join("\n")}
<polyline points="${ages.map((a, i) => `${px(a).toFixed(1)},${py(densities[i]).toFixed(1)}`).join(" ")}" stroke-width="2.5"/>
</g>
<g fill="currentColor">${ages.map((a, i) => `<circle cx="${px(a).toFixed(1)}" cy="${py(densities[i]).toFixed(1)}" r="4"/>`).join("")}</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="285" y="22" text-anchor="middle">Figure 1. Illustrative lunar crater density vs. surface age</text>
${[0, 50, 100, 150, 200, 250].map((v) => `<text x="58" y="${(py(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join("\n")}
${[1, 2, 3, 4].map((a) => `<text x="${px(a).toFixed(1)}" y="268" text-anchor="middle">${a}.0</text>`).join("\n")}
<text x="290" y="295" text-anchor="middle">Surface age (billions of years ago)</text>
<text x="18" y="148" transform="rotate(-90 18 148)" text-anchor="middle">Craters ≥ 1 km per 10,000 km²</text>
</g></svg>`,
  alt: "Figure 1 is a line graph of illustrative lunar crater density (craters at least 1 km wide per 10,000 square kilometers) against surface age in billions of years ago. Plotted points: age 1.0 Gya = 8; 2.0 Gya = 16; 3.0 Gya = 25; 3.5 Gya = 42; 3.9 Gya = 130; 4.1 Gya = 240.",
  notToScale: false,
};

module.exports = {
  id: "act-reading-p025",
  type: "natural-science",
  title: "Counting Craters",
  intro: "This original passage discusses how the ages of planetary surfaces are determined. Figure 1 contains invented values illustrating the cratering curve described in the text.",
  figure,
  content: `A precise laboratory date for a lunar rock requires a sample. Returned samples let
researchers measure radioactive isotopes directly, rather than infer an age from
the appearance of a landscape. Six Apollo
landings and three Soviet robotic missions brought back material from nine places, all of
them on the near side, most of them on flat ground chosen because a spacecraft could land
there. Those missions supplied the foundation for calibrating a method used to estimate
ages across the solar system without sampling every surface. Later sample-return
missions have extended the evidence, but the original calibration illustrates the
chain of inference on which remote estimates depend.

The method is counting craters. Impacts arrive at random over a surface, so an old surface
accumulates more of them than a young one. Count the craters above some diameter in a
measured area, and the number is a clock — provided you know the rate at which impacts
arrive, and that is what the Apollo samples supplied. A lava plain whose rocks date to 3.6
billion years ago carries a certain density of craters. Another plain with half that
density has been exposed for a shorter time, and the calibration converts density into
years.

The technique is powerful out of all proportion to its simplicity. It works from orbit, on
any airless body, at any distance a camera can resolve. It gave the first reliable ages for
the martian volcanic provinces, established that the lunar maria were not all the same age,
and produced the discovery that reorganized the field: crater densities on the oldest lunar
surfaces are far higher than a steady impact rate would predict, which implies that the
inner solar system was bombarded far more heavily before about 3.8 billion years ago than
afterwards. Whether that was a smooth decline or a distinct spike remains argued over, and
the argument matters, because the early Earth was in the same neighborhood.

Figure 1 illustrates this nonlinear curve with invented lunar counts (craters at least 1 km wide per 10,000 square kilometers): density rises gradually from 8 at 1.0 billion years ago to 16 at 2.0, 25 at 3.0, and 42 at 3.5, then surges to 130 at 3.9 and 240 at 4.1 billion years ago.

Every one of those results depends on assumptions that are worth stating plainly. The first
is that the impact rate measured at nine near-side sites applies everywhere. For the Moon
this is defensible. For Mars it requires a correction for the planet's position closer to
the asteroid belt, and the correction is a model, not a measurement. The second assumption
is that a crater, once made, stays. On the Moon this is nearly true. On Mars, wind moves
dust; on Europa, ice flows; on any body with an atmosphere, small impactors burn up before
arriving, so the small end of the crater distribution is missing for reasons that have
nothing to do with age.

The third problem is the one that has caused the most trouble, because it is invisible in
the data. A large impact throws out debris that falls back and makes craters of its own.
These secondaries are real craters, and at small diameters they can outnumber the ones made
by objects arriving from space. Counting them as primaries makes a surface look older than
it is. Two groups examining the same martian terrain in the 2000s produced ages differing
by a factor of several, and the disagreement was traced not to arithmetic but to where each
had drawn the line between the two populations.

None of this is a reason to distrust the method, and planetary scientists who use it daily
are its most careful critics. It is a reason to read a crater age as what it is: a relative
ordering that is very reliable, converted into absolute years by a chain that runs back to
samples collected by Apollo and Luna between 1969 and 1976, with newer samples
adding further calibration points. Almost every date in a textbook diagram of solar
system history hangs on that chain. Extending it is the strongest scientific argument for
returning samples from a surface nobody has sampled yet, and the surfaces most worth
sampling are the ones the current calibration fits worst.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "how a widely used dating method works and where it strains.",
      wrong: [
        ["why the Apollo program returned samples from the near side.", "Landing-site selection is background given in a single clause."],
        ["whether the inner solar system suffered a sudden bombardment.", "That dispute is one result of the method, mentioned and left open."],
        ["how radiometric dating establishes the age of lunar rocks.", "Radiometric work is what the passage says cannot be done remotely."],
      ],
      why: "The passage explains crater counting, calls it \"powerful out of all proportion to its simplicity,\" and then devotes three paragraphs to assumptions, preservation, and secondary craters.",
      steps: [
        "Note how much of the passage follows the phrase about assumptions worth stating.",
        "Check that the option covers both the method's power and its limits.",
      ],
      hint: "Count the paragraphs describing problems.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, samples foundational to the original crater-count calibration were collected from:",
      key: "nine sites, all on the Moon's near side.",
      wrong: [
        ["six sites visited by the Apollo landings.", "Three Soviet robotic missions contributed as well, making nine in total."],
        ["several places on Mars and on the Moon.", "No martian samples are described as having been returned."],
        ["sites chosen for their rugged terrain.", "The passage says most were chosen because a spacecraft could land there."],
      ],
      why: "The first paragraph says six Apollo landings and three Soviet robotic missions \"brought back material from nine places, all of them on the near side.\"",
      steps: [
        "Add the two kinds of mission the paragraph names.",
        "Take the location the sentence gives for all of them.",
      ],
      hint: "Two numbers in the sentence add to a third.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-an-error",
      difficulty: "Medium",
      stem: "The passage explains that counting secondary craters as primaries makes a surface appear:",
      key: "older than it actually is.",
      wrong: [
        ["younger than it actually is.", "More craters imply more elapsed time under the method, not less."],
        ["smoother than it actually is.", "The error concerns the age assigned, not the terrain's appearance."],
        ["near the asteroid belt.", "Distance from the belt is a separate correction applied to Mars."],
      ],
      why: "The passage says secondaries \"can outnumber the ones made by objects arriving from space\" and that \"counting them as primaries makes a surface look older than it is.\"",
      steps: [
        "Recall that the method reads more craters as more time.",
        "Apply that to a count inflated by debris from a single impact.",
      ],
      hint: "The clock runs on the number of craters.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "As it is used in the second paragraph, the word *clock* refers to:",
      key: "a crater count that stands in for elapsed time.",
      wrong: [
        ["an instrument carried aboard a landing spacecraft.", "No onboard instrument is described in the passage."],
        ["the decay of isotopes measured in a laboratory.", "That is radiometric dating, which the passage distinguishes from counting."],
        ["the interval between two successive large impacts.", "The method uses accumulated numbers, not the spacing of events."],
      ],
      why: "The paragraph says to \"count the craters above some diameter in a measured area, and the number is a clock,\" with the calibration converting density into years.",
      steps: [
        "Find what the sentence says *the number* is.",
        "Identify what quantity the number is standing in for.",
      ],
      hint: "The metaphor names the count itself.",
    },
    {
      subskill: "comparison",
      family: "contrast-of-conditions",
      difficulty: "Medium",
      stem: "The passage indicates that crater counting is more reliable on the Moon than on Mars chiefly because the Moon:",
      key: "preserves craters and was directly sampled.",
      wrong: [
        ["receives impacts at a much steadier rate.", "The passage reports a change in the lunar impact rate over time."],
        ["has been photographed at higher resolution.", "Image quality is not compared between the two bodies."],
        ["has fewer secondary craters on its surface.", "Secondaries are described as a problem for the method generally."],
      ],
      why: "The fourth paragraph says the calibration is defensible for the Moon but requires a modeled correction for Mars, and that craters stay on the Moon while \"on Mars, wind moves dust.\"",
      steps: [
        "List what the passage says is true of the Moon in that paragraph.",
        "List what it says has to be adjusted for Mars.",
        "Choose the option that names both differences.",
      ],
      hint: "The paragraph raises two assumptions and treats the Moon well on both.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage implies that on a body with an atmosphere, a crater count would:",
      key: "miss the smallest craters for reasons unrelated to age.",
      wrong: [
        ["overstate the age of the surface being examined.", "Missing small craters would tend to make a surface look younger, not older."],
        ["be impossible to carry out from orbit at all.", "The method is described as working from orbit at any resolvable distance."],
        ["require a laboratory sample before it could begin.", "The whole point of the method is that it needs no samples."],
      ],
      why: "The fourth paragraph says \"on any body with an atmosphere, small impactors burn up before arriving, so the small end of the crater distribution is missing for reasons that have nothing to do with age.\"",
      steps: [
        "Find the clause about atmospheres in the paragraph on preservation.",
        "Note which part of the size distribution it affects.",
      ],
      hint: "The effect is at one end of the range of sizes.",
    },
    {
      subskill: "function",
      family: "function-of-an-example",
      difficulty: "Medium",
      stem: "The two groups whose martian ages differed by a factor of several are cited in order to:",
      key: "show that a judgment, not arithmetic, drove the gap.",
      wrong: [
        ["prove that martian surfaces cannot be dated at all.", "The passage calls the method reliable for relative ordering throughout."],
        ["illustrate the correction needed for the asteroid belt.", "That correction belongs to a different assumption in the previous paragraph."],
        ["demonstrate how quickly wind erases craters on Mars.", "Erosion is discussed separately and is not what the disagreement turned on."],
      ],
      why: "The passage says \"the disagreement was traced not to arithmetic but to where each had drawn the line between the two populations\" of primary and secondary craters.",
      steps: [
        "Read the sentence explaining what the disagreement was traced to.",
        "Connect it to the problem the paragraph opens by naming.",
      ],
      hint: "The paragraph is about telling two kinds of crater apart.",
    },
    {
      subskill: "integrate graph data",
      family: "reading-a-figure",
      difficulty: "Hard",
      stem: "Which feature of Figure 1 most directly reflects the third paragraph's claim about heavy bombardment before 3.8 billion years ago?",
      key: "Crater density jumps by 110 in just 0.2 billion years between 3.9 and 4.1 Gya, versus 17 over 2.0 billion years from 1.0 to 3.0 Gya.",
      wrong: [
        ["Crater density climbs at an almost identical slope from 1.0 billion years ago to 4.1 billion years ago.", "The plotted curve is nearly flat from 1.0 to 3.0 Gya before turning sharply steeper after 3.5 Gya."],
        ["Crater density decreases between 3.5 and 4.1 billion years ago because older craters were erased by wind.", "Figure 1 shows density rising sharply to 240 at 4.1 Gya rather than decreasing with age."],
        ["Crater density doubles exactly once every billion years across the entire 4.1-billion-year span.", "Between 3.5 and 4.1 Gya (only 0.6 billion years), density rises nearly sixfold from 42 to 240."],
      ],
      why: "The third paragraph states that crater densities on the oldest lunar surfaces are far higher than a steady rate predicts. Figure 1 illustrates that steep upturn: density rises only 17 units across two billion years (8 to 25 from 1.0 to 3.0 Gya) but jumps 110 units (130 to 240) across the 0.2 billion years from 3.9 to 4.1 Gya.",
      steps: [
        "Compare the rise across 1.0–3.0 Gya (25 − 8 = 17 over 2.0 Gya) with 3.9–4.1 Gya (240 − 130 = 110 over 0.2 Gya).",
        "Connect that dramatic steepening on old surfaces to the third paragraph's heavy early bombardment.",
        "Eliminate choices claiming a constant slope or declining density.",
      ],
      hint: "Compare how fast crater density rises per billion years before 3.0 Gya versus after 3.8 Gya.",
      trap: "Assuming a steady doubling rate across the full curve.",
    },
    {
      subskill: "integrate graph data",
      family: "integrating-figure-and-text",
      difficulty: "Hard",
      stem: "Suppose a martian terrain has a measured density of 42 craters per 10,000 square kilometers, half of which are actually secondary craters. According to Figure 1 and the fifth paragraph, removing those secondaries would move the terrain's estimated lunar-curve age from roughly:",
      key: "3.5 billion years ago down to roughly 2.5 billion years ago.",
      wrong: [
        ["3.5 billion years ago up to roughly 3.9 billion years ago.", "Removing misclassified secondaries lowers the crater count and therefore yields a younger age, not an older one."],
        ["2.5 billion years ago up to roughly 3.5 billion years ago.", "That reverses the direction of correction; removing half of 42 leaves 21 craters, which is younger."],
        ["4.1 billion years ago down to roughly 3.9 billion years ago.", "A density of 42 corresponds to 3.5 Gya on Figure 1, nowhere near the 240 count at 4.1 Gya."],
      ],
      why: "In Figure 1, a density of 42 aligns with 3.5 billion years ago. If half are secondary craters, removing them leaves 21 primary craters, which falls roughly midway between 16 (2.0 Gya) and 25 (3.0 Gya) — about 2.5 billion years ago, matching the fifth paragraph's point that counting secondaries makes a surface look older than it is.",
      steps: [
        "Locate 42 on Figure 1: it corresponds to an estimated age of 3.5 billion years ago.",
        "Cut the count in half to remove the secondary craters: 42 ÷ 2 = 21 primary craters.",
        "Locate 21 on Figure 1: it lies between 16 (2.0 Gya) and 25 (3.0 Gya), around 2.5 billion years ago.",
      ],
      hint: "First find the age at density 42 in Figure 1, then find the age at half that density (21).",
      trap: "Moving to an older age when crater counts are reduced.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Easy",
      stem: "The author opens the final paragraph by noting that users of the method are its most careful critics in order to:",
      key: "separate scrutiny of a method from rejection of it.",
      wrong: [
        ["show that the method has few defenders left.", "The paragraph says the method should not be distrusted."],
        ["credit one research group with correcting the others.", "No group is singled out for having resolved the difficulties."],
        ["explain why sample return missions were canceled.", "No canceled mission is mentioned anywhere in the passage."],
      ],
      why: "The paragraph begins \"none of this is a reason to distrust the method,\" and then restates what a crater age should be read as.",
      steps: [
        "Read the first clause of the final paragraph.",
        "Note what the rest of the paragraph goes on to recommend.",
      ],
      hint: "The sentence begins by ruling out one conclusion.",
    },
  ],
};
