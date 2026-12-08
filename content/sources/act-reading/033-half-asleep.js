"use strict";

// Fact-check: Mallard position experiment: https://pubmed.ncbi.nlm.nih.gov/10563490/
// Fact-check: Local sleep after visual stimulation: https://pmc.ncbi.nlm.nih.gov/articles/PMC3125620/

module.exports = {
  id: "act-reading-p033",
  type: "natural-science",
  title: "Half Asleep",
  intro: "This original passage discusses sleep in animals. Table 1 contains invented summary proportions illustrating the position and setting shifts described in the text.",
  content: `A mallard sleeping at the edge of a row of mallards often keeps one eye open. This is not a
figure of speech and not merely a matter of dozing lightly. The eye tends to point away from
the group. At the same time, recordings show relatively wake-like activity in the connected
brain hemisphere and the slower waves associated with sleep in the other. In experiments,
birds at the exposed ends spent more of their sleep in this state than birds protected by
neighbors on both sides. Moving a bird toward the middle reduced that proportion; moving
it back toward the edge increased it. The difference was a shift in how sleep was divided,
not an absolute switch between never and always sleeping with one eye open.

Unihemispheric slow-wave sleep has been recorded in dolphins, some other aquatic mammals,
and several kinds of birds. Eared seals provide another example of flexible use: in water
they often sleep with one hemisphere at a time, whereas on land they spend more time
sleeping with both hemispheres together. Such comparisons provide valuable evidence about
what sleep accomplishes. They show that an animal can adjust the form of sleep to its
circumstances instead of simply abandoning sleep whenever stillness is inconvenient.

The invented table below illustrates how unihemispheric and bihemispheric sleep shares shift with exposure and setting in the two species.

Table 1. Illustrative sleep-state shares by species and setting

Species and setting             | Unihemispheric (%) | Bihemispheric (%) | Open eye outward (%)
Mallard (exposed row edge)      |                 32 |                68 |                   86
Mallard (sheltered row middle)  |                 12 |                88 |                   51
Eared seal (in water)           |                 64 |                36 |                  n/a
Eared seal (on land)            |                 18 |                82 |                  n/a

Keeping part of the brain awake does not make sleep unnecessary. A hemisphere whose sleep
has been experimentally disrupted can show a rebound afterwards, with stronger slow waves
when sleep resumes. Dolphins can also sleep while moving through the water. These findings
challenge the simple immobilization hypothesis: the claim that sleep serves only to keep
an animal still and out of trouble when it cannot forage. If stillness were the whole
purpose, a dolphin that must keep swimming would have no reason to retain sleep during
that activity. Retaining sleep, together with the compensatory response after disruption,
suggests that sleep performs work beyond preventing movement. It does not settle exactly
what that work is or show that all animals have identical sleep requirements.

One family of explanations concerns maintenance: clearing metabolic products that
accumulate during waking, restoring cellular supplies, and repairing what use damages.
Another concerns information: consolidating what was learned and, in one influential
account, adjusting connections so that the brain can accommodate new learning. These
families overlap. Processing information uses cells, and maintaining those cells may help
them process information. Researchers therefore need experiments that distinguish among
specific predictions, rather than observations that either broad family could explain.
Comparing regions within one animal can help, because many whole-body differences are
held constant while experience or activity varies locally.

A related experiment kept pigeons awake while providing visual stimulation through only
one eye. During later sleep, slow-wave activity increased more in the brain region
receiving that stimulation. The result links local sleep to prior use; it does not by
itself prove that learning rather than cellular maintenance produced the difference.
It challenges a simple housekeeping account in which every region follows a fixed schedule
regardless of what happened while awake. An account that permits local maintenance to
respond to local use, however, remains possible. The observation narrows the explanation
without selecting one complete theory.

The mallard result also suggests a question about life outside the laboratory. If some
birds repeatedly occupy exposed positions, they might repeatedly divide their sleep
differently from birds in sheltered positions. This is a conditional possibility, not
proof that social rank determines where every bird sleeps. The experiment establishes a
response to position; it does not establish how positions are allocated in a wild flock.
Nor does it establish whether repeated exposure has consequences over a season for
learning, immune function, or survival. Answering that question would require following
individual birds over time while distinguishing their sleeping positions from other
differences in their circumstances. A short experiment can reveal a mechanism without
measuring every consequence that mechanism might have.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage presents unihemispheric sleep chiefly as:",
      key: "evidence bearing on what sleep accomplishes.",
      wrong: [
        ["an adaptation unique to marine mammals and birds.", "The passage uses the adaptation to examine sleep function; it does not make a claim of taxonomic exclusivity."],
        ["proof that sleep can be dispensed with when necessary.", "The animals retain sleep while changing its form."],
        ["a defect that arises when animals are kept in groups.", "The passage describes flexible behavior, not a disorder."],
      ],
      why: "The passage uses flexible sleep patterns, rebound, and the local effects of prior activity to examine what sleep accomplishes. It treats the studies as evidence that constrains explanations.",
      steps: [
        "Find the sentence that states why the phenomenon matters.",
        "Check that the option matches the use made of it in later paragraphs.",
      ],
      hint: "Consider what the author uses the different animal examples to investigate.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, a mallard at the end of a row tends to keep open the eye that faces:",
      key: "away from the rest of the group.",
      wrong: [
        ["toward the center of the row.", "The open eye is on the outward-facing side, not the inward one."],
        ["in the direction of the wind.", "Wind direction is not mentioned anywhere in the passage."],
        ["upward, toward the open sky.", "The passage describes a horizontal orientation relative to the group."],
      ],
      why: "The opening paragraph says the open eye tends to point away from the group.",
      steps: [
        "Find the description of the sleeping mallard.",
        "Note the direction the open eye faces.",
      ],
      hint: "Look for the eye direction in the first paragraph.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-a-behaviour",
      difficulty: "Easy",
      stem: "The passage says the proportion of a mallard’s sleep spent with one eye open decreases when the bird is:",
      key: "moved to the middle of the row.",
      wrong: [
        ["kept awake for several nights running.", "Sleep deprivation is not described as changing the behavior."],
        ["fitted with an electrode on its skull.", "The electrode records the behavior; it does not alter it."],
        ["placed in water rather than on land.", "That distinction is described for eared seals, not for mallards."],
      ],
      why: "The passage reports a smaller proportion of unihemispheric sleep when a bird is moved toward the protected middle of the row.",
      steps: [
        "Locate the comparison between exposed and protected positions.",
        "Match the move toward the middle with its effect on the proportion of sleep.",
      ],
      hint: "The difference concerns the amount of this sleep pattern, not its complete disappearance.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "As it is used in the third paragraph, the word *rebound* refers to:",
      key: "deeper sleep taken afterwards to compensate.",
      wrong: [
        ["a return to swimming after a period of rest.", "The term describes later sleep activity, not locomotion."],
        ["a return to the flock after leaving it.", "The term concerns a brain hemisphere, not a bird’s position."],
        ["a rise in alertness in the waking hemisphere.", "The passage describes stronger slow waves when sleep resumes."],
      ],
      why: "The passage describes stronger slow waves when sleep resumes after experimental disruption. Here rebound means compensating later, not returning to swimming or recovering from birth.",
      steps: [
        "Read the clause that follows the word.",
        "Note that it describes the same hemisphere at a later time.",
      ],
      hint: "The sentence explains the term as it introduces it.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage implies that if sleep served only to immobilize animals, a continuously swimming dolphin would:",
      key: "have no reason to sleep at all.",
      wrong: [
        ["sleep with both hemispheres while moving.", "The hypothesis concerns why sleep exists, not how it is divided."],
        ["show a stronger rebound than other animals.", "Rebound is evidence about cost, not about the hypothesis's prediction."],
        ["forage more often than a resting dolphin.", "Foraging rates are not discussed in the passage."],
      ],
      why: "The passage reasons that if stillness were the whole purpose of sleep, an animal that keeps moving would have no reason to retain sleep during that movement.",
      steps: [
        "State what the hypothesis says sleep is for.",
        "Ask what it predicts for an animal that cannot stay still.",
      ],
      hint: "The passage spells the prediction out before rejecting it.",
    },
    {
      subskill: "comparison",
      family: "contrast-of-explanations",
      difficulty: "Medium",
      stem: "The passage distinguishes two families of explanation for sleep according to whether sleep principally:",
      key: "repairs the brain or reorganizes what it holds.",
      wrong: [
        ["occurs at night or is distributed across the day.", "Timing is not the basis on which the families are divided."],
        ["evolved once or arose separately in each group.", "Evolutionary history is not part of the distinction drawn."],
        ["requires stillness or can occur during movement.", "That question belongs to the hypothesis the passage rejects."],
      ],
      why: "The passage sets a maintenance family — \"clearing metabolic products ... restoring cellular supplies\" — against an information family concerned with \"consolidating what was learned\" and adjusting synapses.",
      steps: [
        "Read the two descriptions in the fourth paragraph.",
        "Reduce each to a single verb.",
      ],
      hint: "One family is about substances and the other about content.",
    },
    {
      subskill: "integrate table data",
      family: "table-shift-not-switch",
      difficulty: "Hard",
      stem: "Which pattern in Table 1 directly supports the opening paragraph's qualification that position causes a shift rather than an absolute switch?",
      key: "Edge mallards still spend 68% of sleep bihemispherically, while middle mallards spend 12% unihemispherically.",
      wrong: [
        ["Edge mallards orient their open eye away from the group in 86% of unihemispheric sleep bouts.", "Outward eye orientation confirms directional vigilance, not that both positions use both sleep states."],
        ["Eared seals spend 64% of their sleep unihemispherically in water and only 18% while resting on land.", "The seal rows compare water with land rather than exposed versus sheltered positions in a mallard row."],
        ["Middle mallards spend 88% of sleep bihemispherically, which is higher than the 82% recorded in seals.", "Comparing bihemispheric percentages across species does not test whether mallards ever switch completely."],
      ],
      why: "The opening paragraph says the difference between edge and middle mallards \"was a shift in how sleep was divided, not an absolute switch between never and always sleeping with one eye open.\" Table 1 reflects this directly: neither group hits 0% or 100%, with edge mallards at 32%/68% and middle mallards at 12%/88%.",
      steps: [
        "Recall what an absolute switch would look like in Table 1: 100% unihemispheric at the edge and 0% in the middle.",
        "Read both mallard rows to confirm both groups retain nonzero shares of each sleep state.",
        "Select the choice citing the retained majority/minority shares in both mallard positions.",
      ],
      hint: "Look for numbers in the mallard rows showing neither position reaches 0% or 100%.",
      trap: "Choosing the high 86% outward eye-orientation figure instead of the split between the two sleep states.",
    },
    {
      subskill: "integrate table data",
      family: "table-setting-magnitude",
      difficulty: "Hard",
      stem: "According to Table 1, how does the eared seal's setting shift in unihemispheric sleep compare with the mallard's position shift?",
      key: "The seal's 46-point shift between water and land is more than twice the mallard's 20-point shift.",
      wrong: [
        ["The seal's 32-point drop on land is nearly identical to the mallard's 35-point eye-orientation drop.", "Both arithmetic figures mix columns: the seal drops from 64% to 18% (46 points), not 32 points."],
        ["The mallard's 68-point edge share exceeds the seal's 64-point water share by four percentage points.", "68% is the mallard's bihemispheric share, not its unihemispheric shift between positions."],
        ["The seal's 18-point land share is roughly half the mallard's 32-point exposed-edge unihemispheric share.", "Comparing two single rows ignores the within-species shift across settings asked by the question."],
      ],
      why: "In the passage's Table 1, eared seals drop from 64% unihemispheric sleep in water to 18% on land (a 46-percentage-point shift), whereas mallards drop from 32% at the exposed edge to 12% in the sheltered middle (a 20-percentage-point shift). Because 46 is more than double 20, the seal's shift is more than twice as large.",
      steps: [
        "Compute the eared seal shift in the unihemispheric column: 64% - 18% = 46 percentage points.",
        "Compute the mallard shift in the same column: 32% - 12% = 20 percentage points.",
        "Compare the two differences (46 vs. 20) to verify the ratio exceeds two to one.",
      ],
      hint: "Subtract within each species in the unihemispheric column before comparing the two animals.",
      trap: "Comparing raw percentages from different columns instead of subtracting each species' two conditions.",
    },
    {
      subskill: "function",
      family: "function-of-a-detail",
      difficulty: "Medium",
      stem: "The conditional example of birds repeatedly occupying exposed positions serves mainly to:",
      key: "connect a laboratory finding to a possible longer-term consequence.",
      wrong: [
        ["explain why all wild flocks arrange themselves in rows.", "The passage does not establish how positions in wild flocks are allocated."],
        ["prove that dominant birds always sleep more deeply.", "The passage explicitly withholds a conclusion about rank."],
        ["show that the response to position must be learned.", "The passage does not determine whether the response is learned."],
      ],
      why: "The final paragraph extends the position effect into a possible repeated difference in sleep, while making clear that longer-term consequences have not been measured by that experiment.",
      steps: [
        "Separate what the experiment established from the conditional possibility.",
        "Identify the further consequence that would require follow-up observations.",
      ],
      hint: "The paragraph moves from a short experiment to what could happen repeatedly.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Medium",
      stem: "The author closes by describing an unanswered question in order to:",
      key: "mark a possible consequence beyond what the experiment establishes.",
      wrong: [
        ["suggest that the earlier findings are unreliable.", "A limited scope does not make the reported position effect unreliable."],
        ["argue that wild birds should be studied less often.", "The paragraph describes what further study would require."],
        ["show that social rank explains all sleep differences.", "The paragraph explicitly says the experiment does not establish how positions are allocated."],
      ],
      why: "The passage’s conclusion distinguishes the experimentally observed response to position from possible consequences over a season. Following individual birds and accounting for other differences would be necessary to examine those consequences.",
      steps: [
        "Identify what the position experiment already establishes.",
        "Find what additional evidence a claim about seasonal consequences would require.",
      ],
      hint: "The distinction is between a demonstrated mechanism and its possible later consequences.",
    },
    {
      subskill: "interpret detail",
      family: "detail-interpretation",
      difficulty: "Easy",
      stem: "The contrast between eared seals’ sleep in water and on land indicates that their sleep pattern is:",
      key: "adjusted in response to their setting.",
      wrong: [
        ["restricted to animals that never come ashore.", "The same seals use different patterns in water and on land."],
        ["identical wherever an individual happens to rest.", "The passage describes a difference between settings."],
        ["determined mainly by the time of the breeding season.", "The passage does not discuss breeding-season timing."],
      ],
      why: "The passage says eared seals often use one hemisphere at a time in water and spend more time sleeping with both on land. That difference indicates flexibility with setting, not an all-or-nothing requirement.",
      steps: [
        "Compare the described proportions of one-hemisphere and two-hemisphere sleep in water.",
        "Compare those proportions with the same seals’ sleep on land.",
      ],
      hint: "Compare the same animals in the two settings.",
    },
  ],
};
