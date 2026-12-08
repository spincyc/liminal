"use strict";

// Fact-check: Employment, unemployment, and U-6 definitions: https://www.bls.gov/cps/definitions.htm

module.exports = {
  id: "act-reading-p013",
  type: "social-science",
  title: "Counting the Out of Work",
  intro: "This original passage discusses how governments measure unemployment. Table 1 contains invented quarterly figures illustrating the divergence between U-3 and U-6 described in the text.",
  content: `The unemployment rate is quoted as though it were a fact about the world, like
rainfall. It is not a measurement in that sense. It is the output of a definition, and the
definition was chosen, by identifiable people, for reasons that can be argued with.

The standard now used in most countries dates from a 1982 conference of labor
statisticians. The usual definition of unemployment combines three conditions:
be without work, be available to start work, and have actively looked for work in a recent
window, usually the past four weeks. A person who is working is employed. Someone without work who is not
available or not searching is generally outside the labor force instead. There are
specified exceptions: for example, the United States counts people awaiting recall
from a temporary layoff without requiring an active search.

The three conditions were not arbitrary. A count of everyone without a job would include
students, retirees, and people caring for children full time, and would tell you nothing
about the state of the labor market. The searching condition is what makes the number
mean something: it identifies people whose absence from work is a mismatch rather than a
choice. Statisticians defend it on exactly that ground, and the defense is a good one.

Its cost appears in a recession. When work is genuinely scarce, some people stop looking,
because looking has produced nothing for a year and costs bus fares and self-respect.
Under the definition, the moment they stop, they leave the labor force, and the
unemployment rate falls. The rate can therefore improve in a month when the number of
people with jobs has not risen at all, and this is not a flaw in the data collection. It
is the definition doing what it was designed to do, in a situation its designers were not
principally thinking about.

Statistical agencies are perfectly aware of this and publish more than one measure. The
headline figure in the United States is called U-3. A broader measure, U-6, adds two
groups: people who want work, are available, and have looked in the past year but not the past four weeks,
and people working part time who would take full-time hours if they could get them. In
ordinary conditions U-6 runs a few points above U-3 and the two move together. In a
downturn the gap widens, and the widening is itself a piece of information — it says that
what is happening to the labor market is not being captured by the headline.

The invented quarterly figures below illustrate how U-3 and U-6 can move in opposite directions when job seekers stop searching.

Table 1. Illustrative labor market indicators across four quarters

Quarter           | Total employed (M) | U-3 rate (%) | U-6 rate (%) | U-6 minus U-3 (pts)
Q1 (Expansion)    |              150.0 |          4.0 |          7.4 |                 3.4
Q2 (Slowdown)     |              148.2 |          5.2 |          9.8 |                 4.6
Q3 (Trough)       |              146.5 |          6.8 |         13.1 |                 6.3
Q4 (Stalled)      |              146.5 |          6.4 |         13.5 |                 7.1

The awkward question is which number a government should announce. The case for U-3 is
consistency: its core definition is kept stable enough to support comparisons over time, so a change in
it means something. The case for U-6 is that in the months when the public most needs an
accurate picture, U-3 is at its least informative. Neither case is silly, and no country
has found a way to have both, because a headline figure is a single number by definition
and any pair of numbers reported together will be reduced to one by whoever repeats them.

What is not defensible is the way the choice is usually discussed. A government that
prefers U-3 is accused of hiding something, and a critic who cites U-6 is accused of
inventing a worse statistic. Both accusations assume the existence of a true unemployment
rate that one of the measures is failing to report. There is no such quantity. There are
people in a range of situations, and there are definitions that sort those situations into
two bins, and every such definition puts somebody on a side of the line they do not
obviously belong on.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage argues chiefly that the unemployment rate:",
      key: "reflects a chosen definition rather than a plain fact.",
      wrong: [
        ["understates hardship and should be replaced by U-6.", "The passage says neither case is silly and declines to endorse either measure."],
        ["is collected too infrequently to be useful in a downturn.", "Frequency of collection is never raised as a problem anywhere."],
        ["has been distorted by governments for political reasons.", "The passage calls the accusation of hiding something indefensible."],
      ],
      why: "The opening states that the rate \"is not a measurement in that sense. It is the output of a definition,\" and the closing paragraph denies that any \"true unemployment rate\" exists behind the measures.",
      steps: [
        "Read the first paragraph and the last, which make the same claim twice.",
        "Check that the option does not commit the passage to a preferred measure.",
      ],
      hint: "The first and last paragraphs agree with each other.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, under the usual definition a person counted as unemployed is without work, is available to start, and has:",
      key: "looked for work within a recent window.",
      wrong: [
        ["held a job at some point that year.", "Prior employment is not among the three conditions the passage lists."],
        ["registered with a government office.", "No requirement to register with any agency is mentioned in the passage."],
        ["refused an offer of part-time hours.", "Part-time workers appear only in the description of the broader U-6 measure."],
      ],
      why: "The second paragraph says a person must \"be without work, be available to start work, and have actively looked for work in a recent window, usually the past four weeks.\"",
      steps: [
        "Find the sentence listing the three conditions.",
        "Take the third item in that list.",
      ],
      hint: "The passage numbers the conditions in a single sentence.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-an-outcome",
      difficulty: "Easy",
      stem: "The passage explains that the unemployment rate can fall during a recession because people who:",
      key: "stop searching leave the labor force entirely.",
      wrong: [
        ["take part-time work are recorded as employed.", "Part-time workers are counted in U-6 but are not the cause of the fall described."],
        ["move to another region are dropped from the survey.", "No effect of migration on the count is described in the passage."],
        ["retire early are reclassified as available for work.", "Retirees are given as people the count deliberately excludes."],
      ],
      why: "The fourth paragraph says that when people stop looking, \"the moment they stop, they leave the labor force, and the unemployment rate falls,\" even though employment has not risen.",
      steps: [
        "Locate the paragraph about what happens in a recession.",
        "Follow what the definition does to a person who gives up looking.",
      ],
      hint: "One of the three conditions is the one that fails.",
    },
    {
      subskill: "comparison",
      family: "contrast-of-measures",
      difficulty: "Medium",
      stem: "U-6 differs from U-3 in that U-6 also counts people who:",
      key: "want more work than they have been able to find.",
      wrong: [
        ["have lacked any job for more than one year.", "Duration alone does not determine either measure as the passage describes them."],
        ["are studying or caring for children at home full time.", "Student or caregiver status alone does not define the additional groups included in U-6."],
        ["work full time in jobs below their qualifications.", "Skill mismatch is never among the categories the passage lists."],
      ],
      why: "The passage describes U-6 as adding available people marginally attached to work and people working part time who want full-time hours but cannot obtain them. It is a broader measure of labor underutilization, not simply a count of prolonged unemployment.",
      steps: [
        "Find the two groups the passage says U-6 adds.",
        "Identify what those two groups have in common.",
      ],
      hint: "Both added groups are short of the work they would take.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage suggests that a widening gap between U-3 and U-6 should be read as:",
      key: "a sign the headline is missing part of the picture.",
      wrong: [
        ["evidence that one of the two measures is miscalculated.", "The passage treats both as correctly computed from their own definitions."],
        ["a temporary effect of seasonal changes in hiring.", "Seasonality is never discussed as a source of movement in either figure."],
        ["proof that part-time employment is rising sharply.", "Part-timers are one of two added groups, so the gap cannot isolate them."],
      ],
      why: "The passage says that in a downturn the gap widens and \"the widening is itself a piece of information — it says that what is happening to the labor market is not being captured by the headline.\"",
      steps: [
        "Find the sentence about what the widening gap indicates.",
        "Distinguish a signal about coverage from a claim about error.",
      ],
      hint: "The passage says the gap carries information of its own.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Medium",
      stem: "The author's purpose in the third paragraph is to:",
      key: "show that the searching condition has a real justification.",
      wrong: [
        ["argue that the 1982 standard should now be revised.", "No revision is proposed; the passage says the conditions were not arbitrary."],
        ["list the groups a labor force survey must interview.", "The groups named are ones the definition sets aside, not ones surveyed."],
        ["explain how statisticians collect answers from households.", "Collection methods are not described anywhere in the passage."],
      ],
      why: "The paragraph says the conditions \"were not arbitrary,\" that the searching condition \"is what makes the number mean something,\" and that the statisticians' defense of it \"is a good one.\"",
      steps: [
        "Note where the paragraph sits: after the definition, before the objection.",
        "Read its last sentence, which states the author's verdict on the defense.",
      ],
      hint: "The paragraph is on the statisticians' side.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "As it is used in the third paragraph, the word *mismatch* refers to a situation in which a person is:",
      key: "seeking work the labor market has not supplied.",
      wrong: [
        ["holding a job that does not use their training.", "Underemployment of that kind is never among the passage's categories."],
        ["counted in one measure but omitted from another.", "The two measures are introduced later and are not what the word describes."],
        ["available for work but unwilling to relocate.", "Willingness to move is not one of the three conditions the passage lists."],
      ],
      why: "The sentence says the searching condition \"identifies people whose absence from work is a mismatch rather than a choice,\" separating those who want work from students, retirees, and full-time caregivers.",
      steps: [
        "Read the contrast the sentence draws between mismatch and choice.",
        "Match that to the groups named in the sentence before it.",
      ],
      hint: "The word is defined by what it is set against.",
    },
    {
      subskill: "integrate table data",
      family: "table-recession-effect",
      difficulty: "Hard",
      stem: "Which shift in Table 1 directly illustrates the recession effect described in the fourth paragraph?",
      key: "From Q3 to Q4, U-3 falls while total employment remains flat at 146.5 million.",
      wrong: [
        ["From Q1 to Q2, U-3 rises as total employment declines by 1.8 million workers.", "An expected rise in unemployment as jobs fall does not illustrate a rate dropping without job growth."],
        ["From Q2 to Q3, both U-3 and U-6 climb while total employment falls to 146.5 million.", "Both indicators rising together matches standard contraction rather than a misleading drop in U-3."],
        ["From Q1 to Q4, U-6 rises from 7.4% to 13.5% as total employment declines by 3.5 million.", "Comparing endpoints misses the specific quarter where U-3 improves despite unchanged employment."],
      ],
      why: "The fourth paragraph states that the headline rate can improve in a period when \"the number of people with jobs has not risen at all.\" In Table 1, between Q3 and Q4 total employment stays at 146.5 million while U-3 drops from 6.8% to 6.4% and U-6 rises to 13.5%.",
      steps: [
        "Recall the fourth paragraph's claim: U-3 can fall even when employment does not rise.",
        "Check consecutive quarters in Table 1 for flat total employment paired with a falling U-3 rate.",
        "Confirm that Q3 to Q4 shows 146.5M to 146.5M alongside U-3 falling from 6.8% to 6.4%.",
      ],
      hint: "Look for a quarter where total employment does not increase yet U-3 moves downward.",
      trap: "Selecting the largest jump in unemployment rather than the quarter where U-3 drops with flat employment.",
    },
    {
      subskill: "integrate table data",
      family: "table-gap-widening",
      difficulty: "Hard",
      stem: "Based on Table 1 and the fifth paragraph, between which consecutive quarters did the gap between U-6 and U-3 widen by the largest amount?",
      key: "Between Q2 and Q3, when the gap expanded by 1.7 percentage points.",
      wrong: [
        ["Between Q3 and Q4, when the gap reached its peak of 7.1 percentage points.", "The gap is widest in Q4, but it increased by only 0.8 points from Q3 (6.3 to 7.1)."],
        ["Between Q1 and Q2, when the gap moved upward by 1.2 percentage points.", "A 1.2-point increase (3.4 to 4.6) is smaller than the 1.7-point jump from Q2 to Q3."],
        ["Between Q3 and Q4, when U-3 dropped by 0.4 points as U-6 climbed upward.", "Although the two rates diverged in direction, the net gap grew by only 0.8 points."],
      ],
      why: "In the passage's Table 1, the U-6 minus U-3 gap runs 3.4, 4.6, 6.3, and 7.1 percentage points across Q1 through Q4. The consecutive changes are +1.2 (Q1 to Q2), +1.7 (Q2 to Q3), and +0.8 (Q3 to Q4), so the largest single-quarter widening occurred between Q2 and Q3.",
      steps: [
        "Read the final column of Table 1 for the U-6 minus U-3 gap in each quarter.",
        "Compute the change between each consecutive pair: 4.6 - 3.4 = 1.2, 6.3 - 4.6 = 1.7, 7.1 - 6.3 = 0.8.",
        "Choose the interval with the largest change rather than the quarter with the largest level.",
      ],
      hint: "Subtract consecutive entries in the rightmost column instead of picking the largest value.",
      trap: "Confusing the quarter with the widest overall gap (Q4) with the interval of greatest widening (Q2 to Q3).",
    },
    {
      subskill: "synthesize information",
      family: "combining-sections",
      difficulty: "Hard",
      stem: "Taken together, the paragraphs on the searching condition and on U-6 indicate that:",
      key: "each measure buys clarity somewhere by losing it elsewhere.",
      wrong: [
        ["U-6 corrects the defect that the searching condition creates.", "U-6 relaxes the window to a year but still requires searching within it."],
        ["the searching condition was abandoned when U-6 was introduced.", "U-6 keeps a search requirement and adds part-time workers alongside it."],
        ["both measures were designed with recessions principally in mind.", "The passage says the designers were not principally thinking about that case."],
      ],
      why: "The passage explains why an active-search definition identifies a useful group while leaving other underutilized labor outside the headline. It then presents U-6 as a broader measure. Together they show that a definition determines which situations a figure brings into focus; a broader measure is not automatically the one true rate.",
      steps: [
        "Name the advantage and the cost of the searching condition.",
        "Name the advantage and the cost of the broader measure.",
        "Choose the option that holds both trade-offs at once.",
      ],
      hint: "Each measure is defended on a ground the other cannot claim.",
      trap: "Treating the broader measure as a straightforward improvement on the narrower one.",
    },
  ],
};
