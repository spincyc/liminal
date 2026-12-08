"use strict";

// Original authored passage sets. The section assembler supplies common metadata.
module.exports = [
  {
    id: "act-science-p005",
    type: "research-summaries",
    title: "Yeast Fermentation Across Sugar Types and Temperature",
    intro: "All fermentation mixtures and gas measurements in this passage are invented for this practice set.",
    content: `Biologists investigated carbon dioxide (CO₂) production during anaerobic fermentation by one strain of baker's yeast (Saccharomyces cerevisiae). Each sealed tube received 50 mL of a 5% sugar solution (by mass) and 0.50 g of yeast suspension. Tubes were connected to graduated gas syringes held at constant atmospheric pressure, and total CO₂ volume collected after 30 minutes was recorded. All solutions were buffered at pH 5.5.

Experiment 1
The researchers compared three sugars — glucose (a monosaccharide), sucrose (a disaccharide), and lactose (a disaccharide) — across four water-bath temperatures. Table 1 and Figure 1 show the mean CO₂ volume collected across four replicate tubes per condition.

| Temperature (°C) | Glucose CO₂ (mL) | Sucrose CO₂ (mL) | Lactose CO₂ (mL) |
| --- | --- | --- | --- |
| 20 | 12 | 9 | 0.5 |
| 30 | 28 | 22 | 0.5 |
| 40 | 40 | 32 | 0.5 |
| 50 | 10 | 8 | 0.5 |

Experiment 2
To separate biological fermentation from non-biological gas expansion and baseline cell metabolism, the team ran four treatments at 35°C for 30 minutes using fresh yeast from the same culture (mean of four tubes each). Boiled yeast had been held at 100°C for 10 minutes and then cooled to 35°C before mixing. Sodium fluoride (NaF) inhibits a key enzyme in glycolysis.

| Treatment at 35°C | CO₂ collected in 30 min (mL) |
| --- | --- |
| Live yeast + 5% glucose | 36.0 |
| Live yeast + water (no sugar) | 0.4 |
| Boiled yeast + 5% glucose | 0.4 |
| Live yeast + 5% glucose + 2% NaF | 6.0 |

Yeast enzymes can break down specific disaccharides only when the cells produce the matching digestive enzyme. High temperatures can permanently denature proteins, destroying enzyme shape, or can reversibly slow cellular reactions while the heat persists.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 365">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M75 40 V290 H525"/>
<path d="M75 240 H525 M75 190 H525 M75 140 H525 M75 90 H525 M75 40 H525" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M90 290 V296 M225 290 V296 M360 290 V296 M495 290 V296"/>
<polyline points="90,230 225,150 360,90 495,240" stroke-width="2.5"/>
<polyline points="90,245 225,180 360,130 495,250" stroke-width="2.5" stroke-dasharray="8 5"/>
<polyline points="90,287.5 225,287.5 360,287.5 495,287.5" stroke-width="2" stroke-dasharray="2 4"/>
</g>
<g fill="currentColor">
<circle cx="90" cy="230" r="3.5"/><circle cx="225" cy="150" r="3.5"/><circle cx="360" cy="90" r="3.5"/><circle cx="495" cy="240" r="3.5"/>
<rect x="86.5" y="241.5" width="7" height="7"/><rect x="221.5" y="176.5" width="7" height="7"/><rect x="356.5" y="126.5" width="7" height="7"/><rect x="491.5" y="246.5" width="7" height="7"/>
<polygon points="90,283.5 94,291.5 86,291.5"/><polygon points="225,283.5 229,291.5 221,291.5"/><polygon points="360,283.5 364,291.5 356,291.5"/><polygon points="495,283.5 499,291.5 491,291.5"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="300" y="20" text-anchor="middle">Figure 1. Yeast CO₂ Volume Collected in 30 Minutes vs. Temperature</text>
<text x="62" y="294" text-anchor="end">0</text><text x="62" y="244" text-anchor="end">10</text><text x="62" y="194" text-anchor="end">20</text><text x="62" y="144" text-anchor="end">30</text><text x="62" y="94" text-anchor="end">40</text><text x="62" y="44" text-anchor="end">50</text>
<text x="18" y="165" transform="rotate(-90 18 165)" text-anchor="middle">CO₂ collected (mL)</text>
<text x="90" y="313" text-anchor="middle">20</text><text x="225" y="313" text-anchor="middle">30</text><text x="360" y="313" text-anchor="middle">40</text><text x="495" y="313" text-anchor="middle">50</text>
<text x="295" y="335" text-anchor="middle">Water-bath temperature (°C)</text>
<text x="75" y="357">Solid, circles: Glucose</text><text x="235" y="357">Dashed, squares: Sucrose</text><text x="412" y="357">Dotted, triangles: Lactose</text>
</g></svg>`,
      alt: "Figure 1 is a line graph of CO₂ collected in milliliters over 30 minutes against water-bath temperature at 20, 30, 40, and 50°C. Glucose (solid line, circles) rises from 12 mL at 20°C to 28 mL (30°C) and peaks at 40 mL (40°C) before dropping to 10 mL (50°C). Sucrose (dashed line, squares) tracks a parallel lower peak at 9, 22, 32, and 8 mL. Lactose (dotted line, triangles) remains flat at 0.5 mL across all four temperatures.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "graphs",
        difficulty: "Easy",
        stem: "According to Figure 1 and Table 1, what mean volume of CO₂ was collected from yeast in 5% sucrose solution at 30°C?",
        choices: ["22 mL", "28 mL", "32 mL", "9 mL"],
        correctAnswer: 0,
        hint: "Follow the dashed curve with square markers to 30°C on the horizontal axis.",
        explanation: "The dashed sucrose curve at 30°C sits at 22 mL, matching the 30°C row and Sucrose column of Table 1.",
        solutionSteps: ["Identify the sucrose series (dashed line with squares).", "Locate 30°C on the horizontal axis and read the value as 22 mL."],
        distractorRationales: [
          { index: 1, reason: "28 mL is the glucose reading at 30°C on the solid curve, not sucrose." },
          { index: 2, reason: "32 mL is the sucrose reading at 40°C, one temperature step higher." },
          { index: 3, reason: "9 mL is the sucrose reading at 20°C, one temperature step lower." }
        ],
        strategy: "Confirm both the series legend and the axis value before reading the plotted coordinate.",
        trap: "Reading the glucose curve directly above sucrose at the same temperature.",
        principles: ["Each plotted series pairs a distinct marker style with one treatment group."],
        estimatedSeconds: 35,
        tags: ["biology", "fermentation", "graph-reading"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "comparison",
        difficulty: "Medium",
        stem: "Between 40°C and 50°C in Experiment 1, how did the proportional decrease in CO₂ volume for glucose compare with that for sucrose?",
        choices: [
          "Both decreased by exactly 75% of their 40°C volume.",
          "Glucose decreased by 75%, whereas sucrose decreased by only 25%.",
          "Glucose decreased by 30%, whereas sucrose decreased by 24%.",
          "Both decreased by exactly 50% of their 40°C volume."
        ],
        correctAnswer: 0,
        hint: "Divide each sugar's drop between 40°C and 50°C by its own 40°C volume.",
        explanation: "Glucose fell from 40 mL to 10 mL, a drop of 30 / 40 = 75%. Sucrose fell from 32 mL to 8 mL, a drop of 24 / 32 = 75%. Both dropped by three quarters of their 40°C output.",
        solutionSteps: ["For glucose, compute (40 − 10) / 40 = 30 / 40 = 0.75 (75%).", "For sucrose, compute (32 − 8) / 32 = 24 / 32 = 0.75 (75%).", "Compare the two percentages: both equal 75%."],
        distractorRationales: [
          { index: 1, reason: "25% is the fraction of sucrose output remaining at 50°C (8 / 32), not the fraction lost." },
          { index: 2, reason: "30 and 24 are the absolute drops in milliliters, not percentage decreases." },
          { index: 3, reason: "A 50% drop from 40 mL and 32 mL would leave 20 mL and 16 mL rather than 10 mL and 8 mL." }
        ],
        strategy: "Compute each percentage change relative to its own starting value before comparing two series.",
        trap: "Confusing raw drops in milliliters (30 mL vs. 24 mL) with percentage decreases.",
        principles: ["Two treatments with different absolute changes can share the same proportional change."],
        estimatedSeconds: 60,
        tags: ["biology", "fermentation", "proportional-change"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "variables",
        difficulty: "Medium",
        stem: "Which pair names the two independent variables deliberately manipulated across the conditions of Experiment 1?",
        choices: [
          "Buffer pH and yeast suspension mass",
          "Sugar type and water-bath temperature",
          "CO₂ volume collected and reaction duration",
          "Sodium fluoride concentration and sugar type"
        ],
        correctAnswer: 1,
        hint: "Separate factors varied across Table 1 from factors held constant or introduced only in Experiment 2.",
        explanation: "Experiment 1 systematically crossed three sugar types (glucose, sucrose, lactose) with four temperatures (20–50°C). Buffer pH, yeast mass, and duration were held constant; NaF appeared only in Experiment 2.",
        solutionSteps: ["Inspect the columns and rows of Table 1: columns vary sugar type, rows vary temperature.", "Verify that buffer pH, yeast mass, and duration stayed constant across all tubes."],
        distractorRationales: [
          { index: 0, reason: "Both buffer pH (5.5) and yeast mass (0.50 g) were controlled variables held constant." },
          { index: 2, reason: "CO₂ volume was the dependent outcome, and the 30-minute duration was held constant." },
          { index: 3, reason: "Sodium fluoride was tested only in Experiment 2, not in Experiment 1." }
        ],
        strategy: "Read row and column headers of the experiment's table to identify the manipulated factors.",
        trap: "Confusing a measured outcome or a factor from Experiment 2 with Experiment 1's independent variables.",
        principles: ["Independent variables are assigned before measurement; controlled variables remain constant."],
        estimatedSeconds: 45,
        tags: ["biology", "independent-variables", "factorial-design"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "controls",
        difficulty: "Medium",
        stem: "Why did Experiment 2 include both the 'Live yeast + water' treatment and the 'Boiled yeast + 5% glucose' treatment?",
        choices: [
          "To determine whether boiling turns glucose directly into lactose at 35°C",
          "To verify that large CO₂ evolution requires both active yeast and added sugar",
          "To measure the exact temperature at which yeast enzymes permanently denature",
          "To test whether sodium fluoride dissolves faster in water than in glucose solution"
        ],
        correctAnswer: 1,
        hint: "Notice what single component each control removes from the 'Live yeast + 5% glucose' setup.",
        explanation: "Removing sugar while keeping live yeast yielded 0.4 mL; killing yeast by boiling while keeping glucose also yielded 0.4 mL. Together, those two controls show that neither baseline cell metabolism nor non-biological breakdown of glucose explains the 36.0 mL produced when live yeast and glucose are combined.",
        solutionSteps: ["Compare 'Live yeast + water' with 'Live yeast + glucose': removing sugar cuts CO₂ from 36.0 to 0.4 mL.", "Compare 'Boiled yeast + glucose' with 'Live yeast + glucose': killing the yeast cuts CO₂ from 36.0 to 0.4 mL.", "Conclude that the two controls isolate biological fermentation of the added sugar."],
        distractorRationales: [
          { index: 0, reason: "Lactose was not tested in Experiment 2, and boiling was applied to the yeast before mixing." },
          { index: 2, reason: "Experiment 2 used only 100°C boiling and 35°C incubation, which cannot map a denaturation threshold." },
          { index: 3, reason: "Neither of the two cited control treatments contained sodium fluoride." }
        ],
        strategy: "Identify the single factor eliminated in each negative control and what alternative explanation it rules out.",
        trap: "Treating two distinct negative controls as redundant when each rules out a different artifact.",
        principles: ["Negative controls omitting one causal ingredient at a time isolate the mechanism producing a signal."],
        estimatedSeconds: 60,
        tags: ["biology", "controls", "fermentation"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "follow-up study",
        difficulty: "Hard",
        stem: "Two hypotheses explain the steep drop in glucose CO₂ production at 50°C: Hypothesis 1 proposes irreversible enzyme denaturation, whereas Hypothesis 2 proposes reversible slowing that persists only while tubes stay hot. Which follow-up procedure best distinguishes them?",
        choices: [
          "Hold yeast at 50°C for 30 minutes, cool to 35°C, add 5% glucose, and compare output with unheated 35°C yeast.",
          "Measure CO₂ from live yeast in 5% glucose at 55°C and 60°C for 30 minutes to see whether gas output drops all the way to 0.4 mL.",
          "Double the mass of yeast added to 5% glucose tubes at 50°C and check whether CO₂ output increases from 10 mL to 20 mL.",
          "Add 2% NaF to 5% glucose tubes at both 35°C and 50°C and compare the difference in CO₂ collected over 30 minutes."
        ],
        correctAnswer: 0,
        hint: "The two hypotheses disagree about what happens after yeast exposed to 50°C is returned to a favorable temperature.",
        explanation: "Returning 50°C-pretreated yeast to 35°C separates the two models: under reversible slowing (Hypothesis 2), CO₂ production should rebound near the 35°C reference (~36 mL), whereas under permanent denaturation (Hypothesis 1), output should remain severely depressed.",
        solutionSteps: ["State where the two hypotheses diverge: recovery vs. permanent loss after cooling back to a favorable temperature.", "Expose yeast to 50°C, then test it at 35°C with fresh glucose alongside an unheated 35°C control.", "Verify that testing higher temperatures, doubling yeast at 50°C, or adding NaF never tests post-cooling recovery."],
        distractorRationales: [
          { index: 1, reason: "Both irreversible denaturation and stronger reversible inhibition predict even lower output at 55–60°C." },
          { index: 2, reason: "Doubling partially active yeast can double output under either partial denaturation or reversible slowing." },
          { index: 3, reason: "Adding a glycolysis inhibitor suppresses fermentation at both temperatures without testing whether heat damage reverses." }
        ],
        strategy: "Find a post-treatment intervention where the two mechanisms predict opposite outcomes.",
        trap: "Testing harsher versions of the same stressor instead of testing recovery after removing the stressor.",
        principles: ["Reversible inhibition recovers once the stressor is removed; irreversible denaturation does not."],
        estimatedSeconds: 85,
        tags: ["biology", "follow-up-study", "denaturation", "recovery-experiment"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "claims and evidence",
        difficulty: "Hard",
        stem: "Based on the flat 0.5 mL reading for lactose across all temperatures, a student claims that this yeast strain cannot ferment any disaccharide and that lactose still underwent slight fermentation above baseline. How do Experiments 1 and 2 together bear on both parts of the student's claim?",
        choices: [
          "Both parts are contradicted: yeast fermented sucrose (a disaccharide), and lactose matched the 0.4 mL controls.",
          "The first part is supported because glucose always outperformed sucrose, while the second part is contradicted by the 6.0 mL NaF result.",
          "The first part is contradicted by sucrose's 32 mL peak, while the second part is supported because 0.5 mL exceeds 0.0 mL at every tested temperature.",
          "Both parts are supported because lactose stayed at 0.5 mL from 20°C to 50°C and failed to respond to increasing temperature."
        ],
        correctAnswer: 0,
        hint: "Check which other sugar in Experiment 1 is a disaccharide, and compare 0.5 mL against Experiment 2's negative controls.",
        explanation: "Experiment 1 identifies sucrose as a disaccharide yet records 9 to 32 mL of CO₂ from it, directly refuting the claim that the yeast cannot ferment any disaccharide. Meanwhile, Experiment 2 shows that tubes with no sugar or boiled yeast still collect 0.4 mL of gas, so lactose's temperature-insensitive 0.5 mL reflects baseline expansion rather than genuine fermentation.",
        solutionSteps: ["Test part 1 ('cannot ferment any disaccharide'): sucrose is explicitly labeled a disaccharide and yields up to 32 mL.", "Test part 2 ('slight fermentation above baseline'): compare lactose's 0.5 mL against Experiment 2's 0.4 mL controls without sugar or live yeast.", "Conclude that the combined experiments refute both parts of the student's claim."],
        distractorRationales: [
          { index: 1, reason: "Lower output than glucose does not mean sucrose was unfermented, and the NaF treatment still produced 6.0 mL." },
          { index: 2, reason: "Comparing 0.5 mL to 0.0 mL ignores Experiment 2's negative controls, which show a 0.4 mL background reading even without fermentation." },
          { index: 3, reason: "Temperature-flat 0.5 mL matches a non-biological baseline, and sucrose disproves the sweeping claim about all disaccharides." }
        ],
        strategy: "Evaluate each clause of a compound claim separately using both experiments, and always check raw readings against negative controls.",
        trap: "Treating any nonzero reading as evidence of biological activity while ignoring the negative control baseline.",
        principles: ["A counterexample refutes a universal claim about a chemical class.", "A treatment signal must exceed negative-control background to establish biological activity."],
        estimatedSeconds: 85,
        tags: ["biology", "claims-and-evidence", "controls", "disaccharides"]
      }
    ]
  },
  {
    id: "act-science-p006",
    type: "research-summaries",
    title: "Testing insulation sleeves",
    content: `An engineering class tested removable sleeves for keeping water warm. Each trial used an identical lidded metal cup containing 200 g of water initially at 70.0°C. Cups stood on identical pads in a 20.0°C room. A probe measured water temperature through a small opening in the lid. The temperature drop was the initial temperature minus the temperature after 20 minutes. A smaller drop indicates better heat retention under these conditions.

Experiment 1
The class tested two sleeve materials at two thicknesses and also tested a cup without a sleeve. Each condition was tested three times with fresh water, after the cup returned to room temperature. Table 1 lists all three temperature drops.

| Sleeve | Thickness (mm) | Trial 1 drop (°C) | Trial 2 drop (°C) | Trial 3 drop (°C) |
| --- | --- | --- | --- | --- |
| None | 0 | 28.0 | 28.5 | 27.5 |
| Felt | 5 | 18.0 | 19.0 | 17.0 |
| Felt | 10 | 12.0 | 12.5 | 11.5 |
| Cork | 5 | 16.0 | 16.5 | 15.5 |
| Cork | 10 | 11.0 | 11.5 | 10.5 |

Experiment 2
Using only 10 mm cork sleeves, the class compared calm air with air moved by a fan. The same probe was used. Each table entry is the mean of three trials; Figure 1 plots both cooling curves over the 30-minute interval.

| Time (minutes) | Water temperature in calm air (°C) | Water temperature with fan (°C) |
| --- | --- | --- |
| 0 | 70.0 | 70.0 |
| 10 | 64.0 | 59.0 |
| 20 | 59.0 | 51.0 |
| 30 | 55.0 | 45.0 |

Moving air can increase heat transfer between an object's outer surface and its surroundings. No tests were made with different cup shapes, water masses, or room temperatures.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 365">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M75 45 V290 H520"/>
<path d="M75 255 H520 M75 220 H520 M75 185 H520 M75 150 H520 M75 115 H520 M75 80 H520 M75 45 H520" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M80 290 V296 M220 290 V296 M360 290 V296 M500 290 V296"/>
<polyline points="80,80 220,122 360,157 500,185" stroke-width="2.5"/>
<polyline points="80,80 220,157 360,213 500,255" stroke-width="2.5" stroke-dasharray="8 5"/>
</g>
<g fill="currentColor">
<circle cx="80" cy="80" r="3.5"/><circle cx="220" cy="122" r="3.5"/><circle cx="360" cy="157" r="3.5"/><circle cx="500" cy="185" r="3.5"/>
<rect x="76.5" y="76.5" width="7" height="7"/><rect x="216.5" y="153.5" width="7" height="7"/><rect x="356.5" y="209.5" width="7" height="7"/><rect x="496.5" y="251.5" width="7" height="7"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="295" y="22" text-anchor="middle">Figure 1. Experiment 2 Cooling Curves (10 mm Cork Sleeve)</text>
<text x="62" y="294" text-anchor="end">40</text><text x="62" y="259" text-anchor="end">45</text><text x="62" y="224" text-anchor="end">50</text><text x="62" y="189" text-anchor="end">55</text><text x="62" y="154" text-anchor="end">60</text><text x="62" y="119" text-anchor="end">65</text><text x="62" y="84" text-anchor="end">70</text><text x="62" y="49" text-anchor="end">75</text>
<text x="18" y="168" transform="rotate(-90 18 168)" text-anchor="middle">Water temperature (°C)</text>
<text x="80" y="313" text-anchor="middle">0</text><text x="220" y="313" text-anchor="middle">10</text><text x="360" y="313" text-anchor="middle">20</text><text x="500" y="313" text-anchor="middle">30</text>
<text x="295" y="335" text-anchor="middle">Elapsed time (minutes)</text>
<text x="115" y="357">Solid, circles: Calm air</text><text x="330" y="357">Dashed, squares: Moving air (fan)</text>
</g></svg>`,
      alt: "Figure 1 is a line graph of water temperature in degrees Celsius from 0 to 30 minutes for cups with 10 mm cork sleeves. Both curves start at 70.0°C. Calm air (solid line, circles) falls to 64.0°C (10 min), 59.0°C (20 min), and 55.0°C (30 min). Moving air with a fan (dashed line, squares) falls faster to 59.0°C (10 min), 51.0°C (20 min), and 45.0°C (30 min).",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "tables",
        difficulty: "Easy",
        stem: "What was the water temperature after 20 minutes with the fan in Experiment 2?",
        choices: ["45.0°C", "59.0°C", "51.0°C", "64.0°C"],
        correctAnswer: 2,
        hint: "Find the 20-minute row in the fan column.",
        explanation: "The fan treatment has a mean water temperature of 51.0°C at 20 minutes.",
        solutionSteps: ["Select the fan column in Experiment 2.", "Read the entry at 20 minutes: 51.0°C."],
        distractorRationales: [
          { index: 0, reason: "45.0°C is the fan temperature after 30 minutes." },
          { index: 1, reason: "59.0°C is the calm-air temperature after 20 minutes, and the fan temperature after 10 minutes." },
          { index: 3, reason: "64.0°C is the calm-air temperature after 10 minutes." }
        ],
        strategy: "Check the time and the treatment before reading a temperature.",
        trap: "Following the correct row into the calm-air column.",
        principles: ["Rows and columns jointly identify a measurement."],
        estimatedSeconds: 30,
        tags: ["physics", "thermal-insulation", "table-reading"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "trends",
        difficulty: "Medium",
        stem: "Which description matches the temperature changes during successive 10-minute intervals in Experiment 2?",
        choices: [
          "The drop grows each interval in calm air but shrinks each interval with the fan.",
          "The drop shrinks each interval in calm air but grows each interval with the fan.",
          "The drop stays the same each interval in both calm air and moving air.",
          "The drop shrinks each interval in both calm air and moving air."
        ],
        correctAnswer: 3,
        hint: "Calculate consecutive temperature differences, rather than comparing the temperatures alone.",
        explanation: "In calm air the successive drops are 6, 5, and 4°C. With the fan they are 11, 8, and 6°C. Both sets of drops become smaller.",
        solutionSteps: ["Subtract consecutive calm-air temperatures: 70 − 64 = 6, 64 − 59 = 5, and 59 − 55 = 4°C.", "Do the same for the fan: 11, 8, and 6°C; each sequence decreases."],
        distractorRationales: [
          { index: 0, reason: "The fan description is correct, but the calm-air drops also shrink." },
          { index: 1, reason: "The calm-air description is correct, but the fan drops shrink rather than grow." },
          { index: 2, reason: "Equal time intervals do not imply equal temperature changes; neither series is constant-rate." }
        ],
        strategy: "Build a short list of changes before deciding whether a rate is increasing or decreasing.",
        trap: "Treating falling temperature as evidence that the size of each temperature drop must increase.",
        principles: ["A decreasing quantity can decrease at a slowing rate."],
        estimatedSeconds: 60,
        tags: ["physics", "cooling", "rate-of-change"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "precision",
        difficulty: "Medium",
        stem: "Using the range of repeated temperature drops as the measure of repeatability, which sleeved condition in Experiment 1 was least repeatable?",
        choices: ["5 mm felt", "10 mm felt", "5 mm cork", "10 mm cork"],
        correctAnswer: 0,
        hint: "For each condition, subtract its smallest trial result from its largest.",
        explanation: "The 5 mm felt trials span 17.0–19.0°C, a range of 2.0°C. Each other sleeved condition has a range of 1.0°C. The larger spread indicates lower repeatability by the stated measure.",
        solutionSteps: ["Find the 5 mm felt range: 19.0 − 17.0 = 2.0°C.", "Find the other ranges: 1.0°C each; 5 mm felt therefore has the largest trial-to-trial spread."],
        distractorRationales: [
          { index: 1, reason: "The 10 mm felt results have a 1.0°C range, smaller than the 5 mm felt range." },
          { index: 2, reason: "The 5 mm cork results have a 1.0°C range; their average drop does not measure repeatability." },
          { index: 3, reason: "The 10 mm cork results have a 1.0°C range; retaining the most heat is different from having the most variable results." }
        ],
        strategy: "Use spread for repeatability and the mean for typical performance; do not exchange their roles.",
        trap: "Equating the greatest heat loss with the poorest measurement precision.",
        principles: ["Repeated values with a smaller spread are more precise by a spread-based criterion."],
        estimatedSeconds: 60,
        tags: ["physics", "precision", "range"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "limitations",
        difficulty: "Medium",
        stem: "A company wants to use the results to predict cooling in a 1,000 g water container of a different shape. Which limitation most directly affects that prediction?",
        choices: [
          "The class tested sleeve materials at two different thicknesses.",
          "Every trial used the same cup shape and only 200 g of water.",
          "The fan and calm-air trials began at the same water temperature.",
          "The class reported each trial as well as some mean temperatures."
        ],
        correctAnswer: 1,
        hint: "Compare the proposed new container with the range of conditions actually tested.",
        explanation: "The prediction changes both water mass and container shape, neither of which was varied. The data therefore do not establish how those changes affect cooling.",
        solutionSteps: ["Identify the new conditions: 1,000 g of water and a different container shape.", "Check whether either condition was studied; both lay outside the experimental comparisons."],
        distractorRationales: [
          { index: 0, reason: "Testing two sleeve thicknesses supplies a comparison; it is not the missing mass-and-shape comparison." },
          { index: 2, reason: "Matching initial temperatures improves the fan comparison and does not address the new container." },
          { index: 3, reason: "Reporting repeated results helps assess variation; the limitation is the untested conditions." }
        ],
        strategy: "Compare the intended use case with the study's actual population and conditions.",
        trap: "Assuming the best material under one setup fixes the cooling behavior of every container.",
        principles: ["Controlled conditions improve internal comparisons but restrict direct generalization to untested conditions."],
        estimatedSeconds: 50,
        tags: ["physics", "engineering", "limitations", "generalization"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "procedures",
        difficulty: "Medium",
        stem: "A repeat of Experiment 2 will test fan speed. Which procedure best separates the effect of fan speed from changes in the surrounding air?",
        choices: [
          "Use a warmer room for each higher speed while keeping the fan distance fixed.",
          "Move the fan nearer for each higher speed while keeping the room temperature fixed.",
          "Hold room temperature and fan distance fixed while changing the fan speed setting.",
          "Hold the fan setting fixed while moving the cup to rooms with different temperatures."
        ],
        correctAnswer: 2,
        hint: "Air movement and the temperature difference can both affect heat transfer.",
        explanation: "Heat transfer depends on the conditions surrounding the cup. Holding room temperature and fan distance constant allows changes in cooling to be associated with the assigned fan-speed setting instead of a simultaneous temperature or position change.",
        solutionSteps: ["The intended cause to vary is fan speed; warmer or cooler surroundings could independently change heat transfer.", "Keep the room and geometry matched while varying only the speed setting, with the remaining original conditions unchanged."],
        distractorRationales: [
          { index: 0, reason: "Increasing room temperature changes the temperature difference at the same time as fan speed." },
          { index: 1, reason: "Changing fan distance changes airflow at the cup independently of the speed setting." },
          { index: 3, reason: "This varies room temperature and never varies the proposed factor, fan speed." }
        ],
        strategy: "List alternative causes of the measured response, then hold them fixed while changing the intended factor.",
        trap: "Changing several conditions to create a larger effect, then attributing that effect to one condition.",
        principles: ["Heat transfers from warmer water toward cooler surroundings.", "A fair comparison isolates the intended independent variable."],
        estimatedSeconds: 60,
        tags: ["physics", "background-knowledge", "heat-transfer", "procedures"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "model evaluation",
        difficulty: "Hard",
        stem: "Model P predicts that a 10 mm cork sleeve completely blocks moving-air effects on cooling. Model Q predicts that the fan always exactly doubles the total temperature drop from 70.0°C at every elapsed time. Which evaluation fits the 10-minute, 20-minute, and 30-minute results of Experiment 2?",
        choices: [
          "Both models fail: moving air speeds cooling at every interval, yet the drop ratio stays below 2.0.",
          "Model P fits the 10-minute interval, whereas Model Q fits both the 20-minute and 30-minute intervals.",
          "Model P fails, whereas Model Q fits all three intervals because the fan ends 10°C cooler than calm air.",
          "Both models fit because water cools faster initially and slows down as it approaches the 20.0°C room temperature."
        ],
        correctAnswer: 0,
        hint: "Compute the cumulative drop from 70.0°C for calm air and the fan at 10, 20, and 30 minutes, then form their ratio.",
        explanation: "Cumulative drops from 70.0°C are 6, 11, and 15°C in calm air versus 11, 19, and 25°C with the fan. Because the fan accelerates cooling at every time, Model P fails. Because the ratios 11/6 ≈ 1.83, 19/11 ≈ 1.73, and 25/15 ≈ 1.67 are all below 2.0 (and decrease over time), Model Q's exact-doubling rule also fails.",
        solutionSteps: ["Compute cumulative drops from 70.0°C in calm air: 6°C (10 min), 11°C (20 min), 15°C (30 min).", "Compute cumulative drops with the fan: 11°C (10 min), 19°C (20 min), 25°C (30 min).", "Reject Model P because fan drops exceed calm-air drops at every time.", "Check Model Q's 2× prediction: 2×6 = 12 ≠ 11, 2×11 = 22 ≠ 19, 2×15 = 30 ≠ 25; the ratios fall from 1.83 to 1.67, refuting Q as well."],
        distractorRationales: [
          { index: 1, reason: "Even at 10 minutes the fan drops 5°C more than calm air (refuting P), and neither 20 nor 30 minutes shows a 2× drop." },
          { index: 2, reason: "A 10°C gap at 30 minutes means 25°C vs. 15°C (ratio 1.67), not the 30°C vs. 15°C doubling required by Model Q." },
          { index: 3, reason: "Slowing cooling near room temperature does not satisfy either zero fan effect (P) or exact doubling (Q)." }
        ],
        strategy: "Translate each model into explicit numerical predictions at every time point before checking whether either survives.",
        trap: "Assuming that refuting one model automatically validates the other model offered in the stem.",
        principles: ["Quantitative data can falsify two competing models simultaneously when observed values lie between their predictions."],
        estimatedSeconds: 85,
        tags: ["physics", "models", "discriminating-evidence", "ratios"]
      }
    ]
  },
  {
    id: "act-science-p007",
    type: "research-summaries",
    title: "Dissolving a mineral sample",
    content: `A laboratory investigated how temperature and particle size affect the dissolution of mineral M. Dissolution transfers material from solid particles into the surrounding liquid. All samples came from the same mineral batch. Each trial began with 4.00 g of mineral in 200 mL of fresh solvent and used the same stirring speed. After two minutes, the remaining solid was filtered, dried, and weighed. Dissolved mass was calculated by subtracting the remaining mass from 4.00 g.

Experiment 1
The laboratory tested coarse granules, 2–3 mm across, and fine granules, 0.2–0.3 mm across, at three temperatures. Each entry is the mean dissolved mass from three independent trials. Temperature was maintained throughout each trial. A preliminary test showed that the solvent could dissolve more than 4.00 g at every temperature used.

| Temperature (°C) | Coarse: mass dissolved (g) | Fine: mass dissolved (g) |
| --- | --- | --- |
| 15 | 0.40 | 1.20 |
| 25 | 0.70 | 1.80 |
| 35 | 1.00 | 2.40 |

Experiment 2
To examine trial-to-trial variation, the laboratory repeated the 25°C fine-granule condition on four more independently prepared samples. The original conditions, drying procedure, and balance were retained.

| Repeat trial | Mass dissolved (g) |
| --- | --- |
| A | 1.76 |
| B | 1.84 |
| C | 1.78 |
| D | 1.82 |

Breaking a solid into smaller pieces increases its total exposed surface area without increasing its total mass. Dissolution occurs at surfaces in contact with solvent. The laboratory did not determine how long complete dissolution would take.`,
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "comparison",
        difficulty: "Medium",
        stem: "At 25°C in Experiment 1, how much more mineral dissolved from the fine granules than from the coarse granules?",
        choices: ["0.60 g", "1.10 g", "1.80 g", "2.50 g"],
        correctAnswer: 1,
        hint: "Compare the two entries at one temperature, using the same measured quantity.",
        explanation: "At 25°C, 1.80 g dissolved from fine granules and 0.70 g from coarse granules. The difference is 1.10 g.",
        solutionSteps: ["Read the 25°C row: fine 1.80 g and coarse 0.70 g.", "Subtract 0.70 g from 1.80 g to obtain 1.10 g."],
        distractorRationales: [
          { index: 0, reason: "0.60 g is the increase for fine granules between adjacent tested temperatures." },
          { index: 2, reason: "1.80 g is the fine-granule dissolved mass, not the difference between sizes." },
          { index: 3, reason: "2.50 g adds the two dissolved masses instead of subtracting them." }
        ],
        strategy: "Underline the comparison word and subtract the corresponding entries from the same row.",
        trap: "Reporting one treatment's amount when the question asks for the difference.",
        principles: ["An absolute difference has the same units as the measurements being compared."],
        estimatedSeconds: 45,
        tags: ["chemistry", "dissolution", "comparison"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "interpolation",
        difficulty: "Medium",
        stem: "If fine-granule dissolved mass changes linearly between 25°C and 35°C, what mass would dissolve after two minutes at 30°C?",
        choices: ["2.10 g", "1.50 g", "2.40 g", "3.60 g"],
        correctAnswer: 0,
        hint: "Locate 30°C relative to the two temperatures that surround it.",
        explanation: "30°C is halfway between 25°C and 35°C. Under the stated linear assumption, the mass is halfway between 1.80 g and 2.40 g: 2.10 g.",
        solutionSteps: ["The temperature rises 5°C out of the 10°C interval, so use half of the mass increase.", "Half of 2.40 − 1.80 = 0.60 g is 0.30 g; adding it to 1.80 g gives 2.10 g."],
        distractorRationales: [
          { index: 1, reason: "1.50 g is the midpoint of the fine-granule masses at 15°C and 25°C, the wrong interval." },
          { index: 2, reason: "2.40 g is the observed mass at 35°C, the upper endpoint." },
          { index: 3, reason: "3.60 g doubles the 25°C mass, although the temperature interval calls for interpolation." }
        ],
        strategy: "Identify the two bracketing entries and use the stated interpolation rule only inside that interval.",
        trap: "Using a nearby measured endpoint rather than the position between endpoints.",
        principles: ["Linear interpolation assigns proportional changes between two measured values."],
        estimatedSeconds: 50,
        tags: ["chemistry", "interpolation", "linear-assumption"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "replication",
        difficulty: "Medium",
        stem: "Which feature makes Experiment 2 a stronger check of the reproducibility of the dissolution procedure than weighing one dried sample four times?",
        choices: [
          "It uses one balance for all samples, which removes every possible systematic error.",
          "It measures at one temperature, which establishes the trend at all temperatures.",
          "It reports four results, which makes the mean independent of the chosen samples.",
          "It starts each trial with a new sample, so variation in preparation and dissolution is included."
        ],
        correctAnswer: 3,
        hint: "Consider which parts of the procedure are repeated, rather than only how many numbers are recorded.",
        explanation: "Each independent trial repeats sample preparation, dissolution, filtering, drying, and weighing. Reweighing one dried sample primarily checks the weighing step and cannot reveal variation from the earlier steps.",
        solutionSteps: ["Trace the repeated operations in Experiment 2: the full trial is performed on a new sample.", "Compare this with four readings of one dried sample, which leave the preparation and dissolution history unchanged."],
        distractorRationales: [
          { index: 0, reason: "A shared balance may have a systematic bias; using it repeatedly does not remove that bias." },
          { index: 1, reason: "Repeats at 25°C assess that condition, not the temperature trend across untested conditions." },
          { index: 2, reason: "A mean still depends on the sampled trials; merely recording four numbers is not the essential distinction." }
        ],
        strategy: "Distinguish independently repeated experiments from repeated readings of one experimental outcome.",
        trap: "Counting instrument readings as if each were an independent experimental trial.",
        principles: ["Independent replication captures variation across the repeated procedure."],
        estimatedSeconds: 65,
        tags: ["chemistry", "replication", "experimental-variation"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "prediction",
        difficulty: "Hard",
        stem: "At 35°C, a new 4.00 g sample has particles 0.05–0.10 mm across that remain separated during stirring in 200 mL of fresh solvent. Assuming the surface-area trend from Experiment 1 continues, what range must contain the dissolved mass after two minutes?",
        choices: [
          "Greater than 1.80 g but no more than 2.40 g",
          "Greater than 2.40 g but no more than 4.00 g",
          "Greater than 4.00 g because solvent capacity exceeds 4.00 g",
          "Exactly 2.40 g because all 35°C samples share the same starting mass"
        ],
        correctAnswer: 1,
        hint: "Combine the 35°C fine-granule baseline with both the smaller particle size and the total mass of mineral placed in the beaker.",
        explanation: "At 35°C, fine granules (0.2–0.3 mm) dissolved 2.40 g in two minutes. Smaller separated particles (0.05–0.10 mm) expose more surface area, so dissolved mass should exceed 2.40 g. However, only 4.00 g of mineral was added, so dissolved mass cannot exceed 4.00 g.",
        solutionSteps: ["Locate the 35°C fine-granule reference in Experiment 1: 2.40 g dissolved.", "Compare particle sizes: 0.05–0.10 mm exposes more surface area than 0.2–0.3 mm, raising dissolved mass above 2.40 g.", "Apply mass conservation: no more than the starting 4.00 g sample can dissolve, bounding the result between 2.40 g and 4.00 g."],
        distractorRationales: [
          { index: 0, reason: "1.80 g is the 25°C fine-granule result; at 35°C fine granules already reach 2.40 g, so even finer particles should exceed 2.40 g." },
          { index: 2, reason: "Solvent capacity exceeds 4.00 g, but dissolution cannot produce more dissolved solute than the 4.00 g of solid supplied." },
          { index: 3, reason: "Equal starting masses do not yield equal two-minute dissolution when exposed surface area increases." }
        ],
        strategy: "Identify both the lower bound from the trend at the target temperature and the physical upper bound from the starting mass.",
        trap: "Using the 25°C reference row instead of 35°C, or forgetting the 4.00 g conservation-of-mass ceiling.",
        principles: ["Smaller separated particles increase total exposed surface area at fixed mass.", "Dissolved mass cannot exceed the initial mass of solid supplied."],
        estimatedSeconds: 80,
        tags: ["chemistry", "background-knowledge", "surface-area", "prediction"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "controls",
        difficulty: "Medium",
        stem: "What is the main reason for using the same stirring speed in all trials of Experiment 1?",
        choices: [
          "To guarantee identical dissolved masses at every tested temperature",
          "To prevent stirring differences from explaining the treatment differences",
          "To make the coarse and fine samples have identical exposed surface areas",
          "To make the initial mineral mass equal the solvent's dissolution capacity"
        ],
        correctAnswer: 1,
        hint: "Ask whether a second changing condition could offer another explanation for the observed differences.",
        explanation: "Holding stirring speed constant prevents differences in stirring from becoming an alternative explanation for the changes attributed to temperature or particle size.",
        solutionSteps: ["Temperature and particle size are the factors being compared.", "Keep stirring matched so it does not change alongside either intended factor."],
        distractorRationales: [
          { index: 0, reason: "Matched stirring does not force equal results when temperature or particle size differs." },
          { index: 2, reason: "Particle size determines the surface-area difference; equal stirring does not erase it." },
          { index: 3, reason: "Stirring speed does not equate the 4.00 g sample to the solvent's greater dissolution capacity." }
        ],
        strategy: "For a constant condition, identify the alternative explanation it prevents.",
        trap: "Thinking controlled variables must make the experimental outcomes identical.",
        principles: ["A controlled variable reduces competing explanations for a treatment comparison."],
        estimatedSeconds: 45,
        tags: ["chemistry", "controls", "stirring"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Draw conclusions",
        subskill: "generalization",
        difficulty: "Medium",
        stem: "Which conclusion is supported by the two experiments without extending beyond the tested conditions?",
        choices: [
          "At each tested temperature, fine granules dissolved more than coarse granules during the first two minutes.",
          "At each possible temperature, fine granules will completely dissolve in less than two minutes.",
          "At 25°C, every fine-granule trial must dissolve exactly 1.80 g during the first two minutes.",
          "At 35°C, coarse granules will eventually dissolve less total mineral than fine granules will."
        ],
        correctAnswer: 0,
        hint: "Separate the observed two-minute amounts from claims about all trials, all temperatures, or final amounts.",
        explanation: "The fine-granule means exceed the coarse-granule means at 15, 25, and 35°C. The experiments do not establish behavior at every temperature or final dissolved amounts, and the repeat trials show that 1.80 g is not an exact result of every trial.",
        solutionSteps: ["Compare fine and coarse values in all three rows: 1.20 > 0.40, 1.80 > 0.70, and 2.40 > 1.00 g.", "Limit the conclusion to the tested temperatures and the two-minute observation period."],
        distractorRationales: [
          { index: 1, reason: "Untested temperatures are outside the evidence, and none of the fine-granule means equals the full 4.00 g." },
          { index: 2, reason: "The four repeats range from 1.76 to 1.84 g; a mean is not a required value for every trial." },
          { index: 3, reason: "Amounts dissolved after two minutes do not establish the eventual total; complete dissolution times were not measured." }
        ],
        strategy: "Keep the conclusion's temperatures, time period, and level of certainty within those supported by the measurements.",
        trap: "Treating a rate difference as proof of a difference in the final amount that can dissolve.",
        principles: ["A finite-time comparison does not establish the final state of a process.", "A sample mean need not equal any particular trial result."],
        estimatedSeconds: 60,
        tags: ["chemistry", "generalization", "rate-versus-extent"]
      }
    ]
  },
  {
    id: "act-science-p008",
    type: "research-summaries",
    title: "Sediment settling in water columns",
    content: `Researchers studied sediment collected from a stream. They separated the sediment into coarse grains, 0.4–0.6 mm across, and fine grains, 0.04–0.06 mm across. Each trial used a new 2.0 g sample placed near the top of a transparent cylinder containing water at 20°C. No sediment was added after the trial began. The researchers measured the mass that had reached the bottom and reported it as a percentage of the starting mass. Each reported percentage is the mean of three trials.

Experiment 1
Identical cylinders contained 40 cm-deep columns of still water. The researchers compared the two grain-size groups.

| Time after release (seconds) | Coarse sediment settled (%) | Fine sediment settled (%) |
| --- | --- | --- |
| 20 | 80 | 10 |
| 40 | 96 | 28 |
| 60 | 100 | 50 |
| 120 | 100 | 82 |

Experiment 2
Using fine sediment only, the researchers compared two water depths. Cylinders had the same internal diameter. They recorded the earliest observation time when at least 50% of the sediment had settled. Observations were made every 10 seconds, including at time zero.

| Water depth (cm) | First observation with at least 50% settled (seconds) |
| --- | --- |
| 20 | 30 |
| 40 | 60 |

Gravity pulls sediment particles downward. Upward water movement can oppose that settling. The experiments used still water, and the researchers did not observe individual grain paths.`,
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Translate data",
        subskill: "table to graph",
        difficulty: "Medium",
        stem: "Experiment 1 is graphed with time on the horizontal axis and percentage settled on the vertical axis. Which description correctly identifies the coarse-sediment series?",
        choices: [
          "It begins at 10% at 20 seconds and rises to 82% at 120 seconds.",
          "It begins at 80% at 20 seconds and falls to 0% at 120 seconds.",
          "It reaches 100% at 60 seconds and then continues above 100%.",
          "It reaches 100% at 60 seconds and stays horizontal through 120 seconds."
        ],
        correctAnswer: 3,
        hint: "Match consecutive table entries to the height of the plotted series.",
        explanation: "The coarse-sediment percentages are 80, 96, 100, and 100. The last two points have the same vertical coordinate, so the segment from 60 to 120 seconds is horizontal at 100%.",
        solutionSteps: ["Read the coarse values in time order: 80%, 96%, 100%, 100%.", "Plot the two final values at the same height; the connecting segment is horizontal."],
        distractorRationales: [
          { index: 0, reason: "This describes the fine-sediment series." },
          { index: 1, reason: "The percentage settled rises; this partly confuses settled sediment with sediment remaining above the bottom." },
          { index: 2, reason: "The table remains at 100%, and no added sediment permits a value above the starting mass." }
        ],
        strategy: "Check the first point, last point, and any repeated values before choosing a graph description.",
        trap: "Extending an earlier rising trend after the measured quantity reaches its total possible value.",
        principles: ["Equal vertical-axis values at different times form a horizontal segment."],
        estimatedSeconds: 50,
        tags: ["earth-space-science", "sediment", "table-to-graph"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "trends",
        difficulty: "Medium",
        stem: "For fine sediment in Experiment 1, which listed interval had the greatest average increase in percentage settled per second?",
        choices: ["20–120 seconds", "20–40 seconds", "40–60 seconds", "60–120 seconds"],
        correctAnswer: 2,
        hint: "The intervals do not all have the same duration. Compare each percentage-point gain with its elapsed time.",
        explanation: "The 40–60 second interval gains 22 percentage points in 20 seconds, or 1.1 points per second. The other averages are 0.72, 0.9, and about 0.53 points per second, respectively.",
        solutionSteps: ["The gains over 20–40 and 40–60 seconds are 18 and 22 points over equal 20-second intervals.", "The longer intervals give 72/100 = 0.72 and 32/60 ≈ 0.53 points per second, both below 22/20 = 1.1."],
        distractorRationales: [
          { index: 0, reason: "The 72-point increase is the largest total gain, but it occurs over 100 seconds." },
          { index: 1, reason: "An 18-point gain over 20 seconds is smaller than the 22-point gain over the next 20 seconds." },
          { index: 3, reason: "The 32-point gain exceeds 22 points but takes three times as long." }
        ],
        strategy: "Divide change by elapsed time, or compare equal-length intervals before checking the longer ones.",
        trap: "Choosing the greatest total increase when the question asks for the greatest increase per second.",
        principles: ["Average rate equals change divided by elapsed time."],
        estimatedSeconds: 65,
        tags: ["earth-space-science", "rate", "unequal-intervals"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "variables",
        difficulty: "Easy",
        stem: "Which variable was deliberately changed between the two conditions in Experiment 2?",
        choices: ["Sediment particle size", "Water-column depth", "Water temperature", "Cylinder diameter"],
        correctAnswer: 1,
        hint: "Read the condition labels in Experiment 2 and distinguish them from the measured time.",
        explanation: "Experiment 2 compared depths of 20 and 40 cm. It used only fine sediment and held water temperature and cylinder diameter constant.",
        solutionSteps: ["Identify the two treatments: water depths of 20 and 40 cm.", "Check that particle size, temperature, and diameter were the same in both."],
        distractorRationales: [
          { index: 0, reason: "Only fine sediment was used in Experiment 2; particle size varied in Experiment 1." },
          { index: 2, reason: "The water was held at 20°C for all trials." },
          { index: 3, reason: "The passage explicitly states that the cylinder diameters were the same." }
        ],
        strategy: "Keep the designs of the two experiments separate when identifying a manipulated variable.",
        trap: "Carrying the independent variable from Experiment 1 into Experiment 2.",
        principles: ["Different experiments within a study can manipulate different variables."],
        estimatedSeconds: 35,
        tags: ["earth-space-science", "variables", "two-experiment-design"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "precision",
        difficulty: "Medium",
        stem: "For a trial whose first observation of at least 50% settled occurs at 60 seconds, which choice gives the narrowest time interval supported by the 10-second observation schedule for when the threshold was first reached?",
        choices: [
          "It occurred after 50 seconds and no later than 60 seconds.",
          "It occurred at exactly 60 seconds with no timing uncertainty.",
          "It occurred after 60 seconds and no later than 70 seconds.",
          "It occurred at some time from 0 seconds through 60 seconds."
        ],
        correctAnswer: 0,
        hint: "Use both the first observation meeting the threshold and the immediately preceding observation.",
        explanation: "The 50-second observation was below 50%, since 60 seconds was the first observation meeting the threshold. The actual crossing therefore occurred after 50 seconds and at or before 60 seconds. The schedule does not resolve its exact time within that interval.",
        solutionSteps: ["The observation immediately before 60 seconds was at 50 seconds and had not reached the threshold.", "Combine that lower bound with the 60-second observation, which had reached it."],
        distractorRationales: [
          { index: 1, reason: "The recording time need not equal the actual crossing time between observations." },
          { index: 2, reason: "The threshold was already met at 60 seconds, so its first crossing cannot be later." },
          { index: 3, reason: "This broad interval includes the crossing time but is not the narrowest supported interval: the below-threshold observation at 50 seconds rules out all earlier times." }
        ],
        strategy: "Bracket a threshold event using the last failed observation and the first successful one.",
        trap: "Treating a discrete observation time as an exact continuous-event time.",
        principles: ["A sampling interval limits the timing precision of an observed threshold crossing."],
        estimatedSeconds: 60,
        tags: ["earth-space-science", "precision", "sampling-interval"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "follow-up study",
        difficulty: "Medium",
        stem: "The researchers want to know whether the difference between coarse and fine sediment changes when water moves upward. Which follow-up provides the most direct comparison?",
        choices: [
          "Compare coarse sediment in shallow moving water with fine sediment in deep still water.",
          "Compare three coarse-sediment samples at different depths, all with upward water movement.",
          "Compare fine sediment in still water at several temperatures, using one fixed water depth.",
          "Test each size group in still and upward-moving water, with depth and temperature matched."
        ],
        correctAnswer: 3,
        hint: "The question concerns whether the effect of one factor depends on a second factor.",
        explanation: "Testing both size groups under both flow conditions allows a coarse-minus-fine comparison in still water and another in upward-moving water. Matching depth and temperature keeps those conditions from confounding the difference between comparisons.",
        solutionSteps: ["The study needs a size comparison under each of two flow conditions, requiring four combinations.", "Hold depth, temperature, starting mass, and other procedures matched while comparing those combinations."],
        distractorRationales: [
          { index: 0, reason: "Size, flow, and depth change together, so their effects cannot be separated." },
          { index: 1, reason: "Only coarse sediment and moving water are included; neither required comparison can be made." },
          { index: 2, reason: "This varies temperature and contains neither coarse sediment nor upward-moving water." }
        ],
        strategy: "When asked whether one effect depends on another factor, include every combination of the two factors.",
        trap: "Comparing only a coarse-moving condition with a fine-still condition and calling the difference a flow effect.",
        principles: ["A factorial design can compare the effect of one variable at each level of another."],
        estimatedSeconds: 65,
        tags: ["earth-space-science", "follow-up-study", "factorial-design"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Draw conclusions",
        subskill: "inference",
        difficulty: "Medium",
        stem: "In a new cylinder, an upward water current holds fine grains above the bottom, although the same grains settle in still water. Which interpretation is most consistent with this result and the passage?",
        choices: [
          "The current has removed the downward gravitational force on each grain.",
          "The current has converted the suspended fine grains into dissolved material.",
          "The upward motion of the water can offset the grains' downward settling.",
          "The grains must become less massive whenever the water begins moving."
        ],
        correctAnswer: 2,
        hint: "A grain's motion reflects more than the presence of gravity alone.",
        explanation: "Gravity still acts downward. Upward water movement can oppose the grains' settling enough to keep them above the bottom. Suspension does not by itself show that gravity vanished, that mineral dissolved, or that particle mass changed.",
        solutionSteps: ["Recall that gravity continues to pull sediment downward while moving water can oppose settling.", "Interpret the suspended grains as evidence that upward water motion counteracts settling, without assuming an unobserved material change."],
        distractorRationales: [
          { index: 0, reason: "Changing water movement does not remove gravitational force." },
          { index: 1, reason: "Grains remaining visible above the bottom are suspended particles; lack of settling is not evidence of dissolution." },
          { index: 3, reason: "Water movement can alter particle motion without changing particle mass." }
        ],
        strategy: "Explain the observed motion using the stated forces and flow before proposing an unseen change in the particles.",
        trap: "Assuming an object that is not moving downward is no longer affected by gravity.",
        principles: ["Gravity can act on an object even when other effects prevent downward motion.", "Suspension and dissolution describe different physical states."],
        estimatedSeconds: 60,
        tags: ["earth-space-science", "background-knowledge", "gravity", "suspension"]
      }
    ]
  }
];
