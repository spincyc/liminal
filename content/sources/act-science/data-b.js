"use strict";

// Original, fixed Data Representation passage sets (p015–p016).
// All numerical measurements below are invented for practice.
module.exports = [
  {
    id: "act-science-p015",
    type: "data-representation",
    title: "Atmospheric Pressure, Boiling Point, and Elevation",
    intro: "All elevation stations and boiling-point measurements in this passage are invented for this practice set.",
    content: `Atmospheric scientists measured ambient air pressure and the normal boiling points of two pure liquids — water and ethanol — at five mountain stations spanning 0 km (sea level) to 4.0 km in elevation. A liquid boils when its vapor pressure equals the surrounding ambient air pressure. Because ambient air pressure decreases with elevation, both liquids boil at lower temperatures at higher stations.

Each station used identical open glass flasks, calibrated digital thermometers, and pure laboratory-grade samples. Table 1 reports the mean of five readings at each station; Figure 1 plots the boiling points of both liquids against elevation. Assume linear variation between adjacent elevation entries for intermediate estimates.

| Elevation (km) | Ambient pressure (kPa) | Water boiling point (°C) | Ethanol boiling point (°C) |
| --- | --- | --- | --- |
| 0.0 | 101 | 100.0 | 78.4 |
| 1.0 | 90 | 96.7 | 75.3 |
| 2.0 | 80 | 93.4 | 72.1 |
| 3.0 | 70 | 90.0 | 68.8 |
| 4.0 | 62 | 86.7 | 65.5 |

Boiling a food such as dried beans requires holding the cooking water at or above 92.0°C in an open pot. A sealed pressure cooker raises the internal pressure above ambient pressure so that water can boil above 100.0°C even at high elevation. The stations did not measure freezing points or dissolved-salt effects.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 365">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M75 40 V290 H525"/>
<path d="M75 240 H525 M75 190 H525 M75 140 H525 M75 90 H525 M75 40 H525" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M90 290 V296 M195 290 V296 M300 290 V296 M405 290 V296 M510 290 V296"/>
<polyline points="90,90 195,106.5 300,123 405,140 510,156.5" stroke-width="2.5"/>
<polyline points="90,198 195,213.5 300,229.5 405,246 510,262.5" stroke-width="2.5" stroke-dasharray="8 5"/>
</g>
<g fill="currentColor">
<circle cx="90" cy="90" r="3.5"/><circle cx="195" cy="106.5" r="3.5"/><circle cx="300" cy="123" r="3.5"/><circle cx="405" cy="140" r="3.5"/><circle cx="510" cy="156.5" r="3.5"/>
<rect x="86.5" y="194.5" width="7" height="7"/><rect x="191.5" y="210" width="7" height="7"/><rect x="296.5" y="226" width="7" height="7"/><rect x="401.5" y="242.5" width="7" height="7"/><rect x="506.5" y="259" width="7" height="7"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="300" y="20" text-anchor="middle">Figure 1. Liquid Boiling Points vs. Station Elevation</text>
<text x="62" y="294" text-anchor="end">60</text><text x="62" y="244" text-anchor="end">70</text><text x="62" y="194" text-anchor="end">80</text><text x="62" y="144" text-anchor="end">90</text><text x="62" y="94" text-anchor="end">100</text><text x="62" y="44" text-anchor="end">110</text>
<text x="18" y="165" transform="rotate(-90 18 165)" text-anchor="middle">Boiling point (°C)</text>
<text x="90" y="313" text-anchor="middle">0.0</text><text x="195" y="313" text-anchor="middle">1.0</text><text x="300" y="313" text-anchor="middle">2.0</text><text x="405" y="313" text-anchor="middle">3.0</text><text x="510" y="313" text-anchor="middle">4.0</text>
<text x="300" y="335" text-anchor="middle">Elevation (km)</text>
<text x="125" y="357">Solid, circles: Pure water</text><text x="340" y="357">Dashed, squares: Pure ethanol</text>
</g></svg>`,
      alt: "Figure 1 is a line graph of boiling point in degrees Celsius against elevation from 0.0 to 4.0 km. Pure water (solid line, circles) drops nearly linearly from 100.0°C at 0.0 km to 96.7 (1.0 km), 93.4 (2.0 km), 90.0 (3.0 km), and 86.7°C (4.0 km). Pure ethanol (dashed line, squares) drops in parallel from 78.4°C at 0.0 km to 75.3, 72.1, 68.8, and 65.5°C.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "graphs",
        difficulty: "Easy",
        stem: "According to Figure 1 and Table 1, what is the boiling point of pure ethanol at an elevation of 3.0 km?",
        choices: ["65.5°C", "68.8°C", "72.1°C", "90.0°C"],
        correctAnswer: 1,
        hint: "Follow the dashed square-marker line to 3.0 km on the horizontal axis and confirm in Table 1.",
        explanation: "At 3.0 km, the ethanol series sits at 68.8°C (just below the 70°C gridline in Figure 1 and listed in the 3.0 km row of Table 1).",
        solutionSteps: ["Locate 3.0 km on the elevation axis.", "Read the ethanol value on the dashed curve and confirm in Table 1: 68.8°C."],
        distractorRationales: [
          { index: 0, reason: "65.5°C is the boiling point of ethanol at 4.0 km, not 3.0 km." },
          { index: 2, reason: "72.1°C is the boiling point of ethanol at 2.0 km." },
          { index: 3, reason: "90.0°C is the boiling point of water at 3.0 km, on the solid line." }
        ],
        strategy: "Match both the horizontal coordinate and the curve legend before reading a figure.",
        trap: "Reading the water line directly above the ethanol point at the same elevation.",
        principles: ["Each curve represents a distinct substance plotted on shared axes."],
        estimatedSeconds: 35,
        tags: ["earth-space-science", "chemistry", "graph-reading"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "trends",
        difficulty: "Medium",
        stem: "As elevation increases from 0.0 km to 4.0 km in Table 1, how does the difference between water's boiling point and ethanol's boiling point behave?",
        choices: [
          "It narrows steadily from 21.6°C to 13.3°C across the four stations.",
          "It remains nearly constant between 21.2°C and 21.6°C at every station.",
          "It widens steadily from 13.3°C to 21.6°C as ambient pressure drops.",
          "It drops to zero near 4.0 km because both liquids approach 65°C."
        ],
        correctAnswer: 1,
        hint: "Subtract ethanol's boiling point from water's boiling point in each row of Table 1.",
        explanation: "The water-minus-ethanol differences are 100.0 − 78.4 = 21.6°C, 96.7 − 75.3 = 21.4°C, 93.4 − 72.1 = 21.3°C, 90.0 − 68.8 = 21.2°C, and 86.7 − 65.5 = 21.2°C — nearly constant throughout.",
        solutionSteps: ["Compute water minus ethanol at 0.0 km: 100.0 − 78.4 = 21.6°C.", "Compute the remaining rows: 21.4, 21.3, 21.2, and 21.2°C.", "Observe that the gap remains nearly constant between 21.2°C and 21.6°C."],
        distractorRationales: [
          { index: 0, reason: "13.3°C is the drop in water's boiling point from 0.0 to 4.0 km, not the gap between the two liquids." },
          { index: 2, reason: "The gap starts at 21.6°C and edges down slightly to 21.2°C rather than widening from 13.3°C." },
          { index: 3, reason: "At 4.0 km water still boils at 86.7°C while ethanol boils at 65.5°C, a 21.2°C separation." }
        ],
        strategy: "Compute within-row differences across the table rather than judging line spacing by eye alone.",
        trap: "Confusing one liquid's vertical drop across the graph with the vertical gap between two curves.",
        principles: ["Parallel curves maintain a nearly constant vertical separation across their shared domain."],
        estimatedSeconds: 55,
        tags: ["earth-space-science", "chemistry", "trends"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "interpolation",
        difficulty: "Medium",
        stem: "Based on Table 1 and the stated linear assumption, what is the highest elevation (to the nearest 0.1 km) at which dried beans can still be boiled at or above 92.0°C in an open pot of pure water?",
        choices: ["2.0 km", "2.4 km", "2.6 km", "3.0 km"],
        correctAnswer: 1,
        hint: "Bracket 92.0°C between the water boiling points at 2.0 km and 3.0 km, then compute the fractional distance.",
        explanation: "Water boils at 93.4°C at 2.0 km and 90.0°C at 3.0 km — a drop of 3.4°C across 1.0 km. Dropping 1.4°C from 93.4°C to 92.0°C takes 1.4 / 3.4 ≈ 0.41 km, giving 2.0 + 0.41 ≈ 2.4 km.",
        solutionSteps: ["Locate the interval bracketing 92.0°C: 2.0 km (93.4°C) to 3.0 km (90.0°C).", "Find the drop needed from 93.4°C to 92.0°C: 1.4°C out of the 3.4°C interval drop.", "Compute 2.0 + (1.4 / 3.4) × 1.0 ≈ 2.41 km, or 2.4 km to the nearest tenth."],
        distractorRationales: [
          { index: 0, reason: "At 2.0 km water boils at 93.4°C, still 1.4°C above the 92.0°C cooking threshold." },
          { index: 2, reason: "2.6 km uses the distance from 90.0°C (2.0 / 3.4 ≈ 0.59) measured from the wrong endpoint." },
          { index: 3, reason: "At 3.0 km water boils at 90.0°C, which is 2.0°C below the required 92.0°C." }
        ],
        strategy: "Measure the target's distance from the lower-elevation endpoint as a fraction of the total interval drop.",
        trap: "Measuring the complementary fraction from the wrong end of a decreasing interval.",
        principles: ["Linear interpolation applies the same fractional step along both axes of an interval."],
        estimatedSeconds: 65,
        tags: ["earth-space-science", "interpolation", "boiling-point"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "comparison",
        difficulty: "Hard",
        stem: "Compare the average decrease in water's boiling point per 10 kPa drop in ambient pressure between 0.0 and 2.0 km with the corresponding rate between 2.0 and 4.0 km. Which statement accurately describes the two pressure-sensitivity rates?",
        choices: [
          "The drop per 10 kPa rises from about 3.1°C (0.0–2.0 km) to about 3.7°C (2.0–4.0 km).",
          "The drop per 10 kPa falls from about 3.7°C (0.0–2.0 km) to about 3.1°C (2.0–4.0 km) because air becomes thinner at higher elevations.",
          "The drop per 10 kPa stays exactly 3.3°C across both ranges because water's boiling point drops 3.3°C every kilometer.",
          "The drop per 10 kPa stays exactly 6.6°C across both ranges because pressure drops by 20 kPa over every 2.0 km."
        ],
        correctAnswer: 0,
        hint: "Compute ΔT / ΔP separately for 0.0–2.0 km (ΔP = 21 kPa) and 2.0–4.0 km (ΔP = 18 kPa), then scale each to 10 kPa.",
        explanation: "From 0.0 to 2.0 km, water's boiling point drops 100.0 − 93.4 = 6.6°C while pressure drops 101 − 80 = 21 kPa, giving (6.6 / 21) × 10 ≈ 3.14°C per 10 kPa. From 2.0 to 4.0 km, boiling point drops 93.4 − 86.7 = 6.7°C while pressure drops only 80 − 62 = 18 kPa, giving (6.7 / 18) × 10 ≈ 3.72°C per 10 kPa.",
        solutionSteps: ["For 0.0–2.0 km: ΔT = 6.6°C and ΔP = 101 − 80 = 21 kPa -> (6.6 / 21) × 10 ≈ 3.1°C per 10 kPa.", "For 2.0–4.0 km: ΔT = 6.7°C and ΔP = 80 − 62 = 18 kPa -> (6.7 / 18) × 10 ≈ 3.7°C per 10 kPa.", "Compare the two rates: sensitivity per 10 kPa increases at higher elevation (lower pressure)."],
        distractorRationales: [
          { index: 1, reason: "This reverses the two computed rates: dividing 6.7 by a smaller 18 kPa gives a larger sensitivity, not a smaller one." },
          { index: 2, reason: "3.3°C is the drop per 1.0 km of elevation, not per 10 kPa of pressure; pressure drops 21 kPa in the first 2 km but only 18 kPa in the next 2 km." },
          { index: 3, reason: "6.6°C is the total drop across 2.0 km (~20 kPa), not the rate per 10 kPa." }
        ],
        strategy: "Divide the actual temperature change by the actual pressure change in each range rather than assuming pressure scales linearly with elevation.",
        trap: "Substituting per-kilometer rates for per-kilopascal rates when pressure decreases nonlinearly with height.",
        principles: ["Atmospheric pressure falls more slowly per kilometer at higher elevations.", "A rate per unit of one variable must use that variable's actual interval in the denominator."],
        estimatedSeconds: 90,
        tags: ["earth-space-science", "chemistry", "rate-comparison", "pressure"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "model evaluation",
        difficulty: "Hard",
        stem: "At the 4.0 km station, a hiker uses a sealed pressure cooker whose weighted valve maintains an internal gauge pressure of 39 kPa above the local ambient air pressure. Using Table 1 and the boiling definition in the passage, what should water's boiling point inside the cooker be?",
        choices: [
          "About 86.7°C, because local elevation fixes water's boiling point regardless of container pressure.",
          "About 100.0°C, because 62 kPa ambient plus 39 kPa gauge restores total pressure to 101 kPa.",
          "Well above 100.0°C, because any sealed pressure cooker automatically exceeds sea-level atmospheric pressure.",
          "About 75.3°C, because 39 kPa is lower than every ambient pressure listed in Table 1."
        ],
        correctAnswer: 1,
        hint: "Find total pressure inside the cooker by adding gauge pressure (above ambient) to the ambient pressure at 4.0 km.",
        explanation: "At 4.0 km, ambient pressure is 62 kPa. A gauge pressure of 39 kPa above ambient yields a total internal pressure of 62 + 39 = 101 kPa. Because boiling depends on total surrounding pressure and Table 1 pairs 101 kPa with 100.0°C, water inside the cooker boils at about 100.0°C.",
        solutionSteps: ["Read ambient pressure at 4.0 km from Table 1: 62 kPa.", "Add the 39 kPa gauge pressure above ambient: 62 + 39 = 101 kPa total internal pressure.", "Match 101 kPa in Table 1 to water's boiling point: 100.0°C."],
        distractorRationales: [
          { index: 0, reason: "Elevation lowers boiling point only because it lowers ambient pressure; raising internal pressure directly raises the boiling point." },
          { index: 2, reason: "A cooker exceeds 100.0°C only when total internal pressure exceeds 101 kPa; here 62 + 39 kPa reaches exactly 101 kPa." },
          { index: 3, reason: "39 kPa is the excess pressure above ambient, not the total internal pressure, and 75.3°C is ethanol's boiling point at 1.0 km." }
        ],
        strategy: "Convert gauge pressure into total pressure before looking up the matching equilibrium condition in the table.",
        trap: "Treating '39 kPa above ambient' as absolute pressure or assuming every pressure cooker automatically exceeds 100°C at mountain elevation.",
        principles: ["Total pressure equals ambient pressure plus gauge pressure.", "Boiling occurs when vapor pressure equals the total pressure acting on the liquid surface."],
        estimatedSeconds: 85,
        tags: ["earth-space-science", "physics", "model-evaluation", "pressure"]
      }
    ]
  },
  {
    id: "act-science-p016",
    type: "data-representation",
    title: "Spectrophotometric Absorbance of Two Dye Solutions",
    intro: "Dyes X and Y and all absorbance readings below are invented for this practice set.",
    content: `Analytical chemists used a visible-light spectrophotometer to measure the absorbance of aqueous solutions of two synthetic dyes, Dye X (blue) and Dye Y (amber), held in identical 1.0 cm glass cuvettes at 22°C. A spectrophotometer passes a narrow band of light at a selected wavelength through a cuvette and reports absorbance (a dimensionless measure of light absorbed). Pure water in a matched cuvette served as the blank (absorbance = 0.00).

Table 1 lists the absorbance of a 2.0 mg/L solution of each dye across five wavelengths. Figure 1 plots absorbance against concentration for Dye X measured at 620 nm and Dye Y measured at 460 nm.

Table 1. Absorbance at 2.0 mg/L across wavelengths
| Wavelength (nm) | Dye X absorbance | Dye Y absorbance |
| --- | --- | --- |
| 420 | 0.04 | 0.26 |
| 460 | 0.06 | 0.40 |
| 520 | 0.14 | 0.18 |
| 580 | 0.36 | 0.04 |
| 620 | 0.48 | 0.02 |

Figure 1 calibration values (absorbance vs. concentration in mg/L):
- Dye X at 620 nm: 0.0 mg/L -> 0.00; 1.0 -> 0.24; 2.0 -> 0.48; 3.0 -> 0.72; 4.0 -> 0.96; 5.0 -> 1.12.
- Dye Y at 460 nm: 0.0 mg/L -> 0.00; 1.0 -> 0.20; 2.0 -> 0.40; 3.0 -> 0.60; 4.0 -> 0.80; 5.0 -> 0.95.

Under the Beer-Lambert model, absorbance A is proportional to concentration c (A = k·c for fixed path length) when solutions are sufficiently dilute, and total absorbance of a non-reacting mixture at a given wavelength equals the sum of each dye's individual absorbance at that wavelength. At higher concentrations, deviations from linearity often lower absorbance below the straight-line prediction.`,
    figure: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 365">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M75 40 V290 H525"/>
<path d="M75 248.3 H525 M75 206.7 H525 M75 165 H525 M75 123.3 H525 M75 81.7 H525 M75 40 H525" stroke-dasharray="2 5" stroke-opacity="0.35"/>
<path d="M80 290 V296 M168 290 V296 M256 290 V296 M344 290 V296 M432 290 V296 M520 290 V296"/>
<polyline points="80,290 168,240 256,190 344,140 432,90 520,56.7" stroke-width="2.5"/>
<polyline points="80,290 168,248.3 256,206.7 344,165 432,123.3 520,92.1" stroke-width="2.5" stroke-dasharray="8 5"/>
</g>
<g fill="currentColor">
<circle cx="80" cy="290" r="3.5"/><circle cx="168" cy="240" r="3.5"/><circle cx="256" cy="190" r="3.5"/><circle cx="344" cy="140" r="3.5"/><circle cx="432" cy="90" r="3.5"/><circle cx="520" cy="56.7" r="3.5"/>
<rect x="76.5" y="286.5" width="7" height="7"/><rect x="164.5" y="244.8" width="7" height="7"/><rect x="252.5" y="203.2" width="7" height="7"/><rect x="340.5" y="161.5" width="7" height="7"/><rect x="428.5" y="119.8" width="7" height="7"/><rect x="516.5" y="88.6" width="7" height="7"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="300" y="20" text-anchor="middle">Figure 1. Absorbance vs. Dye Concentration (1.0 cm Cuvette)</text>
<text x="62" y="294" text-anchor="end">0.0</text><text x="62" y="252" text-anchor="end">0.2</text><text x="62" y="211" text-anchor="end">0.4</text><text x="62" y="169" text-anchor="end">0.6</text><text x="62" y="127" text-anchor="end">0.8</text><text x="62" y="86" text-anchor="end">1.0</text><text x="62" y="44" text-anchor="end">1.2</text>
<text x="18" y="165" transform="rotate(-90 18 165)" text-anchor="middle">Absorbance (dimensionless)</text>
<text x="80" y="313" text-anchor="middle">0.0</text><text x="168" y="313" text-anchor="middle">1.0</text><text x="256" y="313" text-anchor="middle">2.0</text><text x="344" y="313" text-anchor="middle">3.0</text><text x="432" y="313" text-anchor="middle">4.0</text><text x="520" y="313" text-anchor="middle">5.0</text>
<text x="300" y="335" text-anchor="middle">Dye concentration (mg/L)</text>
<text x="95" y="357">Solid, circles: Dye X at 620 nm</text><text x="330" y="357">Dashed, squares: Dye Y at 460 nm</text>
</g></svg>`,
      alt: "Figure 1 is a calibration graph of absorbance against dye concentration from 0.0 to 5.0 mg/L. Dye X at 620 nm (solid line, circles) rises linearly through 0.00, 0.24, 0.48, 0.72, and 0.96 from 0.0 to 4.0 mg/L, then bends slightly lower to 1.12 at 5.0 mg/L. Dye Y at 460 nm (dashed line, squares) rises linearly through 0.00, 0.20, 0.40, 0.60, and 0.80 from 0.0 to 4.0 mg/L, then bends slightly lower to 0.95 at 5.0 mg/L.",
      notToScale: false,
    },
    questions: [
      {
        domain: "Interpretation of Data",
        skill: "Read data displays",
        subskill: "graphs",
        difficulty: "Easy",
        stem: "According to Figure 1, what absorbance is recorded for a 3.0 mg/L solution of Dye Y measured at 460 nm?",
        choices: ["0.40", "0.60", "0.72", "0.80"],
        correctAnswer: 1,
        hint: "Follow the dashed square-marker line for Dye Y to 3.0 mg/L on the horizontal axis.",
        explanation: "On Figure 1, the dashed Dye Y curve passes directly through 0.60 at 3.0 mg/L.",
        solutionSteps: ["Locate 3.0 mg/L on the horizontal axis.", "Read the vertical value on the dashed Dye Y curve: 0.60."],
        distractorRationales: [
          { index: 0, reason: "0.40 is Dye Y's absorbance at 2.0 mg/L, not 3.0 mg/L." },
          { index: 2, reason: "0.72 is Dye X's absorbance at 3.0 mg/L on the solid curve." },
          { index: 3, reason: "0.80 is Dye Y's absorbance at 4.0 mg/L." }
        ],
        strategy: "Identify the correct curve from the legend before reading across to the vertical axis.",
        trap: "Reading the solid Dye X point directly above Dye Y at the same concentration.",
        principles: ["A calibration curve links known concentrations to measured instrument responses."],
        estimatedSeconds: 35,
        tags: ["chemistry", "spectrophotometry", "graph-reading"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Translate data",
        subskill: "table to graph",
        difficulty: "Medium",
        stem: "If Table 1 were plotted with wavelength on the horizontal axis and absorbance on the vertical axis, how would the curves for 2.0 mg/L Dye X and Dye Y compare across 420–620 nm?",
        choices: [
          "Dye X would rise from 0.04 to 0.48 while Dye Y would peak at 460 nm and then decline to 0.02.",
          "Both dyes would rise continuously from 420 nm to 620 nm because concentration is held constant.",
          "Dye X would peak at 460 nm while Dye Y would rise continuously from 420 nm to 620 nm.",
          "Both dyes would intersect twice, once near 460 nm and a second time near 620 nm."
        ],
        correctAnswer: 0,
        hint: "Trace each column of Table 1 from 420 nm down to 620 nm separately.",
        explanation: "Across 420, 460, 520, 580, and 620 nm, Dye X climbs monotonically (0.04, 0.06, 0.14, 0.36, 0.48), whereas Dye Y rises from 0.26 to a peak of 0.40 at 460 nm and then falls (0.18, 0.04, 0.02).",
        solutionSteps: ["Track Dye X down Table 1: 0.04 -> 0.06 -> 0.14 -> 0.36 -> 0.48 (monotonically rising).", "Track Dye Y down Table 1: 0.26 -> 0.40 (peak at 460 nm) -> 0.18 -> 0.04 -> 0.02 (declining).", "Select the description matching both shapes."],
        distractorRationales: [
          { index: 1, reason: "Holding concentration constant does not make absorbance rise with wavelength; Dye Y drops after 460 nm." },
          { index: 2, reason: "This swaps Dye X and Dye Y across the entire spectrum." },
          { index: 3, reason: "The two columns cross only once, between 520 nm (0.14 vs. 0.18) and 580 nm (0.36 vs. 0.04)." }
        ],
        strategy: "Scan each column for maxima, minima, and crossovers before choosing a graphical description.",
        trap: "Swapping the two columns or assuming two curves that differ in slope cross more than once.",
        principles: ["Absorption spectra reflect how strongly each compound absorbs at each wavelength."],
        estimatedSeconds: 55,
        tags: ["chemistry", "spectrophotometry", "representations"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "interpolation",
        difficulty: "Medium",
        stem: "An unknown dilute solution containing only Dye X gives an absorbance of 0.60 at 620 nm in a 1.0 cm cuvette. Based on Figure 1, what is the concentration of Dye X?",
        choices: ["2.0 mg/L", "2.5 mg/L", "3.0 mg/L", "3.5 mg/L"],
        correctAnswer: 1,
        hint: "Find where 0.60 sits between Dye X's 2.0 mg/L (0.48) and 3.0 mg/L (0.72) calibration points.",
        explanation: "In the linear 0–4.0 mg/L region, Dye X rises by 0.24 per 1.0 mg/L (A = 0.24c). Setting 0.24c = 0.60 gives c = 0.60 / 0.24 = 2.5 mg/L, exactly halfway between 2.0 and 3.0 mg/L.",
        solutionSteps: ["Determine Dye X's linear slope from Figure 1: 0.48 / 2.0 = 0.24 absorbance units per mg/L.", "Solve 0.24 × c = 0.60 -> c = 2.5 mg/L.", "Confirm 0.60 is midway between 0.48 (2.0 mg/L) and 0.72 (3.0 mg/L)."],
        distractorRationales: [
          { index: 0, reason: "2.0 mg/L of Dye X produces an absorbance of 0.48, not 0.60." },
          { index: 2, reason: "3.0 mg/L gives an absorbance of 0.60 for Dye Y at 460 nm, not for Dye X at 620 nm." },
          { index: 3, reason: "3.5 mg/L of Dye X would yield 0.24 × 3.5 = 0.84, well above 0.60." }
        ],
        strategy: "Compute the slope on the specified curve, then invert A = k·c for the target absorbance.",
        trap: "Reading 0.60 off the Dye Y curve (3.0 mg/L) instead of the Dye X curve (2.5 mg/L).",
        principles: ["In the linear Beer-Lambert regime, concentration equals absorbance divided by the calibration slope."],
        estimatedSeconds: 55,
        tags: ["chemistry", "spectrophotometry", "interpolation"]
      },
      {
        domain: "Interpretation of Data",
        skill: "Analyze data",
        subskill: "comparison",
        difficulty: "Hard",
        stem: "At 5.0 mg/L in Figure 1, both dyes fall below the straight line extrapolated from their 0.0–4.0 mg/L Beer-Lambert slopes. How does Dye X's shortfall below its linear prediction compare with Dye Y's shortfall at 5.0 mg/L?",
        choices: [
          "Dye X falls 0.08 below its linear prediction (1.20), which is 0.03 larger than Dye Y's 0.05 shortfall below 1.00.",
          "Dye X falls 0.05 below its linear prediction (1.17), which is 0.03 smaller than Dye Y's 0.08 shortfall below 1.03.",
          "Both dyes fall exactly 0.05 below their linear predictions because both curves bend equally above 4.0 mg/L.",
          "Dye X exceeds its linear prediction by 0.16, whereas Dye Y exceeds its linear prediction by 0.15."
        ],
        correctAnswer: 0,
        hint: "Extend each 0.0–4.0 mg/L slope (0.24/mg/L for X; 0.20/mg/L for Y) to 5.0 mg/L, then subtract the observed 5.0 mg/L value.",
        explanation: "Dye X's linear slope is 0.24 per mg/L, predicting 0.24 × 5.0 = 1.20 at 5.0 mg/L; the measured 1.12 is 0.08 lower. Dye Y's linear slope is 0.20 per mg/L, predicting 0.20 × 5.0 = 1.00; the measured 0.95 is 0.05 lower. Dye X's shortfall exceeds Dye Y's by 0.08 − 0.05 = 0.03.",
        solutionSteps: ["Extrapolate Dye X linearly to 5.0 mg/L: 0.24 × 5.0 = 1.20; shortfall = 1.20 − 1.12 = 0.08.", "Extrapolate Dye Y linearly to 5.0 mg/L: 0.20 × 5.0 = 1.00; shortfall = 1.00 − 0.95 = 0.05.", "Compare the two shortfalls: 0.08 is 0.03 larger than 0.05."],
        distractorRationales: [
          { index: 1, reason: "This swaps the 0.08 and 0.05 shortfalls and miscalculates both extrapolated values." },
          { index: 2, reason: "0.05 is Dye Y's shortfall alone; Dye X drops 0.08 below 1.20." },
          { index: 3, reason: "0.16 and 0.15 are the actual absorbance increases from 4.0 to 5.0 mg/L, not excesses above the linear model." }
        ],
        strategy: "Project the linear calibration slope cleanly to the test concentration before computing each residual.",
        trap: "Comparing the step sizes from 4.0 to 5.0 mg/L (0.16 vs. 0.15) instead of comparing residuals against the linear extrapolations (1.20 and 1.00).",
        principles: ["Residual deviation from a linear model equals predicted value minus observed value."],
        estimatedSeconds: 85,
        tags: ["chemistry", "spectrophotometry", "linearity-deviation", "extrapolation"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "claims and evidence",
        difficulty: "Hard",
        stem: "A dilute non-reacting mixture contains 2.0 mg/L of Dye X and 2.0 mg/L of Dye Y. A technician measures total absorbance at 620 nm and divides directly by Dye X's slope (0.24 per mg/L) to estimate Dye X's concentration, ignoring Dye Y. Using Table 1 and the mixture rule in the passage, how will this estimate compare with the true 2.00 mg/L concentration of Dye X?",
        choices: [
          "It will overestimate Dye X at about 2.08 mg/L because Dye Y still contributes 0.02 absorbance at 620 nm.",
          "It will underestimate Dye X at about 1.92 mg/L because Dye Y blocks light from reaching Dye X at 620 nm.",
          "It will give exactly 2.00 mg/L because Dye Y absorbs light only at wavelengths below 580 nm.",
          "It will overestimate Dye X at about 3.67 mg/L because Dye Y's 0.40 peak absorbance adds to Dye X at 620 nm."
        ],
        correctAnswer: 0,
        hint: "Add both dyes' individual absorbances at 620 nm from Table 1, then divide the total by 0.24.",
        explanation: "At 620 nm, Table 1 gives 0.48 for 2.0 mg/L Dye X and 0.02 for 2.0 mg/L Dye Y. Under the additive mixture rule, total absorbance at 620 nm is 0.48 + 0.02 = 0.50. Dividing 0.50 by 0.24 yields 2.08 mg/L, a slight overestimate caused by Dye Y's small residual absorbance.",
        solutionSteps: ["Read both absorbances at 620 nm in Table 1: Dye X = 0.48, Dye Y = 0.02.", "Sum them under the additive mixture rule: A_total = 0.48 + 0.02 = 0.50.", "Divide by Dye X's 620 nm slope: 0.50 / 0.24 ≈ 2.08 mg/L, overestimating the true 2.00 mg/L."],
        distractorRationales: [
          { index: 1, reason: "Absorbances add rather than subtract in a non-reacting mixture, so ignoring Dye Y raises, not lowers, the apparent concentration." },
          { index: 2, reason: "Table 1 shows Dye Y still has a small nonzero absorbance of 0.02 at 620 nm." },
          { index: 3, reason: "0.40 is Dye Y's absorbance at 460 nm, not at 620 nm; mixing wavelengths produces an invalid sum." }
        ],
        strategy: "Keep every absorbance term at the exact measurement wavelength before applying the additive mixture rule.",
        trap: "Using Dye Y's peak absorbance at 460 nm instead of its 620 nm entry, or assuming 0.02 is zero.",
        principles: ["In a non-reacting dilute mixture, absorbances at the same wavelength are additive."],
        estimatedSeconds: 90,
        tags: ["chemistry", "spectrophotometry", "mixture-model", "claims-and-evidence"]
      }
    ]
  }
];
