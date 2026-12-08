"use strict";

// Original Conflicting Viewpoints passage set (p021).
// Viewpoints and synthetic planetary measurements are authored for practice.
module.exports = [
  {
    id: "act-science-p021",
    type: "conflicting-viewpoints",
    title: "Why Did Venus Lose Its Surface Water?",
    intro: "The three planetary-evolution viewpoints and mission-planning scenario below are authored for this practice set.",
    content: `Venus and Earth have similar masses and sizes, yet Venus today has a scorching surface (about 465°C), a dense carbon dioxide atmosphere, and almost no water. Measurements show that the ratio of deuterium (heavy hydrogen, D) to ordinary hydrogen (H) in Venus's upper atmosphere is roughly 100 times Earth's ocean D/H ratio. Because lighter H atoms escape to space faster than heavier D atoms, high D/H indicates extensive hydrogen loss after water molecules split in sunlight. Three planetary scientists disagree on when and how Venus lost its water.

Scientist 1: Early Magma-Ocean Steam Loss
Venus never formed liquid oceans at all. Because young Venus orbited closer to the Sun, its newly formed crust stayed molten under a thick steam atmosphere for tens of millions of years. While water remained vaporized in the upper atmosphere, intense ultraviolet radiation from the young Sun split H₂O molecules rapidly, letting H escape before the surface ever cooled below water's condensation point. Consequently, Venus's ancient surface rocks should contain no water-altered clay minerals or ancient shorelines.

Scientist 2: Late Runaway Greenhouse
Young Venus was cooler because the early Sun was about 30% dimmer, allowing shallow liquid oceans to persist for over two billion years beneath reflective day-side clouds. As the Sun gradually brightened, evaporation increased atmospheric water vapor — a potent greenhouse gas — until warming fed back on itself in a runaway greenhouse that boiled the oceans completely. Because liquid water once interacted with surface rock for billions of years, ancient highland plateaus should still preserve hydrated minerals or river-carved valleys buried beneath younger volcanic plains.

Scientist 3: Unshielded Solar-Wind Stripping
Venus did condense early liquid oceans, but its water vanished primarily because Venus lost its global magnetic field within its first 500 million years, unlike Earth. Without a magnetic shield, charged particles from the solar wind struck the upper atmosphere directly and stripped away oxygen and hydrogen ions together. Because bulk ion stripping removes both D and H ions more evenly than thermal escape does, Scientist 3 predicts that ancient Venusian water loss left a smaller D/H enrichment from solar-wind stripping alone, with the extreme modern D/H ratio driven mainly by gradual escape from a small residual water reservoir over the last billion years.

All three scientists accept Venus's modern surface temperature, dense CO₂ atmosphere, and elevated D/H ratio, and all agree that ultraviolet sunlight can split water vapor in an upper atmosphere.`,
    questions: [
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Compare viewpoints",
        subskill: "agreement and disagreement",
        difficulty: "Easy",
        stem: "Which statement is accepted by Scientist 2 and Scientist 3, but rejected by Scientist 1?",
        choices: [
          "Venus currently has a dense carbon dioxide atmosphere and a surface temperature near 465°C.",
          "Liquid water existed on Venus's surface for at least part of its early history.",
          "Ultraviolet sunlight can split water vapor molecules in Venus's upper atmosphere.",
          "The early Sun was substantially brighter than the Sun is today."
        ],
        correctAnswer: 1,
        hint: "Compare what each scientist says about whether liquid oceans ever condensed on Venus's surface.",
        explanation: "Scientist 2 argues for liquid oceans lasting over two billion years, and Scientist 3 states Venus condensed early liquid oceans. Scientist 1 explicitly argues that Venus never formed liquid oceans at all.",
        solutionSteps: ["Check Scientist 1: 'never formed liquid oceans at all.'", "Check Scientists 2 and 3: both state Venus formed early liquid oceans.", "Confirm the other statements are either agreed on by all three or contradicted by Scientist 2."],
        distractorRationales: [
          { index: 0, reason: "The closing paragraph notes that all three scientists accept Venus's modern temperature and CO₂ atmosphere." },
          { index: 2, reason: "The closing paragraph states that all three scientists agree ultraviolet light splits upper-atmosphere water vapor." },
          { index: 3, reason: "Scientist 2 states the early Sun was dimmer, not brighter, and Scientist 1 does not rely on a brighter total Sun." }
        ],
        strategy: "List each scientist's stance on the key yes/no divide (whether liquid oceans ever formed) before reading choices.",
        trap: "Choosing a shared background fact accepted by all three scientists.",
        principles: ["Comparing viewpoints requires distinguishing shared background premises from disputed claims."],
        estimatedSeconds: 40,
        tags: ["earth-space-science", "conflicting-viewpoints", "agreement"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Compare viewpoints",
        subskill: "agreement and disagreement",
        difficulty: "Medium",
        stem: "On which point do Scientist 2 and Scientist 3 most directly disagree?",
        choices: [
          "Whether Venus today has a higher D/H ratio than Earth's oceans do",
          "Whether liquid water could condense on Venus early in planetary history",
          "How long Venus retained its oceans and which primary mechanism drove their loss",
          "Whether Venus and Earth have roughly comparable planetary masses and diameters"
        ],
        correctAnswer: 2,
        hint: "Compare the timescale and main physical driver each scientist assigns to the loss of Venus's oceans.",
        explanation: "Both accept early oceans, but Scientist 2 argues oceans persisted over two billion years until solar brightening triggered a runaway greenhouse, whereas Scientist 3 argues oceans vanished much earlier after Venus lost its magnetic field within 500 million years and solar-wind stripping took over.",
        solutionSteps: ["Verify Scientists 2 and 3 agree on early oceans, modern D/H, and Venus's size.", "Contrast their timescales (>2 billion years vs. magnetic loss within 500 million years) and drivers (brightening-triggered runaway greenhouse vs. solar-wind ion stripping)."],
        distractorRationales: [
          { index: 0, reason: "Both scientists accept the observed ~100× modern D/H ratio on Venus." },
          { index: 1, reason: "Both Scientist 2 and Scientist 3 propose that liquid oceans formed early on Venus." },
          { index: 3, reason: "Venus's similarity to Earth in mass and size is uncontested background information." }
        ],
        strategy: "Eliminate premises shared by the named pair, then isolate the exact mechanism and timeline separating them.",
        trap: "Mistaking a disagreement with Scientist 1 for a disagreement between Scientists 2 and 3.",
        principles: ["Two hypotheses sharing an initial state can still disagree sharply on timing and causal mechanism."],
        estimatedSeconds: 55,
        tags: ["earth-space-science", "conflicting-viewpoints", "disagreement"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Compare viewpoints",
        subskill: "evidence preference",
        difficulty: "Medium",
        stem: "Suppose a future lander drills into Venus's oldest unmelted highland plateaus and discovers widespread clay minerals and hydrated sediments dated to 3.0 billion years ago, with no younger water-altered rocks. Which scientist's account would this discovery most directly weaken?",
        choices: [
          "Scientist 1's account, because it predicts Venus never cooled enough to sustain liquid water and form water-altered clays.",
          "Scientist 2's account, because it predicts water-altered clays could form only after the runaway greenhouse ended.",
          "Scientist 3's account, because it predicts Venus has always possessed a strong global magnetic field.",
          "All three accounts equally, because none of them permits water molecules to exist anywhere on early Venus."
        ],
        correctAnswer: 0,
        hint: "Check which scientist explicitly predicts that ancient Venusian rocks should contain no water-altered clay minerals.",
        explanation: "Scientist 1 explicitly predicts that Venus never formed liquid oceans and therefore its ancient surface rocks should lack water-altered clay minerals. Finding widespread 3.0-billion-year-old hydrated clays directly contradicts that prediction.",
        solutionSteps: ["Match the new evidence: widespread 3.0-billion-year-old water-altered clay minerals on ancient plateaus.", "Check Scientist 1's explicit prediction: 'ancient surface rocks should contain no water-altered clay minerals.'", "Confirm that this directly weakens Scientist 1 while fitting Scientist 2's long-lived oceans."],
        distractorRationales: [
          { index: 1, reason: "Scientist 2 predicts hydrated highland minerals formed during the ocean era before, not after, the runaway greenhouse." },
          { index: 2, reason: "Scientist 3 states Venus lost its magnetic field within 500 million years, not that it always kept one." },
          { index: 3, reason: "All three accounts include substantial early water on Venus (either as steam or as liquid oceans)." }
        ],
        strategy: "Match the new observation directly against explicit testable predictions stated inside each scientist's paragraph.",
        trap: "Misreading which scientist predicted clays versus no clays.",
        principles: ["Empirical evidence weakens a viewpoint most directly when it contradicts an explicit prediction of that viewpoint."],
        estimatedSeconds: 60,
        tags: ["earth-space-science", "conflicting-viewpoints", "evidence-preference"]
      },
      {
        domain: "Scientific Investigation",
        skill: "Extend an investigation",
        subskill: "follow-up study",
        difficulty: "Medium",
        stem: "An orbital mission wants to test Scientist 3's proposed loss mechanism directly on modern Venus. Which measurement by the orbiter would be most relevant?",
        choices: [
          "Measuring whether heavy volcanic lava flows currently cover Venus's lowland plains",
          "Measuring the current escape rates of hydrogen and oxygen ions swept away by the solar wind from Venus's unmagnetized upper atmosphere",
          "Measuring whether Venus's orbital distance from the Sun has shifted over the past decade",
          "Measuring the exact boiling point of carbon dioxide ice at Earth's sea-level pressure"
        ],
        correctAnswer: 1,
        hint: "Focus on the specific non-thermal particle-loss mechanism unique to Scientist 3.",
        explanation: "Scientist 3 attributes primary water loss to solar-wind particles directly stripping hydrogen and oxygen ions from an unmagnetized upper atmosphere. Measuring ion-escape fluxes and H-to-O ratios from Venus's upper atmosphere tests whether that mechanism operates efficiently.",
        solutionSteps: ["Identify Scientist 3's distinct physical mechanism: solar-wind stripping of H and O ions without magnetic shielding.", "Select the orbital measurement that directly quantifies solar-wind ion escape from Venus's upper atmosphere."],
        distractorRationales: [
          { index: 0, reason: "Modern volcanic plains are accepted background and do not test upper-atmosphere solar-wind stripping." },
          { index: 2, reason: "None of the three viewpoints attributes water loss to recent changes in Venus's orbital radius." },
          { index: 3, reason: "CO₂ phase behavior on Earth does not test ion escape on Venus." }
        ],
        strategy: "Link the proposed follow-up measurement directly to the causal mechanism proposed by the named scientist.",
        trap: "Picking an orbital measurement of Venus that never measures the mechanism unique to Scientist 3.",
        principles: ["A targeted investigation measures the physical flux or signature produced by the hypothesized mechanism."],
        estimatedSeconds: 60,
        tags: ["earth-space-science", "physics", "follow-up-study"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Compare viewpoints",
        subskill: "evidence preference",
        difficulty: "Hard",
        stem: "Suppose isotopic measurements of trapped gases inside ancient Venusian highland minerals reveal that the D/H ratio 3.5 billion years ago was already 90 times Earth's ocean ratio, and laboratory models confirm that Venus's surface stayed molten for less than 5 million years. How would these two findings together bear on the three viewpoints?",
        choices: [
          "They challenge Scientists 2 and 3 on ocean/D/H timing while pressuring Scientist 1's magma-ocean duration.",
          "They fully confirm Scientist 1 because 5 million years is longer than tens of millions of years, while refuting both Scientists 2 and 3.",
          "They fully confirm Scientist 3 because a 90× D/H ratio at 3.5 billion years proves solar-wind stripping acted only in the past billion years.",
          "They fully confirm Scientist 2 because a 90× D/H ratio at 3.5 billion years proves liquid oceans persisted for another two billion years afterward."
        ],
        correctAnswer: 0,
        hint: "Test BOTH new facts — early 90× D/H (by 3.5 billion years ago) AND a short <5-million-year magma ocean — against every single viewpoint.",
        explanation: "A 90× D/H ratio already established 3.5 billion years ago means massive preferential H loss occurred early, conflicting with Scientist 2's >2-billion-year stable ocean era and Scientist 3's claim that the extreme D/H ratio developed mainly over the last billion years. Meanwhile, a magma ocean lasting under 5 million years is much shorter than Scientist 1's tens-of-millions-of-years window.",
        solutionSteps: ["Test the 90× D/H ratio at 3.5 billion years ago: conflicts with Scientist 2 (late runaway after >2 billion years of oceans) and Scientist 3 (extreme D/H arising mainly in the last billion years).", "Test the <5-million-year magma-ocean duration: shorter than Scientist 1's 'tens of millions of years' steam-escape window.", "Conclude that the pair of observations challenges aspects of all three viewpoints."],
        distractorRationales: [
          { index: 1, reason: "5 million years is shorter, not longer, than tens of millions of years, so it pressures rather than confirms Scientist 1's timescale." },
          { index: 2, reason: "An extreme 90× D/H ratio 3.5 billion years ago directly contradicts Scientist 3's prediction that extreme D/H arose mainly in the last billion years." },
          { index: 3, reason: "Already reaching 90× Earth's D/H ratio early indicates severe early water loss rather than stable oceans lasting billions of years afterward." }
        ],
        strategy: "Check every single viewpoint against every piece of new evidence; do not assume one viewpoint must emerge completely unscathed.",
        trap: "Assuming a multi-part finding must completely confirm one scientist instead of constraining all three.",
        principles: ["Independent lines of evidence can simultaneously constrain multiple competing hypotheses."],
        estimatedSeconds: 90,
        tags: ["earth-space-science", "conflicting-viewpoints", "evidence-preference", "synthesis"]
      },
      {
        domain: "Evaluating Scientific Arguments and Models with Evidence",
        skill: "Evaluate explanations",
        subskill: "model evaluation",
        difficulty: "Hard",
        stem: "Why does Scientist 3 argue that bulk solar-wind ion stripping alone cannot easily account for Venus's ~100× D/H enrichment?",
        choices: [
          "Because solar-wind stripping acts only on heavy D ions while leaving lighter H ions trapped near the surface.",
          "Because bulk ion stripping removes D and H more evenly than thermal escape, enriching D less strongly.",
          "Because Venus's strong global magnetic field deflects the solar wind away from all hydrogen isotopes equally.",
          "Because solar-wind particles supply fresh ordinary hydrogen from the Sun faster than any water molecule can split."
        ],
        correctAnswer: 1,
        hint: "Compare how selective thermal escape (which strongly favors light H) differs from bulk ion stripping in Scientist 3's explanation.",
        explanation: "High D/H enrichment occurs when light H escapes much faster than heavy D, leaving D behind. Scientist 3 notes that bulk solar-wind stripping sweeps both D and H ions away more evenly than thermal escape does, so it enriches D less strongly per unit of lost water — requiring gradual escape from a small late reservoir to produce the 100× ratio.",
        solutionSteps: ["Recall how D/H enrichment arises: faster loss of H than D concentrates D in the remaining gas.", "Read Scientist 3's physical contrast: bulk ion stripping removes D and H ions more evenly than thermal escape.", "Connect less mass selectivity to weaker D/H enrichment per lost ocean."],
        distractorRationales: [
          { index: 0, reason: "Removing D faster than H would lower the D/H ratio below Earth's, and Scientist 3 says stripping removes both more evenly, not D exclusively." },
          { index: 2, reason: "Scientist 3 explicitly states Venus lost its global magnetic shield within 500 million years." },
          { index: 3, reason: "Scientist 3 discusses solar-wind stripping removing Venusian ions, not solar hydrogen replenishing Venus's water." }
        ],
        strategy: "Connect the isotopic ratio mechanism (preferential escape of the lighter isotope) to the selectivity of each escape process.",
        trap: "Confusing 'removes ions more evenly' with 'removes no hydrogen' or 'removes only deuterium.'",
        principles: ["Isotopic enrichment requires a loss process that discriminates strongly by atomic mass."],
        estimatedSeconds: 85,
        tags: ["earth-space-science", "physics", "model-evaluation", "isotopes"]
      }
    ]
  }
];
