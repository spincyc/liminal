"use strict";

// Original, fixed Research Summaries passage sets (p017–p020).
// All measurements and experimental setups below are invented for practice.
module.exports = [
  {
    id: "act-science-p017",
    type: "research-summaries",
    title: "Pendulum Period, Length, Mass, and Release Angle",
    intro: "All pendulum trials and timing measurements in this passage are invented for this practice set.",
    content: `Physics students tested how three variables — string length (L), bob mass (m), and initial release angle (θ) — affect the period (T) of a simple pendulum. The period is the time for one complete back-and-forth swing. Each pendulum used a light, inextensible cord tied to a rigid ceiling clamp and a compact metal sphere (bob). Length L was measured from the pivot to the center of the bob (Figure 1, left). An infrared photogate at the lowest point timed 10 consecutive full swings, and students divided the elapsed time by 10 to obtain T. Reported values are means of three trials.

Experiment 1
Using a 100 g brass bob released from θ = 10°, students varied string length L (Figure 1, right).

| String length L (cm) | Mean period T (s) |
| --- | --- |
| 25 | 1.00 |
| 50 | 1.42 |
| 100 | 2.01 |
| 150 | 2.46 |
| 200 | 2.84 |

Experiment 2
Holding string length at L = 100 cm and release angle at θ = 10°, students tested four metal bobs of equal diameter but different masses.

| Bob mass m (g) | Mean period T (s) |
| --- | --- |
| 50 | 2.01 |
| 100 | 2.01 |
| 200 | 2.00 |
| 400 | 2.01 |

Experiment 3
Holding L = 100 cm and m = 100 g, students varied the release angle θ from 5° to 60°.

| Release angle θ (degrees) | Mean period T (s) |
| --- | --- |
| 5 | 2.01 |
| 10 | 2.01 |
| 20 | 2.02 |
| 40 | 2.07 |
| 60 | 2.15 |

The standard small-angle pendulum model states T = 2π√(L/g), where g is gravitational acceleration (9.81 m/s² on Earth). This model assumes air drag is negligible and predicts that T depends on √L, not on bob mass or small release angles. At large release angles, exact mechanics predicts a longer period than the small-angle formula.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 340">
<g fill="none" stroke="currentColor" stroke-width="1.8">
<path d="M55 58 H175"/>
<path d="M115 58 V232" stroke-dasharray="4 4" stroke-width="1.2"/>
<path d="M115 58 L182 216"/>
<path d="M115 112 A54 54 0 0 0 136 108" stroke-width="1.3"/>
<rect x="92" y="236" width="46" height="14" rx="2"/>
</g>
<g fill="currentColor">
<circle cx="115" cy="58" r="3.5"/>
<circle cx="182" cy="216" r="11" fill="none" stroke="currentColor" stroke-width="2"/>
<circle cx="182" cy="216" r="2.5"/>
</g>
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M310 55 V265 H535"/>
<path d="M310 195 H535 M310 125 H535 M310 55 H535" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M310 265 V271 M365 265 V271 M420 265 V271 M475 265 V271 M530 265 V271"/>
<polyline points="337.5,195 365,165.6 420,124.3 475,92.8 530,66.2" stroke-width="2.5"/>
</g>
<g fill="currentColor">
<circle cx="337.5" cy="195" r="3.5"/><circle cx="365" cy="165.6" r="3.5"/><circle cx="420" cy="124.3" r="3.5"/><circle cx="475" cy="92.8" r="3.5"/><circle cx="530" cy="66.2" r="3.5"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="12.5">
<text x="290" y="22" text-anchor="middle" font-size="13">Figure 1. Pendulum Setup (left) and Experiment 1 Period vs. Length (right)</text>
<text x="115" y="48" text-anchor="middle">Rigid pivot</text>
<text x="160" y="135">L</text>
<text x="131" y="127">θ</text>
<text x="206" y="220">Bob (m)</text>
<text x="115" y="268" text-anchor="middle">Photogate</text>
<text x="298" y="269" text-anchor="end">0.0</text><text x="298" y="199" text-anchor="end">1.0</text><text x="298" y="129" text-anchor="end">2.0</text><text x="298" y="59" text-anchor="end">3.0</text>
<text x="260" y="160" transform="rotate(-90 260 160)" text-anchor="middle">Mean period T (s)</text>
<text x="310" y="288" text-anchor="middle">0</text><text x="365" y="288" text-anchor="middle">50</text><text x="420" y="288" text-anchor="middle">100</text><text x="475" y="288" text-anchor="middle">150</text><text x="530" y="288" text-anchor="middle">200</text>
<text x="422" y="310" text-anchor="middle">String length L (cm)</text>
</g></svg>`,
      alt: "Figure 1 has two panels. Left: schematic of a pendulum hanging from a rigid pivot with string length L measured to the center of bob m, displaced by release angle theta from the vertical dashed line, with a photogate timer at the lowest point. Right: curve of Experiment 1 mean period T rising with decreasing slope from 1.00 s at 25 cm to 1.42 s (50 cm), 2.01 s (100 cm), 2.46 s (150 cm), and 2.84 s (200 cm).",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "diagrams",
        difficulty: "Easy",
        stem: "According to Figure 1 and the procedure, between which two points is the pendulum length L measured?",
        choices: [
          "From the rigid pivot to the top surface of the bob",
          "From the rigid pivot to the center of the bob",
          "From the photogate to the bottom surface of the bob",
          "From the release point to the lowest point of the swing"
        ],
        correctAnswer: 1,
        hint: "Check both the diagram's center dot on the bob and the opening paragraph's definition of L.",
        explanation: "The passage states that 'Length L was measured from the pivot to the center of the bob,' and Figure 1 draws the segment labeled L from the pivot dot to the center dot inside the bob.",
        solutionSteps: ["Locate label L in the left panel of Figure 1.", "Verify the text definition: pivot to center of the bob."],
        distractorRationales: [
          { index: 0, reason: "Measuring only to the top surface of the bob omits the bob's radius and disagrees with Figure 1." },
          { index: 2, reason: "The photogate sits below the bob to time swings and is not an endpoint of length L." },
          { index: 3, reason: "The arc between release point and lowest point represents swing amplitude, not string length L." }
        ],
        strategy: "Check exact geometric endpoints in both the apparatus schematic and the text description.",
        trap: "Assuming string length stops where the string meets the top of the sphere.",
        principles: ["Physical length of a simple pendulum is measured from the pivot to the bob's center of mass."],
        estimatedSeconds: 35,
        tags: ["physics", "pendulum", "diagrams"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "variables",
        difficulty: "Easy",
        stem: "Which variable was held constant across all four trials of Experiment 2?",
        choices: [
          "Bob mass m",
          "Bob material density",
          "String length L",
          "Weight of the hanging bob"
        ],
        correctAnswer: 2,
        hint: "Compare what changed across the rows of Experiment 2 with what the setup sentence fixed before the table.",
        explanation: "Experiment 2 varied bob mass from 50 g to 400 g — which also changed each bob's weight and, because diameter stayed fixed, its density — while holding string length fixed at L = 100 cm and release angle at θ = 10°.",
        solutionSteps: ["Read the setup of Experiment 2: L = 100 cm and θ = 10° were held constant.", "Verify that bob mass, weight (m·g), and density (for equal-diameter spheres) all changed across rows."],
        distractorRationales: [
          { index: 0, reason: "Bob mass was the independent variable varied from 50 g to 400 g in Experiment 2." },
          { index: 1, reason: "Because all four bobs had equal diameter (volume) yet different masses, their densities had to differ." },
          { index: 3, reason: "Weight equals mass times gravitational acceleration (m·g), so varying bob mass from 50 g to 400 g changed weight eightfold." }
        ],
        strategy: "Separate manipulated variables from controlled physical parameters stated before the table.",
        trap: "Missing the implied change in density when equal-diameter spheres have different masses.",
        principles: ["Holding length and angle fixed isolates the effect of mass on pendulum period."],
        estimatedSeconds: 40,
        tags: ["physics", "pendulum", "variables"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "controls",
        difficulty: "Medium",
        stem: "Why did the students use metal bobs of equal diameter rather than spheres of the same metal (which would grow larger as mass increased) in Experiment 2?",
        choices: [
          "To keep aerodynamic drag geometry identical so any period difference would not come from changing bob size",
          "To force the string length L to increase automatically whenever bob mass increased",
          "To ensure that heavier bobs had a larger release angle than lighter bobs",
          "To guarantee that every metal bob produced a period of exactly 1.00 s"
        ],
        correctAnswer: 0,
        hint: "Think about what secondary physical factor changes when a moving sphere gets physically wider.",
        explanation: "If heavier bobs were larger spheres of the same metal, their larger cross-sectional area would alter air resistance and shift the bob center relative to the cord end. Keeping diameter equal holds aerodynamic cross section constant while varying mass alone.",
        solutionSteps: ["Identify the confounding variable avoided by equal diameter: larger spheres face greater air resistance.", "Confirm that keeping diameter identical lets Experiment 2 isolate mass cleanly."],
        distractorRationales: [
          { index: 1, reason: "Length L was deliberately kept constant at 100 cm across every trial in Experiment 2." },
          { index: 2, reason: "Release angle was held constant at 10° for all four bobs." },
          { index: 3, reason: "All four 100 cm bobs had periods near 2.01 s, not 1.00 s." }
        ],
        strategy: "Ask what unwanted side effect would co-vary with mass if sphere size were allowed to grow.",
        trap: "Assuming equal diameter is merely aesthetic rather than a control for air drag and geometry.",
        principles: ["Controlling object geometry separates mass effects from aerodynamic drag effects."],
        estimatedSeconds: 60,
        tags: ["physics", "pendulum", "controls"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "comparison",
        difficulty: "Medium",
        stem: "In Experiment 1, quadrupling string length from 25 cm to 100 cm changed the period from 1.00 s to 2.01 s. How did doubling string length from 100 cm to 200 cm change the period?",
        choices: [
          "It doubled the period from 2.01 s to 4.02 s.",
          "It multiplied the period by about 1.41, from 2.01 s to 2.84 s.",
          "It added exactly 1.01 s, increasing the period from 2.01 s to 3.02 s.",
          "It left the period unchanged at 2.01 s because bob mass stayed at 100 g."
        ],
        correctAnswer: 1,
        hint: "Divide 2.84 s by 2.01 s and compare with √2 ≈ 1.414.",
        explanation: "Doubling length from 100 cm to 200 cm raises T from 2.01 s to 2.84 s; the ratio 2.84 / 2.01 ≈ 1.413 matches √2, consistent with T proportional to √L.",
        solutionSteps: ["Read Experiment 1 values at 100 cm (2.01 s) and 200 cm (2.84 s).", "Compute the ratio 2.84 / 2.01 ≈ 1.413 ≈ √2.", "Verify that doubling L multiplies T by √2 rather than doubling T."],
        distractorRationales: [
          { index: 0, reason: "Doubling T requires quadrupling L (as from 25 to 100 cm), not doubling L." },
          { index: 2, reason: "2.84 − 2.01 = 0.83 s, not 1.01 s; the curve flattens as L increases." },
          { index: 3, reason: "Period is independent of mass, not of length; changing L from 100 to 200 cm clearly raises T." }
        ],
        strategy: "Compute the exact ratio from the table rather than assuming linear proportionality.",
        trap: "Confusing a √L scaling law with linear proportionality.",
        principles: ["When T scales as √L, doubling L multiplies T by √2 ≈ 1.41 and quadrupling L doubles T."],
        estimatedSeconds: 55,
        tags: ["physics", "pendulum", "scaling-law"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "prediction",
        difficulty: "Hard",
        stem: "Using the small-angle model T = 2π√(L/g) calibrated on Earth (g = 9.81 m/s²), suppose the 100 cm pendulum from Experiment 1 is released from θ = 10° on Mars, where gravitational acceleration is approximately one fourth of Earth's (g_Mars ≈ g_Earth / 4). What period should the pendulum have on Mars?",
        choices: [
          "About 0.50 s, because lower gravity cuts the period by a factor of four.",
          "About 1.00 s, because taking the square root of one fourth halves the period.",
          "About 4.02 s, because dividing g by 4 inside √(L/g) doubles the period.",
          "About 8.04 s, because period is inversely proportional to g rather than to √g."
        ],
        correctAnswer: 2,
        hint: "Notice that g sits in the denominator inside the square root: substituting g/4 replaces √(L/g) with √(4L/g) = 2√(L/g).",
        explanation: "Because T = 2π√(L/g) has g in the denominator under the square root, reducing g by a factor of 4 multiplies L/g by 4 and multiplies √(L/g) by √4 = 2. Doubling the 100 cm Earth period (2.01 s) gives about 4.02 s.",
        solutionSteps: ["Start from Earth's measured period at L = 100 cm, θ = 10°: T_Earth = 2.01 s.", "Substitute g_Mars = g_Earth / 4 into T = 2π√(L/g): T_Mars = 2π√(4L/g_Earth) = 2·T_Earth.", "Multiply: 2 × 2.01 s = 4.02 s."],
        distractorRationales: [
          { index: 0, reason: "Lower gravity produces a weaker restoring force and slower swing (longer period), not a shorter period." },
          { index: 1, reason: "Halving the period treats T as proportional to √g instead of inversely proportional to √g." },
          { index: 3, reason: "Quadrupling the period forgets to take the square root of the factor of 4." }
        ],
        strategy: "Track both direction (denominator -> inverse) and exponent (square root -> factor of 2) when scaling a physics formula.",
        trap: "Forgetting either the inverse relation with g or the square root around g.",
        principles: ["In T = 2π√(L/g), reducing gravitational acceleration lengthens the period inversely with √g."],
        estimatedSeconds: 85,
        tags: ["physics", "pendulum", "prediction", "formula-scaling"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "model evaluation",
        difficulty: "Hard",
        stem: "A lab manual claims that the small-angle formula T = 2π√(L/g) predicts a pendulum's period to within 1.0% for any release angle up to 45°. Based on Experiment 3, does the evidence support this claim?",
        choices: [
          "Yes, because the period changes by only 0.01 s between 5° and 20°.",
          "No, because at 40° the period (2.07 s) exceeds 2.01 s by about 3.0%.",
          "No, because even at 10° the measured period exceeds the 5° period by more than 1.0%.",
          "Yes, because only at 60° does the period rise above 2.10 s."
        ],
        correctAnswer: 1,
        hint: "Compute the percentage increase from 2.01 s (small-angle value) to 2.07 s at 40°, which is below the claimed 45° limit.",
        explanation: "At 5° and 10°, T = 2.01 s (1% of 2.01 s is about 0.02 s, giving a 1% ceiling of 2.03 s). By 40° — still below 45° — Experiment 3 records T = 2.07 s, which is (2.07 − 2.01) / 2.01 ≈ 3.0% above the small-angle value, refuting the claim.",
        solutionSteps: ["Use the small-angle value from 5° and 10°: T = 2.01 s.", "Compute 1.0% of 2.01 s: 0.020 s (so within 1% means <= 2.03 s).", "Check 40° (< 45°): measured T = 2.07 s, an excess of 0.06 / 2.01 ≈ 3.0%, exceeding 1.0% and refuting the claim."],
        distractorRationales: [
          { index: 0, reason: "Staying within 1% up to 20° does not prove the formula stays within 1% all the way up to 45°." },
          { index: 2, reason: "At 10°, the measured period is still 2.01 s — identical to 5°, not more than 1% higher." },
          { index: 3, reason: "2.10 s is roughly 4.5% above 2.01 s; the 1.0% error bound (~2.03 s) is already broken by 40°." }
        ],
        strategy: "Convert the percentage tolerance into an absolute threshold in seconds, then test every angle inside the claimed range.",
        trap: "Checking only the 60° extreme row instead of checking 40°, which already lies inside 'up to 45°.'",
        principles: ["A single measurement inside a model's claimed domain that violates its stated tolerance refutes that accuracy claim."],
        estimatedSeconds: 85,
        tags: ["physics", "pendulum", "model-evaluation", "tolerance"]
      }
    ]
  },
  {
    id: "act-science-p018",
    type: "research-summaries",
    title: "Leaf Stomatal Conductance Under Light and Drought Stress",
    intro: "Species A and B and all physiological measurements below are invented for this practice set.",
    content: `Plant physiologists studied stomatal conductance (g_s, in mmol m⁻² s⁻¹) in two woody plant species: Species A (an open-meadow shrub) and Species B (an understory forest shrub). Stomata are microscopic leaf pores that open to admit carbon dioxide for photosynthesis while allowing water vapor to escape by transpiration. Higher g_s indicates wider stomatal opening. All plants grew in matched 4 L pots in a controlled greenhouse at 25°C and 50% relative humidity; each value is the mean of six plants measured at midday with a calibrated porometer.

Experiment 1
Under bright light (800 μmol photons m⁻² s⁻¹), researchers withheld water to establish three volumetric soil moisture levels: 35% (well-watered), 20% (mild drought), and 10% (severe drought). Table 1 and Figure 1 show midday g_s.

| Soil moisture (%) | Species A g_s (mmol m⁻² s⁻¹) | Species B g_s (mmol m⁻² s⁻¹) |
| --- | --- | --- |
| 35 | 320 | 180 |
| 20 | 220 | 90 |
| 10 | 80 | 20 |

Experiment 2
Using well-watered plants (35% soil moisture), researchers measured g_s in darkness (0 μmol m⁻² s⁻¹) and under bright light (800 μmol m⁻² s⁻¹) both without and with a foliar spray of abscisic acid (ABA, a plant drought hormone) applied 2 hours before measurement. Control leaves received the same solvent without ABA.

| Treatment at 35% soil moisture | Species A g_s (mmol m⁻² s⁻¹) | Species B g_s (mmol m⁻² s⁻¹) |
| --- | --- | --- |
| Bright light + control spray | 320 | 180 |
| Bright light + ABA spray | 95 | 30 |
| Darkness + control spray | 25 | 15 |
| Darkness + ABA spray | 20 | 12 |

ABA is naturally synthesized in roots and leaves as soil dries, triggering guard cells around stomata to lose water and close. Neither experiment measured root depth or multi-week survival.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 365">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M80 45 V290 H525"/>
<path d="M80 255 H525 M80 220 H525 M80 185 H525 M80 150 H525 M80 115 H525 M80 80 H525 M80 45 H525" stroke-dasharray="2 5" stroke-opacity="0.35"/>
</g>
<g stroke="currentColor" stroke-width="1.5">
<rect x="115" y="66" width="48" height="224" fill="currentColor" fill-opacity="0.72"/>
<rect x="169" y="164" width="48" height="126" fill="currentColor" fill-opacity="0.18"/>
<rect x="265" y="136" width="48" height="154" fill="currentColor" fill-opacity="0.72"/>
<rect x="319" y="227" width="48" height="63" fill="currentColor" fill-opacity="0.18"/>
<rect x="415" y="234" width="48" height="56" fill="currentColor" fill-opacity="0.72"/>
<rect x="469" y="276" width="48" height="14" fill="currentColor" fill-opacity="0.18"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="302" y="22" text-anchor="middle">Figure 1. Experiment 1 Stomatal Conductance vs. Soil Moisture</text>
<text x="66" y="294" text-anchor="end">0</text><text x="66" y="259" text-anchor="end">50</text><text x="66" y="224" text-anchor="end">100</text><text x="66" y="189" text-anchor="end">150</text><text x="66" y="154" text-anchor="end">200</text><text x="66" y="119" text-anchor="end">250</text><text x="66" y="84" text-anchor="end">300</text><text x="66" y="49" text-anchor="end">350</text>
<text x="18" y="168" transform="rotate(-90 18 168)" text-anchor="middle">Conductance g_s (mmol m⁻² s⁻¹)</text>
<text x="139" y="59" text-anchor="middle">320</text><text x="193" y="157" text-anchor="middle">180</text>
<text x="289" y="129" text-anchor="middle">220</text><text x="343" y="220" text-anchor="middle">90</text>
<text x="439" y="227" text-anchor="middle">80</text><text x="493" y="269" text-anchor="middle">20</text>
<text x="166" y="312" text-anchor="middle">35% (Well-watered)</text><text x="316" y="312" text-anchor="middle">20% (Mild)</text><text x="466" y="312" text-anchor="middle">10% (Severe)</text>
<text x="302" y="334" text-anchor="middle">Volumetric soil moisture</text>
<text x="115" y="356">Dark bar: Species A (meadow shrub)</text><text x="345" y="356">Light bar: Species B (understory shrub)</text>
</g></svg>`,
      alt: "Figure 1 is a grouped bar chart of stomatal conductance g_s in mmol per square meter per second across three soil moisture levels. At 35% moisture, Species A (dark bar) is 320 and Species B (light bar) is 180. At 20% moisture, Species A is 220 and Species B is 90. At 10% moisture, Species A is 80 and Species B is 20.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "graphs",
        difficulty: "Easy",
        stem: "According to Figure 1, what was the mean stomatal conductance of Species B at 20% soil moisture?",
        choices: ["20 mmol m⁻² s⁻¹", "90 mmol m⁻² s⁻¹", "180 mmol m⁻² s⁻¹", "220 mmol m⁻² s⁻¹"],
        correctAnswer: 1,
        hint: "Locate the 20% (Mild) group on Figure 1 and read the light bar representing Species B.",
        explanation: "At 20% soil moisture, the light bar (Species B) reaches 90 mmol m⁻² s⁻¹.",
        solutionSteps: ["Identify Species B as the light bar in Figure 1.", "At 20% soil moisture, read the light bar height: 90 mmol m⁻² s⁻¹."],
        distractorRationales: [
          { index: 0, reason: "20 mmol m⁻² s⁻¹ is Species B's conductance at 10% soil moisture." },
          { index: 2, reason: "180 mmol m⁻² s⁻¹ is Species B's conductance at 35% soil moisture." },
          { index: 3, reason: "220 mmol m⁻² s⁻¹ is Species A's conductance at 20% soil moisture (the dark bar)." }
        ],
        strategy: "Match the moisture category first, then match the bar shading to the requested species.",
        trap: "Reading the taller dark bar (Species A) in the correct moisture group.",
        principles: ["Bar shading distinguishes paired treatments within each horizontal category."],
        estimatedSeconds: 35,
        tags: ["biology", "stomata", "graph-reading"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "controls",
        difficulty: "Easy",
        stem: "Why did the control plants in Experiment 2 receive a spray of the solvent without ABA instead of receiving no spray at all?",
        choices: [
          "To keep soil moisture from dropping below 35% during the two-hour wait",
          "To verify that stomatal closure came from ABA rather than from leaf wetting or the solvent itself",
          "To raise the greenhouse humidity above 50% only for the control plants",
          "To make Species A and Species B reach identical conductance under bright light"
        ],
        correctAnswer: 1,
        hint: "Ask what non-ABA physical or chemical effect spraying liquid onto leaves might have on stomatal pores.",
        explanation: "Spraying solvent without ABA exposes control leaves to the same liquid droplets, handling, and carrier chemicals as ABA-treated leaves. Any difference between 'control spray' and 'ABA spray' can therefore be attributed to ABA itself.",
        solutionSteps: ["Notice what differs between 'control spray' and 'ABA spray': only the presence of ABA.", "Confirm that spraying blank solvent controls for leaf wetting, handling, and carrier solvent effects."],
        distractorRationales: [
          { index: 0, reason: "Foliar sprays wet leaves rather than maintaining 4 L pot soil moisture." },
          { index: 2, reason: "Greenhouse humidity was held constant at 50% across all treatments." },
          { index: 3, reason: "Species A (320) and Species B (180) remained clearly distinct under control spray." }
        ],
        strategy: "Identify the exact procedural side effect eliminated by a vehicle/solvent control.",
        trap: "Treating a vehicle spray as an irrigation step rather than a procedural control.",
        principles: ["A vehicle control matches every procedural step except the active chemical agent."],
        estimatedSeconds: 40,
        tags: ["biology", "stomata", "controls"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "trends",
        difficulty: "Medium",
        stem: "As soil moisture dropped from 35% to 20% in Experiment 1, how did the proportional reduction in stomatal conductance compare between the two species?",
        choices: [
          "Species B lost 50% of its well-watered conductance, a larger proportional drop than Species A's ~31% drop.",
          "Species A lost 50% of its well-watered conductance, whereas Species B lost only ~31%.",
          "Species A lost more proportionally because its conductance fell by 100 units while Species B fell by 90 units.",
          "Both species lost exactly 45% of their well-watered conductance when soil moisture fell to 20%."
        ],
        correctAnswer: 0,
        hint: "Divide each species' drop (35% to 20%) by its own starting conductance at 35% moisture.",
        explanation: "Species A dropped by 100 / 320 = 31.25%, whereas Species B dropped by 90 / 180 = 50.0%. Although Species A had a slightly larger raw drop (100 vs. 90), Species B closed by a substantially larger fraction of its well-watered conductance.",
        solutionSteps: ["Species A fractional drop: (320 − 220) / 320 = 100 / 320 = 31.25%.", "Species B fractional drop: (180 − 90) / 180 = 90 / 180 = 50.0%.", "Compare: Species B's 50% drop exceeds Species A's 31% drop."],
        distractorRationales: [
          { index: 1, reason: "This reverses the two percentages between Species A and Species B." },
          { index: 2, reason: "Comparing raw drops (100 vs. 90) ignores that Species A started from a much larger base (320 vs. 180)." },
          { index: 3, reason: "Neither species experienced a 45% drop; their reductions were 31.25% and 50.0%." }
        ],
        strategy: "Always divide absolute change by the species' own baseline when asked for proportional change.",
        trap: "Comparing absolute reductions (100 vs. 90) as if they determined proportional reductions.",
        principles: ["Proportional change depends on both the magnitude of the drop and the starting baseline."],
        estimatedSeconds: 60,
        tags: ["biology", "stomata", "proportional-change"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "procedures",
        difficulty: "Medium",
        stem: "Why did the researchers measure every plant at midday under constant temperature (25°C) and relative humidity (50%)?",
        choices: [
          "Because stomatal opening responds to time of day, temperature, and humidity, so holding them constant prevents them from confounding drought and ABA comparisons",
          "Because porometers can detect carbon dioxide uptake only when ambient relative humidity is exactly 50%",
          "Because soil moisture cannot evaporate from 4 L pots at 25°C",
          "Because darkness treatments in Experiment 2 require midday sunlight to trigger guard-cell closure"
        ],
        correctAnswer: 0,
        hint: "Consider what daily and atmospheric variables naturally open or close leaf stomata.",
        explanation: "Stomata naturally follow circadian rhythms and close in hot, dry air. Standardizing time of day, temperature, and humidity ensures that differences across treatments reflect soil moisture, light, or ABA rather than ambient weather shifts.",
        solutionSteps: ["Identify biological factors other than soil moisture and ABA that change g_s: time of day, temperature, humidity.", "Connect standardizing those factors to preventing confounding in Experiments 1 and 2."],
        distractorRationales: [
          { index: 1, reason: "Porometers measure conductance across wide humidity ranges; 50% was chosen for experimental consistency." },
          { index: 2, reason: "Soil moisture clearly declined from 35% to 10% at 25°C when water was withheld." },
          { index: 3, reason: "Darkness treatments received 0 μmol m⁻² s⁻¹ light rather than midday sunlight." }
        ],
        strategy: "Link standardized environmental conditions to ruling out confounding biological responses.",
        trap: "Inventing a mechanical limitation of the porometer instead of citing biological confounding.",
        principles: ["Holding environmental covariates constant isolates the effects of manipulated physiological treatments."],
        estimatedSeconds: 50,
        tags: ["biology", "stomata", "procedures"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Draw conclusions",
        subskill: "inference",
        difficulty: "Hard",
        stem: "Compare the effect of ABA spray on well-watered plants under bright light versus in darkness (Experiment 2), and compare bright-light ABA plants with severely drought-stressed plants (Experiment 1). Which inference is best supported by combining both experiments?",
        choices: [
          "ABA mimics severe drought in bright light, yet adds little closure in darkness where stomata are already shut.",
          "ABA closes stomata only in darkness, whereas bright light completely prevents ABA from acting on guard cells.",
          "Darkness and severe drought produce opposite responses in Species A and Species B, with ABA opening stomata in Species B.",
          "Well-watered plants sprayed with ABA retain higher conductance than plants at 20% mild drought in both species."
        ],
        correctAnswer: 0,
        hint: "Compare bright-light ABA (95 and 30) against 10% drought (80 and 20), and compare dark control (25 and 15) against dark + ABA (20 and 12).",
        explanation: "In bright light at 35% soil moisture, ABA drops g_s from 320 to 95 (Species A) and 180 to 30 (Species B) — nearly matching 10% severe drought (80 and 20). In darkness, stomata are already largely closed (25 and 15), so adding ABA lowers g_s by only 5 and 3 units (to 20 and 12).",
        solutionSteps: ["Compare Experiment 2 bright light + ABA (95, 30) with Experiment 1 severe drought at 10% (80, 20): ABA reproduces most of the severe-drought closure even in wet soil.", "Compare Experiment 2 darkness control (25, 15) with darkness + ABA (20, 12): little room remains for further closure.", "Select the inference capturing both the wet-soil drought mimicry and the dark-closure floor."],
        distractorRationales: [
          { index: 1, reason: "ABA caused massive drops in bright light (225 units in A, 150 units in B), directly refuting that light blocks ABA." },
          { index: 2, reason: "Both species decreased conductance in darkness, drought, and ABA treatments; ABA never opened stomata." },
          { index: 3, reason: "Bright-light ABA values (95 and 30) are far below 20% mild-drought values (220 and 90), not higher." }
        ],
        strategy: "Cross-check numbers across BOTH tables — comparing ABA to drought AND light to dark — before accepting a synthesis claim.",
        trap: "Focusing only on the small numerical change in darkness (25 -> 20) while overlooking why stomata were already nearly closed.",
        principles: ["Hormonal signals can reproduce drought physiology independently of soil water loss, subject to physiological floor effects."],
        estimatedSeconds: 85,
        tags: ["biology", "stomata", "inference", "cross-experiment"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "follow-up study",
        difficulty: "Hard",
        stem: "A biologist hypothesizes that Species B closed its stomata more strongly at 20% moisture because Species B accumulates higher internal leaf ABA concentrations during mild drought than Species A does. An alternative hypothesis is that both species accumulate identical leaf ABA at 20% moisture, but Species B's guard cells are more sensitive to a given ABA dose. Which follow-up study best separates these two hypotheses?",
        choices: [
          "Measure internal leaf ABA at 20% moisture and test g_s across fixed ABA spray doses in well-watered plants.",
          "Repeat Experiment 1 using 8 L pots instead of 4 L pots at 35%, 20%, and 10% soil moisture without measuring ABA.",
          "Withhold water from both species until soil moisture reaches 5% and record which species wilts first.",
          "Spray a single high concentration of ABA onto both species in complete darkness and record midday conductance."
        ],
        correctAnswer: 0,
        hint: "One hypothesis is about how much ABA the plant makes at 20% moisture; the other is about how steeply stomata respond to a controlled ABA dose.",
        explanation: "Directly assaying endogenous leaf ABA at 20% moisture tests whether Species B actually produces more hormone, while applying matched graded ABA doses to well-watered plants tests whether Species B's guard cells close more strongly at equal ABA concentration.",
        solutionSteps: ["Identify hypothesis 1 (higher endogenous ABA synthesis at 20% moisture) vs. hypothesis 2 (greater guard-cell sensitivity per unit ABA).", "Verify that measuring endogenous leaf ABA tests hypothesis 1 and testing fixed graded ABA doses tests hypothesis 2.", "Reject studies that never measure endogenous ABA or never test equal controlled doses in light."],
        distractorRationales: [
          { index: 1, reason: "Changing pot volume without measuring ABA leaves hormone level and hormone sensitivity completely entangled." },
          { index: 2, reason: "Wilting at 5% moisture measures survival under extreme drought, not ABA concentration vs. guard-cell sensitivity at 20%." },
          { index: 3, reason: "In darkness stomata are already nearly shut (Experiment 2), masking differences in ABA sensitivity." }
        ],
        strategy: "Design measurements that independently quantify signal concentration (dose produced) and target responsiveness (effect per unit dose).",
        trap: "Proposing more severe drought stress when the competing mechanisms differ in hormone supply vs. hormone sensitivity.",
        principles: ["Separating signal amplitude from receptor sensitivity requires measuring endogenous signal levels and testing controlled exogenous doses."],
        estimatedSeconds: 90,
        tags: ["biology", "stomata", "follow-up-study", "mechanism-test"]
      }
    ]
  },
  {
    id: "act-science-p019",
    type: "research-summaries",
    title: "Catalyst Particle Size and Hydrogen Peroxide Decomposition",
    intro: "All catalyst preparations and oxygen-collection volumes below are invented for this practice set.",
    content: `Chemists investigated how manganese(IV) oxide (MnO₂), a solid heterogeneous catalyst, accelerates the decomposition of aqueous hydrogen peroxide (2 H₂O₂ → 2 H₂O + O₂). A catalyst speeds a reaction without being consumed. In each trial, 20.0 mL of 1.4% H₂O₂ solution at 22°C was placed in a sealed flask connected to an inverted water-filled graduated cylinder to collect O₂ gas at constant atmospheric pressure (Figure 1, left). At complete decomposition, 20.0 mL of this solution yields a theoretical ceiling of 100 mL of O₂.

Experiment 1
Chemists added 0.50 g of either fine MnO₂ powder (particle diameter < 0.05 mm) or coarse MnO₂ pellets (diameter 2–3 mm) to the H₂O₂ solution and recorded cumulative O₂ volume every 20 seconds (Table 1 and Figure 1, right; mean of three trials). A catalyst-free control flask produced 0 mL over 80 seconds.

| Time (s) | Powdered MnO₂: O₂ collected (mL) | Coarse MnO₂: O₂ collected (mL) |
| --- | --- | --- |
| 0 | 0 | 0 |
| 20 | 52 | 18 |
| 40 | 84 | 36 |
| 60 | 98 | 52 |
| 80 | 100 | 66 |

Experiment 2
To test catalyst reusability and repeatability, chemists filtered, rinsed, dried, and reweighed the 0.50 g powdered MnO₂ after Trial 1, then reused that same recovered powder with fresh 20.0 mL portions of 1.4% H₂O₂ across four consecutive runs, recording the O₂ collected at 20 seconds and the recovered dry MnO₂ mass after each run.

| Reuse run | O₂ at 20 s (mL) | Dry MnO₂ mass recovered (g) |
| --- | --- | --- |
| Run 1 | 52 | 0.50 |
| Run 2 | 51 | 0.49 |
| Run 3 | 53 | 0.49 |
| Run 4 | 52 | 0.48 |

All runs used one H₂O₂ concentration (1.4%) at 22°C; higher temperatures and other catalysts were not tested.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 340">
<g fill="none" stroke="currentColor" stroke-width="1.7">
<path d="M55 120 V150 L30 225 H110 L85 150 V120"/>
<path d="M36 205 H104" stroke-dasharray="3 3"/>
<rect x="61" y="106" width="18" height="16"/>
<path d="M70 106 V78 H198 V215"/>
<rect x="148" y="195" width="102" height="45"/>
<path d="M148 212 H250" stroke-dasharray="3 3"/>
<rect x="180" y="112" width="36" height="106"/>
<path d="M180 156 H216" stroke-dasharray="2 2"/>
</g>
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M315 55 V255 H540"/>
<path d="M315 215 H540 M315 175 H540 M315 135 H540 M315 95 H540 M315 55 H540" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M315 255 V261 M370 255 V261 M425 255 V261 M480 255 V261 M535 255 V261"/>
<polyline points="315,255 370,151 425,87 480,59 535,55" stroke-width="2.5"/>
<polyline points="315,255 370,219 425,183 480,151 535,123" stroke-width="2.5" stroke-dasharray="8 5"/>
</g>
<g fill="currentColor">
<circle cx="315" cy="255" r="3.5"/><circle cx="370" cy="151" r="3.5"/><circle cx="425" cy="87" r="3.5"/><circle cx="480" cy="59" r="3.5"/><circle cx="535" cy="55" r="3.5"/>
<rect x="311.5" y="251.5" width="7" height="7"/><rect x="366.5" y="215.5" width="7" height="7"/><rect x="421.5" y="179.5" width="7" height="7"/><rect x="476.5" y="147.5" width="7" height="7"/><rect x="531.5" y="119.5" width="7" height="7"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="12">
<text x="290" y="22" text-anchor="middle" font-size="13">Figure 1. Gas-Collection Apparatus (left) and Experiment 1 O₂ Evolution (right)</text>
<text x="70" y="246" text-anchor="middle">H₂O₂ + MnO₂</text>
<text x="198" y="102" text-anchor="middle">O₂ gas</text>
<text x="198" y="256" text-anchor="middle">Water trough</text>
<text x="303" y="259" text-anchor="end">0</text><text x="303" y="219" text-anchor="end">20</text><text x="303" y="179" text-anchor="end">40</text><text x="303" y="139" text-anchor="end">60</text><text x="303" y="99" text-anchor="end">80</text><text x="303" y="59" text-anchor="end">100</text>
<text x="267" y="155" transform="rotate(-90 267 155)" text-anchor="middle">O₂ collected (mL)</text>
<text x="315" y="278" text-anchor="middle">0</text><text x="370" y="278" text-anchor="middle">20</text><text x="425" y="278" text-anchor="middle">40</text><text x="480" y="278" text-anchor="middle">60</text><text x="535" y="278" text-anchor="middle">80</text>
<text x="425" y="298" text-anchor="middle">Time (s)</text>
<text x="295" y="324">Solid, circles: Powdered MnO₂</text><text x="462" y="324">Dashed: Coarse</text>
</g></svg>`,
      alt: "Figure 1 has two panels. Left: schematic of a sealed reaction flask holding H₂O₂ and MnO₂ connected by a tube to an inverted graduated cylinder in a water trough collecting O₂ gas. Right: line graph of cumulative O₂ collected from 0 to 80 seconds. Powdered MnO₂ (solid, circles) rises rapidly through 0, 52, 84, 98, and 100 mL; coarse MnO₂ (dashed, squares) rises more slowly through 0, 18, 36, 52, and 66 mL.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "tables",
        difficulty: "Easy",
        stem: "In Experiment 1, how much more O₂ had been collected at 40 seconds with powdered MnO₂ than with coarse MnO₂?",
        choices: ["32 mL", "36 mL", "48 mL", "84 mL"],
        correctAnswer: 2,
        hint: "Read both entries in the 40-second row of Table 1 and subtract.",
        explanation: "At 40 seconds, powdered MnO₂ yielded 84 mL of O₂ and coarse MnO₂ yielded 36 mL; the difference is 84 − 36 = 48 mL.",
        solutionSteps: ["Locate the 40 s row in Table 1: powdered = 84 mL, coarse = 36 mL.", "Subtract: 84 − 36 = 48 mL."],
        distractorRationales: [
          { index: 0, reason: "32 mL is the volume gained by powdered MnO₂ between 20 s and 40 s, not the gap between particle sizes." },
          { index: 1, reason: "36 mL is the coarse-pellet total at 40 s alone." },
          { index: 3, reason: "84 mL is the powdered-catalyst total at 40 s before subtracting the coarse total." }
        ],
        strategy: "Read both columns in the same time row before subtracting.",
        trap: "Reporting one treatment's reading or subtracting adjacent time rows instead of comparing treatments.",
        principles: ["A between-treatment difference at a fixed time subtracts the two values in that time row."],
        estimatedSeconds: 35,
        tags: ["chemistry", "catalysis", "table-reading"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Experimental design",
        subskill: "variables",
        difficulty: "Easy",
        stem: "Which variable was deliberately changed between the powdered and coarse MnO₂ trials in Experiment 1?",
        choices: [
          "Catalyst particle size (surface area)",
          "Initial H₂O₂ volume and concentration",
          "Total mass of MnO₂ added to the flask",
          "Water-bath temperature during decomposition"
        ],
        correctAnswer: 0,
        hint: "Identify what differed between the two 0.50 g MnO₂ treatments in Experiment 1.",
        explanation: "Both treatments used 0.50 g of MnO₂ in 20.0 mL of 1.4% H₂O₂ at 22°C, varying only particle diameter (<0.05 mm powder vs. 2–3 mm coarse pellets).",
        solutionSteps: ["Compare the two MnO₂ treatments: identical 0.50 g mass, identical H₂O₂, identical 22°C temperature.", "Identify particle size (powder vs. coarse pellets) as the manipulated variable."],
        distractorRationales: [
          { index: 1, reason: "Every trial used 20.0 mL of 1.4% H₂O₂." },
          { index: 2, reason: "Both treatments received the same 0.50 g mass of MnO₂." },
          { index: 3, reason: "Temperature was held at 22°C throughout all runs." }
        ],
        strategy: "Check which factor actually changed across the named experimental comparison.",
        trap: "Confusing catalyst mass (held at 0.50 g) with catalyst particle size.",
        principles: ["Dividing a fixed mass of solid catalyst into smaller particles increases exposed surface area."],
        estimatedSeconds: 35,
        tags: ["chemistry", "catalysis", "variables"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "interpolation",
        difficulty: "Medium",
        stem: "Assuming linear O₂ collection between adjacent time points in Experiment 1, approximately how long did it take the coarse MnO₂ treatment to collect the same volume of O₂ that powdered MnO₂ reached in 20 seconds?",
        choices: ["40 seconds", "50 seconds", "60 seconds", "80 seconds"],
        correctAnswer: 2,
        hint: "First read powdered MnO₂'s volume at 20 s (52 mL), then find the time at which coarse MnO₂ reaches 52 mL.",
        explanation: "Powdered MnO₂ collects 52 mL by 20 seconds. Scanning the coarse MnO₂ column shows that it reaches 52 mL at exactly 60 seconds — three times as long.",
        solutionSteps: ["Read powdered MnO₂ at 20 s: 52 mL.", "Locate 52 mL in the coarse MnO₂ column: 60 s."],
        distractorRationales: [
          { index: 0, reason: "At 40 s, coarse MnO₂ has collected only 36 mL, still 16 mL short of 52 mL." },
          { index: 1, reason: "At 50 s, linear interpolation gives 44 mL for coarse MnO₂, still below 52 mL." },
          { index: 3, reason: "At 80 s, coarse MnO₂ has already reached 66 mL." }
        ],
        strategy: "Carry the exact numerical output from the first series into the second series column to read its matching time.",
        trap: "Comparing volumes at the same time instead of matching times for the same volume.",
        principles: ["Rate comparisons can be expressed either as output at fixed time or time to reach fixed output."],
        estimatedSeconds: 50,
        tags: ["chemistry", "catalysis", "interpolation"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "limitations",
        difficulty: "Medium",
        stem: "A student argues from Experiment 1 that powdered MnO₂ accelerates H₂O₂ decomposition faster than platinum metal does at 40°C. Which limitation of the study directly prevents drawing that conclusion?",
        choices: [
          "Experiment 1 measured gas volumes every 20 seconds rather than every 5 seconds.",
          "The experiments tested only MnO₂ at 22°C, never testing platinum or 40°C.",
          "Experiment 2 lost 0.02 g of catalyst powder across four filtration cycles.",
          "The catalyst-free control produced 0 mL of O₂ over 80 seconds."
        ],
        correctAnswer: 1,
        hint: "Compare the catalyst and temperature named in the student's claim against the conditions actually tested.",
        explanation: "The passage notes that all trials ran at 22°C with MnO₂ alone; neither platinum nor 40°C was tested, so the data cannot compare MnO₂ with platinum or establish rates at 40°C.",
        solutionSteps: ["List what the claim introduces: platinum catalyst and 40°C temperature.", "Check the study scope: only MnO₂ at 22°C was tested."],
        distractorRationales: [
          { index: 0, reason: "Sampling interval affects time resolution on MnO₂, not comparisons with an untested catalyst or temperature." },
          { index: 2, reason: "Minor filtration handling loss in Experiment 2 has no bearing on an untested platinum comparison." },
          { index: 3, reason: "The catalyst-free control confirms uncatalyzed decay is negligible at 22°C; it does not address platinum." }
        ],
        strategy: "Match every novel material or condition in a claim against the experimental scope.",
        trap: "Focusing on a minor measurement detail instead of the completely untested catalyst and temperature.",
        principles: ["Experimental data cannot directly rank untested catalysts or untested temperatures."],
        estimatedSeconds: 50,
        tags: ["chemistry", "catalysis", "limitations"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "replication",
        difficulty: "Hard",
        stem: "In Experiment 2, the 20-second O₂ output remained steady (51–53 mL) across Runs 1–4 even though recovered dry MnO₂ mass declined slightly from 0.50 g to 0.48 g. Which interpretation best accounts for both observations together?",
        choices: [
          "MnO₂ acted as a reusable catalyst, with the 0.02 g drop reflecting minor handling loss during filtering.",
          "MnO₂ was stoichiometrically consumed as a reactant, which explains why O₂ output dropped by half between Run 1 and Run 4.",
          "The 0.02 g mass drop proves H₂O₂ dissolved the glass flask walls during Runs 2–4.",
          "Each reuse run produced less total O₂ at completion because reusing a catalyst permanently lowers the 100 mL stoichiometric ceiling."
        ],
        correctAnswer: 0,
        hint: "Compare the tiny 4% mass drop across four filtrations with the nearly constant 20-second O₂ rate (~52 mL every run).",
        explanation: "If MnO₂ were consumed stoichiometrically across four full runs (producing ~400 mL total O₂), its mass and activity would plummet. Instead, 20-second catalytic output stayed within 51–53 mL across all four runs while losing only ~0.005–0.01 g per filtration/rinse cycle — consistent with a reusable catalyst undergoing minor mechanical handling loss.",
        solutionSteps: ["Check Experiment 2 activity: 52, 51, 53, 52 mL at 20 s — essentially unchanged catalytic performance across four reuses.", "Check recovered mass: 0.50 -> 0.49 -> 0.49 -> 0.48 g (only 0.02 g lost over four filter-rinse-dry cycles).", "Match both patterns to reusable catalysis plus slight mechanical transfer loss during recovery."],
        distractorRationales: [
          { index: 1, reason: "O₂ output did not drop by half; it stayed at 51–53 mL across all four runs." },
          { index: 2, reason: "Nothing in the data indicates glass dissolution, which would not reduce recovered MnO₂ mass anyway." },
          { index: 3, reason: "A catalyst changes reaction rate, not the stoichiometric 100 mL yield set by the fresh 20.0 mL H₂O₂ portion." }
        ],
        strategy: "Weigh both columns of the reuse table together and remember that filtering fine powder always risks trace transfer loss.",
        trap: "Treating a 0.02 g handling loss across four filtrations as proof that the catalyst was chemically consumed.",
        principles: ["A catalyst is not chemically consumed by the reaction it speeds, though physical recovery procedures can lose trace solid.", "A catalyst alters reaction rate without altering the stoichiometric product yield."],
        estimatedSeconds: 85,
        tags: ["chemistry", "catalysis", "replication", "reusability"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "claims and evidence",
        difficulty: "Hard",
        stem: "A student notes that between 60 s and 80 s in Experiment 1, coarse MnO₂ generated 14 mL of O₂ whereas powdered MnO₂ generated only 2 mL. The student concludes that coarse MnO₂ becomes the faster catalyst after 60 seconds and will eventually yield more total O₂ than powdered MnO₂. Which evaluation is best supported by the passage and data?",
        choices: [
          "Incorrect: powdered MnO₂ slowed because 98% of the H₂O₂ had already decomposed, and both share a 100 mL ceiling.",
          "The first part is correct (coarse MnO₂ is faster after 60 s), and coarse MnO₂ will eventually produce 132 mL of O₂.",
          "The conclusion is incorrect because powdered MnO₂ stopped working after 60 s due to complete consumption of the 0.50 g catalyst.",
          "The conclusion is correct because coarse MnO₂'s curve has a steeper slope than powdered MnO₂'s curve at 70 s."
        ],
        correctAnswer: 0,
        hint: "Check how close powdered MnO₂ was to the 100 mL theoretical ceiling at 60 s (98 mL) versus how much H₂O₂ remained in the coarse flask (only 52 mL evolved).",
        explanation: "At 60 seconds, powdered MnO₂ had already decomposed 98 mL out of the 100 mL ceiling, leaving only 2% of the H₂O₂ reactant remaining. Coarse MnO₂ still had 48% of its reactant left at 60 s, which is why it evolved 14 mL from 60–80 s — not because coarse pellets are intrinsically faster or can exceed the 100 mL ceiling.",
        solutionSteps: ["Compare cumulative O₂ at 60 s against the 100 mL theoretical ceiling: powdered is at 98 mL (2 mL left), coarse is at 52 mL (48 mL left).", "Explain why powdered evolved only 2 mL during 60–80 s: reactant depletion, not catalyst failure.", "Confirm both flasks started with identical 20.0 mL of 1.4% H₂O₂, fixing both final yields at 100 mL."],
        distractorRationales: [
          { index: 1, reason: "Both flasks start with 20.0 mL of 1.4% H₂O₂ and cannot exceed the 100 mL stoichiometric yield." },
          { index: 2, reason: "Experiment 2 proves the powdered MnO₂ was not consumed and immediately gave 51–53 mL/20 s with fresh H₂O₂." },
          { index: 3, reason: "Comparing slopes when one flask has 2% reactant left and the other has 48% left confuses reactant depletion with intrinsic catalyst speed." }
        ],
        strategy: "Always check how much reactant remains relative to the stoichiometric ceiling before comparing late-stage reaction rates.",
        trap: "Comparing late-time slopes after the faster reaction has already nearly exhausted its reactant.",
        principles: ["Reaction rates fall toward zero as limiting reactant approaches depletion.", "Changing a catalyst's surface area changes how rapidly equilibrium/completion is reached, not the final stoichiometric yield."],
        estimatedSeconds: 90,
        tags: ["chemistry", "catalysis", "claims-and-evidence", "stoichiometry"]
      }
    ]
  },
  {
    id: "act-science-p020",
    type: "research-summaries",
    title: "Coastal Aquifer Salinity and Groundwater Pumping",
    intro: "The coastal aquifer, monitoring wells, and salinity measurements below are invented for this practice set.",
    content: `Hydrologists monitored saltwater intrusion into a coastal freshwater sand aquifer supplying a town. Because denser seawater pushes inland beneath lighter fresh groundwater, a sloped saltwater wedge forms near the coast (Figure 1, left). Municipal supply Well P sits 1.5 km inland, Monitoring Well M sits 1.0 km inland, and Barrier Recharge Well B sits 0.4 km inland. The freshwater-saltwater interface position is defined as the maximum inland distance (in km from the coastline) where chloride concentration exceeds 250 mg/L (the drinking-water threshold).

Study 1
Over five years, hydrologists recorded the interface's inland distance across five steady municipal pumping rates at Well P during dry-season months (low rainfall recharge) and wet-season months (high rainfall recharge), with Barrier Well B inactive (Figure 1, right). Each entry is the mean of four monthly surveys; replicate surveys at a fixed rate differed by at most ±0.03 km.

| Pumping rate at Well P (ML/day) | Dry-season interface distance (km) | Wet-season interface distance (km) |
| --- | --- | --- |
| 0 | 0.30 | 0.20 |
| 2 | 0.55 | 0.35 |
| 4 | 0.85 | 0.55 |
| 6 | 1.25 | 0.80 |
| 8 | 1.75 | 1.10 |

Study 2
During a dry season with Well P pumping steadily at 6 ML/day, hydrologists tested injecting treated fresh water into Barrier Well B (0.4 km inland) at three rates to build a freshwater pressure ridge against the seawater wedge.

| Barrier injection rate at Well B (ML/day) | Dry-season interface distance (km) | Chloride at Monitoring Well M (mg/L) |
| --- | --- | --- |
| 0.0 | 1.25 | 410 |
| 1.0 | 0.95 | 190 |
| 2.0 | 0.70 | 85 |

The sand aquifer rests on impermeable clay 40 m below sea level. Neither study tested multi-year drought trends or sea-level rise.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 340">
<g fill="none" stroke="currentColor" stroke-width="1.6">
<path d="M20 135 H70 L85 120 H255"/>
<path d="M20 245 H255"/>
<path d="M20 135 V245"/>
<path d="M70 135 Q120 195 205 245" stroke-width="2.2" stroke-dasharray="6 4"/>
<path d="M70 135 L85 120"/>
<path d="M118 120 V198 M175 120 V218 M232 120 V198" stroke-width="2"/>
<path d="M113 198 H123 M170 218 H180 M227 198 H237"/>
</g>
<g fill="currentColor" fill-opacity="0.14">
<path d="M20 135 H70 Q120 195 205 245 H20 Z"/>
</g>
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M325 55 V255 H535"/>
<path d="M325 205 H535 M325 155 H535 M325 105 H535 M325 55 H535" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M325 255 V261 M375 255 V261 M425 255 V261 M475 255 V261 M525 255 V261"/>
<polyline points="325,225 375,200 425,170 475,130 525,80" stroke-width="2.5"/>
<polyline points="325,235 375,220 425,200 475,175 525,145" stroke-width="2.5" stroke-dasharray="8 5"/>
</g>
<g fill="currentColor">
<circle cx="325" cy="225" r="3.5"/><circle cx="375" cy="200" r="3.5"/><circle cx="425" cy="170" r="3.5"/><circle cx="475" cy="130" r="3.5"/><circle cx="525" cy="80" r="3.5"/>
<rect x="321.5" y="231.5" width="7" height="7"/><rect x="371.5" y="216.5" width="7" height="7"/><rect x="421.5" y="196.5" width="7" height="7"/><rect x="471.5" y="171.5" width="7" height="7"/><rect x="521.5" y="141.5" width="7" height="7"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="11.5">
<text x="290" y="22" text-anchor="middle" font-size="13">Figure 1. Coastal Aquifer Cross-Section (left) and Study 1 Intrusion Distance (right)</text>
<text x="45" y="128" text-anchor="middle">Ocean</text>
<text x="82" y="222" text-anchor="middle">Saltwater</text><text x="82" y="236" text-anchor="middle">wedge</text>
<text x="175" y="160" text-anchor="middle">Freshwater</text>
<text x="118" y="110" text-anchor="middle">B</text><text x="175" y="110" text-anchor="middle">M</text><text x="232" y="110" text-anchor="middle">P</text>
<text x="138" y="262" text-anchor="middle">Impermeable clay (40 m depth)</text>
<text x="314" y="259" text-anchor="end">0.0</text><text x="314" y="209" text-anchor="end">0.5</text><text x="314" y="159" text-anchor="end">1.0</text><text x="314" y="109" text-anchor="end">1.5</text><text x="314" y="59" text-anchor="end">2.0</text>
<text x="276" y="155" transform="rotate(-90 276 155)" text-anchor="middle">Interface inland distance (km)</text>
<text x="325" y="278" text-anchor="middle">0</text><text x="375" y="278" text-anchor="middle">2</text><text x="425" y="278" text-anchor="middle">4</text><text x="475" y="278" text-anchor="middle">6</text><text x="525" y="278" text-anchor="middle">8</text>
<text x="425" y="298" text-anchor="middle">Pumping rate at Well P (ML/day)</text>
<text x="295" y="324">Solid, circles: Dry season</text><text x="452" y="324">Dashed: Wet</text>
</g></svg>`,
      alt: "Figure 1 has two panels. Left: cross-section of a coastal sand aquifer over impermeable clay at 40 m depth, showing ocean water pushing an inland saltwater wedge beneath a freshwater lens, with Barrier Well B (0.4 km inland), Monitoring Well M (1.0 km inland), and Pumping Well P (1.5 km inland). Right: line graph of inland saltwater-interface distance vs. pumping rate from 0 to 8 ML/day. Dry season (solid, circles) rises nonlinearly from 0.30 to 0.55, 0.85, 1.25, and 1.75 km; wet season (dashed, squares) rises from 0.20 to 0.35, 0.55, 0.80, and 1.10 km.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "diagrams",
        difficulty: "Easy",
        stem: "According to Figure 1 and the passage, which list orders the three wells from closest to the ocean to farthest inland?",
        choices: [
          "Well P, Well M, Well B",
          "Well M, Well B, Well P",
          "Well B, Well M, Well P",
          "Well B, Well P, Well M"
        ],
        correctAnswer: 2,
        hint: "Read the well labels from left to right starting at the ocean in Figure 1, and confirm their kilometer distances in paragraph 1.",
        explanation: "Moving inland from the ocean on the left of Figure 1 encounters Barrier Well B (0.4 km), Monitoring Well M (1.0 km), and Pumping Well P (1.5 km).",
        solutionSteps: ["Locate the ocean on the left of Figure 1.", "Read well labels moving right (inland): B (0.4 km), M (1.0 km), P (1.5 km)."],
        distractorRationales: [
          { index: 0, reason: "This reverses the order from farthest inland to closest to the coast." },
          { index: 1, reason: "Monitoring Well M (1.0 km) sits farther inland than Barrier Well B (0.4 km)." },
          { index: 3, reason: "Pumping Well P (1.5 km) sits farther inland than Monitoring Well M (1.0 km)." }
        ],
        strategy: "Orient the cross-section relative to the coastline before listing features in spatial order.",
        trap: "Reversing coast-to-inland order when reading labels rapidly.",
        principles: ["Cross-sectional schematics depict relative horizontal positions and subsurface strata."],
        estimatedSeconds: 35,
        tags: ["earth-space-science", "hydrology", "diagrams"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Translate data",
        subskill: "graph to text",
        difficulty: "Medium",
        stem: "Which description accurately captures both curves in the right panel of Figure 1 as municipal pumping increases from 0 to 8 ML/day?",
        choices: [
          "Both curves climb at an accelerating rate per 2 ML/day increment, and the dry-minus-wet gap widens steadily with pumping rate.",
          "Both curves climb at a constant linear rate, keeping the dry-minus-wet gap fixed at 0.10 km across all pumping rates.",
          "The dry-season curve climbs linearly while the wet-season curve levels off above 4 ML/day.",
          "Both curves decline as pumping rises because removing freshwater lowers pressure in the saltwater wedge."
        ],
        correctAnswer: 0,
        hint: "Check successive 2 ML/day increases down each column AND subtract wet from dry at 0, 2, 4, 6, and 8 ML/day.",
        explanation: "Dry-season increments grow (+0.25, +0.30, +0.40, +0.50 km) and wet-season increments grow (+0.15, +0.20, +0.25, +0.30 km), while the dry-minus-wet gap widens from 0.10 to 0.20, 0.30, 0.45, and 0.65 km.",
        solutionSteps: ["Check successive dry-season steps: 0.25, 0.30, 0.40, 0.50 km (accelerating).", "Check successive wet-season steps: 0.15, 0.20, 0.25, 0.30 km (accelerating).", "Check dry minus wet: 0.10 -> 0.20 -> 0.30 -> 0.45 -> 0.65 km (widening)."],
        distractorRationales: [
          { index: 1, reason: "Neither curve is linear, and the gap grows from 0.10 km to 0.65 km rather than staying at 0.10 km." },
          { index: 2, reason: "Both curves curve upward (accelerate), and the wet-season curve rises even faster from 6 to 8 ML/day (+0.30 km)." },
          { index: 3, reason: "Removing freshwater lowers freshwater pressure and pulls the denser saltwater wedge farther inland, making both curves rise." }
        ],
        strategy: "Check both individual curve curvature (successive differences) and between-curve separation before choosing a summary.",
        trap: "Mistaking smoothly curving upward plots for straight lines with constant separation.",
        principles: ["Increasing successive increments over equal input steps indicate upward curvature."],
        estimatedSeconds: 60,
        tags: ["earth-space-science", "hydrology", "graph-to-text"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Evaluate methods",
        subskill: "precision",
        difficulty: "Medium",
        stem: "In Study 1, replicate monthly surveys at any fixed pumping rate differed by at most ±0.03 km. At 2 ML/day, how does the observed dry-versus-wet seasonal separation compare with that survey uncertainty?",
        choices: [
          "The 0.20 km seasonal separation is more than three times the maximum possible combined uncertainty (±0.06 km), supporting a genuine seasonal difference.",
          "The 0.20 km seasonal separation falls inside the ±0.03 km survey uncertainty, so the two seasons cannot be distinguished.",
          "The seasonal separation at 2 ML/day is 0.55 km, which is smaller than the ±0.03 km uncertainty.",
          "Survey uncertainty applies only when Barrier Well B is injecting fresh water in Study 2."
        ],
        correctAnswer: 0,
        hint: "Compare the difference between 0.55 km and 0.35 km against the ±0.03 km bound on each mean.",
        explanation: "At 2 ML/day, the dry-season mean (0.55 km, range at most 0.52–0.58) and wet-season mean (0.35 km, range at most 0.32–0.38) are separated by 0.20 km — far larger than the ±0.03 km spread around each value (combined worst-case shift 0.06 km).",
        solutionSteps: ["Compute the seasonal gap at 2 ML/day: 0.55 − 0.35 = 0.20 km.", "Compare 0.20 km with worst-case opposite survey shifts (0.03 + 0.03 = 0.06 km): 0.20 > 3 × 0.06.", "Conclude the observed seasonal gap clearly exceeds measurement variation."],
        distractorRationales: [
          { index: 1, reason: "0.20 km is much larger than ±0.03 km (or even ±0.06 km), so the ranges do not overlap." },
          { index: 2, reason: "0.55 km is the dry-season distance itself, not the difference, and 0.55 km is larger than 0.03 km." },
          { index: 3, reason: "The passage explicitly reports the ±0.03 km replicate spread for Study 1's monthly surveys." }
        ],
        strategy: "Compare the size of the treatment difference against the worst-case overlap of replicate uncertainty bounds.",
        trap: "Confusing a single reading (0.55 km) with the difference (0.20 km), or miscomparing decimals (0.20 vs. 0.03).",
        principles: ["A treatment effect that greatly exceeds replicate uncertainty is unlikely to be a measurement artifact."],
        estimatedSeconds: 55,
        tags: ["earth-space-science", "hydrology", "precision"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Draw conclusions",
        subskill: "generalization",
        difficulty: "Medium",
        stem: "Based on Study 1 alone (with Barrier Well B inactive), at which listed pumping rate would saltwater (chloride > 250 mg/L) first reach municipal supply Well P (1.5 km inland)?",
        choices: [
          "At 6 ML/day during the dry season only",
          "At 8 ML/day during the dry season only",
          "At 8 ML/day during both the dry and wet seasons",
          "At 4 ML/day during the dry season and 6 ML/day during the wet season"
        ],
        correctAnswer: 1,
        hint: "Compare every interface distance in Study 1 against Well P's 1.5 km inland position.",
        explanation: "Well P sits 1.5 km inland. In Study 1, the only condition where the interface distance exceeds 1.5 km is 8 ML/day in the dry season (1.75 km). At 6 ML/day dry (1.25 km) and 8 ML/day wet (1.10 km), the interface has passed Well M (1.0 km) but has not reached Well P (1.5 km).",
        solutionSteps: ["Locate Well P's inland distance: 1.5 km.", "Check all rows of Study 1 for distances >= 1.5 km: only 8 ML/day dry season (1.75 km) reaches Well P.", "Confirm 8 ML/day wet season stops at 1.10 km, still seaward of Well P."],
        distractorRationales: [
          { index: 0, reason: "At 6 ML/day dry season, the interface reaches 1.25 km — passing Well M (1.0 km) but stopping 0.25 km short of Well P." },
          { index: 2, reason: "In the wet season at 8 ML/day, the interface reaches only 1.10 km, short of Well P's 1.5 km location." },
          { index: 3, reason: "Both 0.85 km and 0.80 km stay seaward of both Well M and Well P." }
        ],
        strategy: "Map the spatial threshold (1.5 km for Well P vs. 1.0 km for Well M) directly onto both columns of the table.",
        trap: "Using Monitoring Well M's 1.0 km position instead of Pumping Well P's 1.5 km position.",
        principles: ["Physical distance thresholds determine which infrastructure locations are impacted by a migrating boundary."],
        estimatedSeconds: 55,
        tags: ["earth-space-science", "hydrology", "generalization"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "model evaluation",
        difficulty: "Hard",
        stem: "A municipal planner proposes a simple net-withdrawal model: injecting fresh water at Barrier Well B affects the dry-season interface strictly by subtracting from Well P's pumping rate (so pumping 6 ML/day at P while injecting 2 ML/day at B should match pumping 6 − 2 = 4 ML/day at P with no barrier injection). Do Studies 1 and 2 together support this model?",
        choices: [
          "No: 6 ML/day pumping with 2.0 ML/day injection holds the wedge at 0.70 km, farther seaward than 4 ML/day alone (0.85 km).",
          "Yes: both 6 ML/day with 2.0 ML/day injection and 4 ML/day without injection produce an interface distance of exactly 0.85 km.",
          "No: 6 ML/day pumping with 2.0 ML/day injection leaves the interface at 1.25 km, proving barrier injection has zero effect.",
          "Yes: injecting 1.0 ML/day at Well B moves the interface to 0.95 km, which matches 5 ML/day pumping in the wet season."
        ],
        correctAnswer: 0,
        hint: "Compare Study 2 (P = 6, B = 2.0 -> 0.70 km) directly against Study 1 dry season (P = 4, B = 0 -> 0.85 km).",
        explanation: "The simple net-withdrawal model predicts that P = 6 ML/day minus B = 2.0 ML/day (net 4 ML/day) should match Study 1's dry-season 4 ML/day entry of 0.85 km. Instead, Study 2 achieves 0.70 km — 0.15 km better (farther seaward), because injecting fresh water right near the coast at 0.4 km builds a localized pressure ridge more efficiently than reducing withdrawal 1.5 km inland.",
        solutionSteps: ["Compute the model's equivalent Study 1 pumping rate: 6 − 2 = 4 ML/day in dry season.", "Read Study 1's dry-season distance at 4 ML/day: 0.85 km.", "Read Study 2's dry-season distance at P = 6, B = 2.0: 0.70 km.", "Compare 0.70 km vs. 0.85 km: barrier injection outperforms simple net-withdrawal subtraction by 0.15 km, refuting the model."],
        distractorRationales: [
          { index: 1, reason: "Study 2 gives 0.70 km, not 0.85 km, exceeding the ±0.03 km survey uncertainty by a wide margin." },
          { index: 2, reason: "1.25 km is the 0.0 ML/day injection baseline; 2.0 ML/day injection pushed the wedge back by 0.55 km to 0.70 km." },
          { index: 3, reason: "Study 2 was conducted during the dry season, not the wet season, and comparing dry Study 2 to wet Study 1 mixes seasons." }
        ],
        strategy: "Compute the model's exact prediction from Study 1 and compare it directly against the observed Study 2 outcome in the same season.",
        trap: "Comparing dry-season Study 2 against wet-season Study 1, or overlooking the 0.15 km gap between 0.70 and 0.85 km.",
        principles: ["Spatial placement of water injection near a boundary can outperform an equal net volume adjustment farther inland."],
        estimatedSeconds: 90,
        tags: ["earth-space-science", "hydrology", "model-evaluation", "cross-experiment"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "follow-up study",
        difficulty: "Hard",
        stem: "Suppose the town must expand dry-season pumping at Well P to 8 ML/day while keeping chloride at Monitoring Well M (1.0 km inland) below the 250 mg/L drinking-water limit. Which follow-up study best determines the minimum barrier injection rate needed at Well B?",
        choices: [
          "In dry season at 8 ML/day Well P pumping, test stepped Well B injection rates until interface distance stays below 1.0 km.",
          "During a wet season with Well P held at 6 ML/day, test injection rates of 0.0 to 2.0 ML/day at Well B and extrapolate linearly to dry-season 8 ML/day.",
          "Shut off Well P completely during the dry season while injecting 4.0 ML/day into Well B to find how close to 0.0 km the wedge can be pushed.",
          "Drill a deeper well into the impermeable clay layer 50 m below sea level and compare its chloride reading with Well M."
        ],
        correctAnswer: 0,
        hint: "Match the exact operating condition (dry season, Well P = 8 ML/day), vary the control lever (Well B injection rate), and monitor the exact compliance criterion (< 1.0 km / < 250 mg/L at Well M).",
        explanation: "Because Study 1 shows intrusion accelerates nonlinearly between 6 and 8 ML/day (jumping from 1.25 to 1.75 km), finding the safe barrier injection threshold requires testing stepped Well B injection rates directly under dry-season 8 ML/day pumping while checking when the interface retreats seaward of Well M (1.0 km) and chloride drops below 250 mg/L.",
        solutionSteps: ["Fix the target demand and worst-case season: Well P = 8 ML/day in dry season.", "Vary Well B injection across stepped rates above Study 2's 2.0 ML/day ceiling.", "Track both interface distance (< 1.0 km) and Well M chloride (< 250 mg/L) to identify the minimum effective rate."],
        distractorRationales: [
          { index: 1, reason: "Testing in the wet season at 6 ML/day and extrapolating linearly ignores both seasonal recharge differences and Study 1's nonlinear curvature." },
          { index: 2, reason: "Shutting off Well P never tests whether Well B can hold back the saltwater wedge under the required 8 ML/day pumping load." },
          { index: 3, reason: "The clay layer is impermeable and lies beneath the sand aquifer; drilling into clay does not test barrier injection rates." }
        ],
        strategy: "Fix the target stress condition, systematically vary the management intervention, and measure the exact pass/fail criterion.",
        trap: "Extrapolating linearly from a milder season and lower pumping rate when Study 1 already proved the system is nonlinear.",
        principles: ["Threshold engineering requirements in nonlinear systems should be tested directly under target stress conditions."],
        estimatedSeconds: 85,
        tags: ["earth-space-science", "hydrology", "follow-up-study", "design-constraints"]
      }
    ]
  }
];
