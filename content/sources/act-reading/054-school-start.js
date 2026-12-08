"use strict";

// Fact-check: Sleep and mixed outcome evidence: https://pmc.ncbi.nlm.nih.gov/articles/PMC9665092/
// Original illustrative bar chart for this practice passage (invented data).

const figure = {
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 315">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M72 44 V240 H500"/>
<path d="M66 212 H500 M66 184 H500 M66 156 H500 M66 128 H500 M66 100 H500 M66 72 H500 M66 44 H500" stroke-opacity="0.16"/>
</g>
<g stroke="currentColor" stroke-width="1.5">
<rect x="98" y="100" width="32" height="140" fill="currentColor" fill-opacity="0.72"/>
<rect x="136" y="122.4" width="32" height="117.6" fill="currentColor" fill-opacity="0.2"/>
<rect x="200" y="72" width="32" height="168" fill="currentColor" fill-opacity="0.72"/>
<rect x="238" y="133.6" width="32" height="106.4" fill="currentColor" fill-opacity="0.2"/>
<rect x="302" y="114" width="32" height="126" fill="currentColor" fill-opacity="0.72"/>
<rect x="340" y="156" width="32" height="84" fill="currentColor" fill-opacity="0.2"/>
<rect x="404" y="156" width="32" height="84" fill="currentColor" fill-opacity="0.72"/>
<rect x="442" y="172.8" width="32" height="67.2" fill="currentColor" fill-opacity="0.2"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="12.5">
<text x="286" y="22" text-anchor="middle" font-size="13">Figure 1. Illustrative start-time delay vs. school-night sleep gain</text>
<text x="58" y="244" text-anchor="end">0</text><text x="58" y="216" text-anchor="end">10</text><text x="58" y="188" text-anchor="end">20</text><text x="58" y="160" text-anchor="end">30</text><text x="58" y="132" text-anchor="end">40</text><text x="58" y="104" text-anchor="end">50</text><text x="58" y="76" text-anchor="end">60</text><text x="58" y="48" text-anchor="end">70</text>
<text x="114" y="93" text-anchor="middle">50</text><text x="152" y="115" text-anchor="middle">42</text>
<text x="216" y="65" text-anchor="middle">60</text><text x="254" y="127" text-anchor="middle">38</text>
<text x="318" y="107" text-anchor="middle">45</text><text x="356" y="149" text-anchor="middle">30</text>
<text x="420" y="149" text-anchor="middle">30</text><text x="458" y="166" text-anchor="middle">24</text>
<text x="133" y="262" text-anchor="middle">District A</text><text x="235" y="262" text-anchor="middle">District B</text><text x="337" y="262" text-anchor="middle">District C</text><text x="439" y="262" text-anchor="middle">District D</text>
<text x="18" y="142" transform="rotate(-90 18 142)" text-anchor="middle">Minutes</text>
<text x="98" y="295">Dark bar: start-time delay (min)</text><text x="318" y="295">Light bar: nightly sleep gain (min)</text>
</g></svg>`,
  alt: "Figure 1 is a grouped bar chart comparing illustrative start-time delays and average school-night sleep gains across four districts. District A delayed starts by 50 minutes and gained 42 minutes of sleep; District B delayed by 60 minutes and gained 38 minutes; District C delayed by 45 minutes and gained 30 minutes; District D delayed by 30 minutes and gained 24 minutes.",
  notToScale: false,
};

module.exports = {
  id: "act-reading-p054",
  type: "social-science",
  title: "First Bell",
  intro: "This original passage discusses the debate over school start times. Figure 1 contains invented district outcomes illustrating why sleep gains can lag behind start-time delays.",
  figure,
  content: `The biological finding is not in dispute and has not been for twenty years. Around puberty
the circadian system tends to shift later, often by roughly two hours, though
individuals differ. The tendency commonly shifts back toward earlier timing in
early adulthood. A sixteen-year-old told to be
asleep at ten is being asked to sleep at what their body treats as eight in the evening.
Most cannot. The shift is not a preference, it is not caused by screens, and it appears in
adolescents with no access to electric light at all.

Set against that, a school day beginning at half past seven requires a rising time of about
six, and the arithmetic produces a chronic deficit of one to two hours a night through the
school week, partly repaid at weekends by a sleep pattern that then makes Monday worse.

The intervention follows obviously: start later. Districts that have done so have been
studied more carefully than most education reforms, because the change is sharp, dated, and
applies to everybody at once. Longer school-night sleep is a recurring finding, though its size varies.
Some studies report gains of twenty to forty-five minutes. In some settings the
gain is smaller than the start-time delay because bedtimes also drift later.
Figure 1 illustrates this relationship using invented figures for four districts: District A delayed its bell by 50 minutes and gained 42 minutes of nightly sleep; District B delayed by 60 minutes and gained 38 minutes; District C delayed by 45 minutes and gained 30 minutes; and District D delayed by 30 minutes and gained 24 minutes.
Several studies report better attendance and less daytime sleepiness. Some also
report lower teenage crash rates, but crash estimates come from fewer studies
and can be affected by other differences between places or periods.

Academic effects are smaller and less consistent than advocates usually suggest. Some studies
find modest improvements in grades; others find none; the honest summary is that the sleep
case is more consistent than the attainment case, while safety findings warrant
attention without being treated as equally certain. That distinction matters, because
the reform is usually sold on attainment and then evaluated on it.

The reason the change is difficult has almost nothing to do with any of this. A school
district's start times are the visible end of a transport system. Most districts run each bus
on two or three routes in sequence — high school first, then middle, then elementary —
because running them simultaneously would require two or three times the buses and drivers.
Move the high school later and either the elementary schools move earlier, putting the
youngest children at stops in the dark, or the district buys a fleet it does not have.

Around that constraint sits everything else. Athletic practice uses the last daylight of the
afternoon and competes with other districts on a shared schedule. Older students work
shifts. Families with two jobs have arranged childcare around a bell that has not moved in
thirty years, and a change of an hour is not an inconvenience to them but a crisis requiring
a new arrangement they may not be able to make.

None of these is an argument that the start time is correct. They are the reasons a correct
change is expensive, and they explain a pattern that recurs: a district may adopt the reform, encounter
transport costs it cannot sustain, and reverse it. An adoption announcement
alone therefore cannot establish that the change will last. One way to support a lasting change is a state-level requirement
that applies to districts together, which removes the competitive problem in
athletics and forces the transport question to be solved rather than avoided.

The literature's own conclusion is unglamorous. This is not a case where evidence is
contested or where a lobby is suppressing a finding. It is a case where the evidence is
clear, the beneficiaries are children who do not vote, the costs are concentrated, immediate,
and land on a budget line somebody has to defend, and the benefits are diffuse and arrive
later. Reforms with that shape are hard whatever the evidence says, and treating the
difficulty as ignorance is the mistake advocates most often make.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "why a well-supported reform is nonetheless hard to adopt.",
      wrong: [
        ["how adolescent sleep patterns differ from adults'.", "The biology occupies the opening and is offered as settled."],
        ["whether later start times improve academic results.", "Attainment is one part of the evidence the passage reviews."],
        ["how school districts organize their bus networks.", "Transport is the leading obstacle, not the subject."],
      ],
      why: "The passage sets out the biology and the evidence, then devotes its second half to transport, athletics, childcare, and the shape of the political problem.",
      steps: [
        "Note where the passage stops presenting evidence.",
        "Check that the option covers the closing paragraph.",
      ],
      hint: "The final paragraph names the kind of problem this is.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, the typical circadian shift discussed at puberty is roughly:",
      key: "two hours in the later direction.",
      wrong: [
        ["two hours in the earlier direction.", "The shift described runs later, not earlier."],
        ["forty-five minutes in either direction.", "That figure is the gain in sleep after a start-time change."],
        ["one hour in the later direction.", "One to two hours is the resulting nightly deficit, not the shift."],
      ],
      why: "The opening paragraph describes a tendency toward later timing, often by roughly two hours, while acknowledging individual differences.",
      steps: [
        "Find the sentence describing the shift.",
        "Distinguish its size from the other figures given later.",
      ],
      hint: "Several numbers appear; take the one attached to the shift itself.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-a-constraint",
      difficulty: "Easy",
      stem: "The passage says districts run buses on two or three routes in sequence because running them at once would require:",
      key: "several times as many buses and drivers.",
      wrong: [
        ["a change to the state's transport regulations.", "No regulatory obstacle to simultaneous routes is described."],
        ["elementary schools to start in the dark.", "That is a consequence of moving times, not of simultaneous running."],
        ["agreement from neighboring school districts.", "Inter-district agreement concerns athletics, not bus scheduling."],
      ],
      why: "The passage says districts stagger routes \"because running them simultaneously would require two or three times the buses and drivers.\"",
      steps: [
        "Locate the sentence about sequenced bus routes.",
        "Read the clause after *because*.",
      ],
      hint: "The reason is a multiple of the existing fleet.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "The passage says a change of an hour is \"not an inconvenience\" to some families but a crisis because they:",
      key: "have built childcare around the existing bell.",
      wrong: [
        ["live too far from the school to adjust.", "Distance is not raised as a difficulty for families."],
        ["rely on older children to drive younger ones.", "Teenaged driving appears in the crash statistics, not here."],
        ["cannot afford the cost of the new buses.", "The fleet cost falls on the district, not on households."],
      ],
      why: "The passage says families with two jobs \"have arranged childcare around a bell that has not moved in thirty years,\" and that a change requires \"a new arrangement they may not be able to make.\"",
      steps: [
        "Find the sentence about families with two jobs.",
        "Note what the passage says they have arranged around the bell.",
      ],
      hint: "The difficulty is about what has been built on the current time.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "In the settings where students gain less extra sleep than the start-time delay, the passage attributes the difference to their tendency to:",
      key: "go to bed later once the change is made.",
      wrong: [
        ["are woken by younger siblings leaving earlier.", "Sibling schedules are not offered as a cause of lost sleep."],
        ["take on additional shifts at outside jobs.", "Student employment is listed among constraints, not as an effect."],
        ["sleep less on weekends than before.", "The weekend pattern is described before the reform, not after."],
      ],
      why: "The passage says that in some settings bedtimes also drift later. That can offset part of the later waking time, without implying that every study or every student shows the same pattern.",
      steps: [
        "Find the sentence quantifying the sleep gain.",
        "Read the clause explaining why it is smaller than the delay.",
      ],
      hint: "The explanation is given in the same sentence.",
    },
    {
      subskill: "function",
      family: "function-of-a-qualification",
      difficulty: "Medium",
      stem: "The author's remark that the attainment evidence is less consistent serves mainly to:",
      key: "separate the strong evidence from the weak.",
      wrong: [
        ["argue that the reform should not be adopted.", "The passage treats the change as correct and expensive."],
        ["show that the studies were poorly designed.", "The studies are described as unusually careful."],
        ["explain why districts reverse the change later.", "Reversals are attributed to transport costs, not to grades."],
      ],
      why: "The passage separates a recurring sleep gain from smaller and inconsistent academic effects. The distinction prevents one outcome from being used as evidence of another.",
      steps: [
        "Note the two cases the sentence distinguishes.",
        "Read the sentence that follows about how the reform is sold.",
      ],
      hint: "The remark warns about which case to argue from.",
    },
    {
      subskill: "integrate graph data",
      family: "graph-bedtime-offset",
      difficulty: "Hard",
      stem: "Based on Figure 1 and the third paragraph, in which district did average student bedtimes drift latest relative to the start-time delay?",
      key: "District B, where the 38-minute sleep gain fell 22 minutes short of the 60-minute delay.",
      wrong: [
        ["District A, where students recorded the largest overall sleep gain at 42 minutes nightly.", "District A's gap between delay and gain is only 8 minutes (50 minus 42), the second smallest."],
        ["District C, where a 45-minute delay produced an average gain of 30 minutes per night.", "District C's 15-minute shortfall (45 minus 30) is smaller than District B's 22-minute shortfall."],
        ["District D, where students gained the fewest minutes of sleep at only 24 minutes nightly.", "District D had the smallest shortfall at 6 minutes (30 minus 24), retaining 80% of its delay."],
      ],
      why: "The third paragraph attributes the shortfall between a start-time delay and measured sleep gain to bedtimes drifting later. Subtracting sleep gain from delay in Figure 1 gives shortfalls of 8 min (A), 22 min (B), 15 min (C), and 6 min (D), placing the largest drift in District B.",
      steps: [
        "Subtract each district's sleep-gain bar from its start-time-delay bar in Figure 1.",
        "Compare the four gaps: A = 8 min, B = 22 min, C = 15 min, D = 6 min.",
        "Select District B as the setting with the greatest offset between bell delay and sleep gain.",
      ],
      hint: "Compute the difference between the dark bar and the light bar for every district.",
      trap: "Picking District D because its sleep-gain bar is the shortest instead of finding the largest bar gap.",
    },
    {
      subskill: "integrate graph data",
      family: "graph-delay-vs-gain",
      difficulty: "Hard",
      stem: "Which conclusion about the four districts in Figure 1 is supported by both the chart and the passage?",
      key: "Every district gained nightly sleep, yet the largest bell delay did not yield the largest sleep gain.",
      wrong: [
        ["Each additional ten minutes of bell delay produced exactly eight more minutes of student sleep.", "The ratio varies sharply across districts, from 84% in District A down to 63% in District B."],
        ["Districts that delayed starts by at least 45 minutes automatically posted higher student grades.", "Figure 1 measures sleep minutes only, and the passage notes that academic grade gains vary across studies."],
        ["Students in District D slept more hours in total than students in Districts B and C combined.", "Figure 1 reports changes in sleep duration, not total nightly hours slept in any district."],
      ],
      why: "All four light bars in Figure 1 fall between 24 and 42 minutes (matching the passage's 20-to-45-minute range), yet District A gained 42 minutes from a 50-minute delay while District B gained only 38 minutes from a 60-minute delay.",
      steps: [
        "Verify that every district recorded a positive sleep gain between 24 and 42 minutes.",
        "Compare the largest delay (District B, 60 min) against the largest sleep gain (District A, 42 min).",
        "Reject claims about constant proportions, grades, or total baseline hours that Figure 1 does not show.",
      ],
      hint: "Compare which district has the tallest dark bar with which district has the tallest light bar.",
      trap: "Assuming a larger start-time delay always translates into the largest net gain in sleep.",
    },
    {
      subskill: "synthesize information",
      family: "combining-sections",
      difficulty: "Hard",
      stem: "The account of possible reversals and the closing paragraph together suggest that adoption can fail where:",
      key: "concentrated costs meet diffuse benefits.",
      wrong: [
        ["the biological evidence is challenged by critics.", "The passage says the evidence is not contested."],
        ["parents learn that grades have not improved.", "Reversals are dated to the transport cost in the second year."],
        ["students themselves campaign against the change.", "No student opposition is described anywhere."],
      ],
      why: "The passage describes concentrated transport and scheduling costs alongside benefits spread among students. Together those details explain how an initially adopted policy could prove difficult to sustain.",
      steps: [
        "Note when in the sequence districts reverse the change.",
        "Match that to the description of costs in the final paragraph.",
        "Reject explanations the passage rules out.",
      ],
      hint: "The reversal is dated to a particular year for a reason.",
      trap: "Attributing failure to disputed evidence when the passage insists there is none.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Hard",
      stem: "The final sentence identifies which error on the part of advocates?",
      key: "Treating a political difficulty as a lack of knowledge.",
      wrong: [
        ["Overstating the size of the sleep gain achieved.", "The gain is reported accurately in the passage's own terms."],
        ["Ignoring the needs of families with two jobs.", "Those families are described but no advocate is blamed for them."],
        ["Relying on states rather than on local districts.", "State mandates are credited with the reform's survival."],
      ],
      why: "The passage says reforms of this shape \"are hard whatever the evidence says, and treating the difficulty as ignorance is the mistake advocates most often make.\"",
      steps: [
        "Read the final clause of the passage.",
        "Note the noun it uses for the misdiagnosis.",
        "Reject options describing errors the passage does not attribute to advocates.",
      ],
      hint: "The word the sentence ends on names the error.",
      trap: "Choosing a criticism of the reform when the sentence criticizes its supporters' diagnosis.",
    },
    {
      subskill: "interpret detail",
      family: "detail-interpretation",
      difficulty: "Easy",
      stem: "The observation that the shift appears in adolescents with no electric light indicates that it is:",
      key: "not solely a result of screens or electric lighting.",
      wrong: [
        ["stronger where there is no electricity.", "No difference in magnitude between populations is reported."],
        ["hard to measure outside rich countries.", "The passage says it has been measured in every population."],
        ["dependent on the season of the year.", "Seasonal variation is not discussed in the passage."],
      ],
      why: "The passage points to later adolescent timing without electric lighting. That rules out a solely lighting-based explanation; it does not rule out every possible influence of modern habits.",
      steps: [
        "Find the sentence listing what the shift is not.",
        "Note what the final clause is offered to rule out.",
      ],
      hint: "The clause answers a common explanation.",
    },
  ],
};
