"use strict";

module.exports = {
  id: "act-reading-p047",
  type: "social-science",
  title: "Every Two Hundred Meters",
  intro: "This original passage discusses the planning of public transport. Table 1 contains invented route metrics illustrating the spacing, headway, and targeted-mitigation trade-offs described in the text.",
  content: `The most consequential decision in the design of a bus route is one that almost nobody
outside the industry knows is a decision: how far apart the stops are. In much of North
America the spacing on an ordinary urban route is about two hundred meters, which works out
at five stops a kilometer. In the Netherlands and much of Germany it is nearer four hundred.
The vehicles are the same, the streets are similar, and the difference in the resulting
service is enormous.

The argument for close spacing is obvious and it is not wrong. A stop is where the service
touches a person's life, and every additional stop shortens somebody's walk. For a passenger
with a stick, a stroller, or a bad hip, three hundred meters is not a detail; it can be the
difference between using a bus and not using one. Removing stops is the single most reliably
unpopular thing a transit agency can propose, and the people who object at the meeting are
typically the people with the strongest claim.

The argument against is arithmetic and it is difficult to make in a room. For a simplified planning example, assume that each removed stop saves
an average of twenty seconds across trips, including avoided deceleration, boarding,
and acceleration delays. Actual savings vary with passenger demand, signals, and
whether the bus would have needed to stop at all. Over a twelve-kilometer route, going from five stops per
kilometer to three saves about eight minutes each way. Eight minutes is not a convenience.
Suppose five buses each take sixty minutes to complete the round trip, giving
a twelve-minute headway. Saving eight minutes each way cuts the round trip to
forty-four minutes. The same five buses can then provide an 8.8-minute headway,
approximately nine minutes, before allowing for any changes in recovery time.

That is the trade the argument is actually about, and it is systematically misdescribed at
public meetings, where it appears as a choice between a nearer stop and a more distant one.
The real choice is between a nearer stop and a more frequent bus, and the two are not
equally visible. The stop is a physical object outside a specific person's house. The
frequency improvement is distributed across everybody who uses the route, including people
who do not use it yet because it is not frequent enough, and none of them is at the meeting.

Where agencies have made the change and measured it, ridership has risen, including among
the riders whose walk got longer. That is the finding that ought to settle the design
question and does not settle the political one, because a person whose walk is now four
hundred meters does not experience an average. Several agencies have concluded that the
consolidation is worth doing and that doing it without targeted mitigation is a mistake:
keeping close spacing where a route passes a hospital, a clinic, or sheltered housing, and
accepting the seconds that costs.

The invented table below compares three stop-spacing plans for the passage's five-bus, twelve-kilometer example route.

Table 1. Illustrative stop-spacing plans on a 12-kilometer urban bus route (5 buses)

Plan                         | Stops/km | Stops/way | Round trip (min) | Headway (min) | Max walk near clinic (m)
Plan A (Current, 200 m avg)  |     5.00 |        60 |             60.0 |          12.0 |                      110
Plan B (Uniform consolidation)|    3.00 |        36 |             44.0 |           8.8 |                      260
Plan C (Targeted mitigation) |     3.25 |        39 |             46.0 |           9.2 |                      110

There is a further complication that the arithmetic hides. Consolidation assumes the
remaining stops are usable, and a stop that is a shelter, a bench, a light, and a real-time
sign is a different object from a pole in the grass. Agencies that removed stops and spent
nothing on the survivors got the ridership gain and a well-earned reputation for having
taken something away. Agencies that rebuilt the remaining stops got the gain and kept the
argument winnable next time.

None of this makes two hundred meters wrong everywhere. It makes it a number that was
inherited rather than chosen, in a great many cities, from streetcar systems that stopped at
every corner as part of a network built around closely spaced street corners. Streetcars also
lose time stopping; inheriting their stop pattern does not settle the trade-off
for a later bus service. The vehicles changed. The spacing did not.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "a design trade-off that public debate misrepresents.",
      wrong: [
        ["why buses run less frequently than they used to.", "Declining frequency is not described anywhere in the passage."],
        ["how European transit agencies outperform American ones.", "The spacing comparison is an illustration rather than the subject."],
        ["why passengers with limited mobility avoid buses.", "Their needs are one side of the trade-off, not the passage's topic."],
      ],
      why: "The passage says the trade \"is systematically misdescribed at public meetings,\" where it looks like a choice between two stops rather than between a stop and a more frequent bus.",
      steps: [
        "Find the paragraph that names what the argument is actually about.",
        "Check that the option covers both the arithmetic and the meeting.",
      ],
      hint: "The fourth paragraph corrects how the choice is presented.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "In the passage's simplified planning example, each removed stop is assumed to save an average of:",
      key: "twenty seconds of travel time.",
      wrong: [
        ["eight minutes of travel time.", "Eight minutes is the saving across a whole twelve-kilometer route."],
        ["three minutes of travel time.", "This figure does not appear anywhere in the passage."],
        ["twelve seconds of travel time.", "Twelve is the headway in minutes, not a per-stop cost."],
      ],
      why: "The example explicitly assumes an average saving of twenty seconds per removed stop. The passage cautions that real savings vary with demand and operating conditions.",
      steps: [
        "Find the sentence giving the per-stop cost.",
        "Distinguish it from the route-level saving given next.",
      ],
      hint: "The figure is followed by a list of what it covers.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-a-cost",
      difficulty: "Easy",
      stem: "In the passage's simplified calculation, removing stops saves time because it:",
      key: "removes assumed delays from the route's overall running time.",
      wrong: [
        ["requires drivers to open the doors at every remaining stop.", "That would not explain the saved running time, and the model does not impose it."],
        ["adds a fixed waiting interval at each end of the route.", "An added wait would consume time rather than produce the stated saving."],
        ["eliminates the need to report arrivals to a central controller.", "No reporting requirement enters the calculation."],
      ],
      why: "The passage supports this conclusion: The example assumes an average saving of twenty seconds for each stop removed. It is a planning model, not a claim that every bus always waits twenty seconds at an unused stop.",
      steps: [
        "Identify the time assumption used in the example.",
        "Connect fewer assumed delays with a shorter trip.",
      ],
      hint: "Use the example's stated assumption, not a rule about every real bus stop.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "In saying eight minutes \"is not a convenience,\" the author means that the saving:",
      key: "is large enough to change the service.",
      wrong: [
        ["is too small for passengers to notice.", "The passage treats it as substantial, not negligible."],
        ["comes at the expense of passenger comfort.", "Comfort is not raised in the paragraph."],
        ["applies only to the longest routes.", "The example is a route of twelve kilometers, not an unusual one."],
      ],
      why: "The passage uses five buses and a sixty-minute circuit, then a forty-four-minute circuit. Dividing by five changes the headway from twelve to 8.8 minutes, about nine, so the saving can alter service frequency.",
      steps: [
        "Read the sentence that follows the remark.",
        "Note what the saving is said to make possible.",
      ],
      hint: "Notice how a shorter round trip lets the same five buses provide more frequent departures.",
    },
    {
      subskill: "comparison",
      family: "contrast-of-effects",
      difficulty: "Medium",
      stem: "The passage contrasts the two sides of the trade-off by noting that a stop is visible to a specific household while frequency is:",
      key: "spread across riders including future ones.",
      wrong: [
        ["measured only over long periods of time.", "The passage does not describe frequency gains as slow to appear."],
        ["controlled by a separate part of the agency.", "No division of responsibility inside the agency is described."],
        ["valued mainly by passengers without cars.", "The passage does not restrict the benefit to any group of riders."],
      ],
      why: "The passage says the frequency improvement \"is distributed across everybody who uses the route, including people who do not use it yet because it is not frequent enough, and none of them is at the meeting.\"",
      steps: [
        "Find the description of who benefits from frequency.",
        "Note the group the passage says is absent from the room.",
      ],
      hint: "One benefit has an address and the other does not.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage implies that opposition at public meetings is:",
      key: "predictable given who is able to attend.",
      wrong: [
        ["driven by people who rarely use the service.", "The objectors are described as having the strongest claim."],
        ["based on a misunderstanding of the arithmetic.", "The passage says the trade is misdescribed to them, not by them."],
        ["weaker where agencies rebuild the remaining stops.", "Rebuilding is said to keep the argument winnable next time, not to remove objection."],
      ],
      why: "The passage says objectors are \"typically the people with the strongest claim,\" while the beneficiaries of frequency include people who \"do not use it yet\" and are not present.",
      steps: [
        "Note who the passage says objects.",
        "Note who it says is absent.",
      ],
      hint: "One side of the trade has nobody in the room.",
    },
    {
      subskill: "function",
      family: "function-of-a-concession",
      difficulty: "Medium",
      stem: "The recommendation to keep close spacing near clinics and sheltered housing functions in the passage as:",
      key: "a limit agencies place on their own reform.",
      wrong: [
        ["evidence that consolidation reduces ridership.", "The passage reports ridership rising after consolidation."],
        ["an argument for abandoning consolidation entirely.", "The agencies described conclude the change is worth doing."],
        ["a way of shortening the route's total travel time.", "Keeping stops costs time, which the passage explicitly accepts."],
      ],
      why: "The passage says several agencies concluded consolidation is worth doing \"and that doing it without targeted mitigation is a mistake,\" keeping close spacing at certain sites \"and accepting the seconds that costs.\"",
      steps: [
        "Note what the agencies still endorse.",
        "Note the exception they carve out and what it costs.",
      ],
      hint: "The measure is presented as an exception, not a reversal.",
    },
    {
      subskill: "integrate table data",
      family: "table-mitigation-cost",
      difficulty: "Hard",
      stem: "Compared with Plan B in Table 1, what operational cost does Plan C accept to preserve close stop spacing near clinics?",
      key: "Keeping three stops each way adds 2.0 minutes to the round trip and 0.4 minutes to the headway.",
      wrong: [
        ["Keeping three stops each way adds 14.0 minutes to the round trip and 2.8 minutes to the headway.", "14.0 minutes and 2.8 minutes are the savings of Plan C over Plan A, not the cost relative to Plan B."],
        ["Removing twenty-one stops each way adds 2.0 minutes to the round trip and raises the clinic walk.", "Plan C holds the maximum walk near the clinic at 110 meters rather than raising it."],
        ["Keeping three stops each way cuts the fleet requirement while extending headway by 3.2 minutes.", "All three plans use five buses, and 3.2 minutes is the total headway drop from Plan A to Plan B."],
      ],
      why: "In the passage's Table 1, Plan C keeps 39 stops per direction instead of Plan B's 36 (+3 stops each way). That choice adds 2.0 minutes to the round trip (46.0 vs. 44.0 min) and 0.4 minutes to the headway (9.2 vs. 8.8 min) while holding the clinic walk at 110 meters.",
      steps: [
        "Compare the Plan B and Plan C rows in Table 1 across Stops/way, Round trip, and Headway.",
        "Subtract Plan B from Plan C: 39 - 36 = 3 stops/way, 46.0 - 44.0 = 2.0 min, 9.2 - 8.8 = 0.4 min.",
        "Reject choices that subtract against Plan A instead of Plan B.",
      ],
      hint: "Compare Plan C directly against Plan B, not against the current baseline Plan A.",
      trap: "Using Plan C's gain over Plan A (14.0 min / 2.8 min) instead of its difference from Plan B.",
    },
    {
      subskill: "integrate table data",
      family: "table-mitigation-retention",
      difficulty: "Hard",
      stem: "Which comparison from Table 1 best supports the fifth paragraph's view that targeted mitigation keeps most of consolidation's gain?",
      key: "Plan C retains 87.5% of Plan B's headway reduction while keeping the clinic walk at 110 meters.",
      wrong: [
        ["Plan C eliminates 39 stops per direction while holding the round trip to exactly forty-four minutes.", "39 is the number of remaining stops in Plan C, not removed stops, and its round trip is 46.0 minutes."],
        ["Plan C achieves a shorter headway than Plan B by concentrating stops exclusively near major clinics.", "Plan C's 9.2-minute headway is slightly longer, not shorter, than Plan B's 8.8-minute headway."],
        ["Plan C cuts the maximum walk near clinics from 260 meters in Plan A down to 110 meters overall.", "Plan A already had a 110-meter clinic walk; Plan C prevents the increase to 260 meters seen in Plan B."],
      ],
      why: "In the passage's Table 1, relative to Plan A's 12.0-minute headway, Plan B cuts 3.2 minutes (to 8.8 min) and Plan C cuts 2.8 minutes (to 9.2 min). Dividing 2.8 by 3.2 yields 87.5% of the headway reduction while maintaining the 110-meter clinic walk.",
      steps: [
        "Calculate Plan B's headway gain over Plan A: 12.0 - 8.8 = 3.2 minutes.",
        "Calculate Plan C's headway gain over Plan A: 12.0 - 9.2 = 2.8 minutes, which is 2.8 / 3.2 = 87.5%.",
        "Confirm in the final column that Plan C keeps the clinic walk at 110 meters.",
      ],
      hint: "Express Plan C's headway reduction from Plan A as a share of Plan B's headway reduction.",
      trap: "Confusing remaining stops with removed stops or mistaking Plan B's clinic walk for Plan A's.",
    },
    {
      subskill: "strengthen or weaken",
      family: "strengthening-a-position",
      difficulty: "Hard",
      stem: "Which finding would most strengthen the passage's advice to rebuild the surviving stops?",
      key: "Consolidations with shelter upgrades faced less opposition later.",
      wrong: [
        ["Shelters reduce the time passengers spend boarding.", "Faster boarding would help the arithmetic, not the argument about trust."],
        ["Most removed stops served fewer than ten riders a day.", "Low usage supports removal generally rather than the rebuilding advice."],
        ["Rebuilt stops are more expensive to maintain over time.", "Higher costs would count against the recommendation."],
      ],
      why: "The passage says agencies that rebuilt the survivors \"got the gain and kept the argument winnable next time,\" so evidence of reduced later opposition would confirm the stated benefit.",
      steps: [
        "State the benefit the passage claims for rebuilding.",
        "Look for evidence bearing on that benefit specifically.",
        "Reject findings about speed or cost rather than about future support.",
      ],
      hint: "The claimed benefit is political, not operational.",
      trap: "Choosing an operational advantage when the claim concerns the next round of consultation.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Medium",
      stem: "The author's purpose in the final paragraph is to:",
      key: "show that the spacing was inherited rather than designed.",
      wrong: [
        ["argue that two hundred meters is always too close.", "The paragraph opens by denying that it is wrong everywhere."],
        ["explain why streetcars were replaced with buses.", "The replacement itself is not accounted for in the passage."],
        ["propose that streetcar routes be restored in cities.", "No restoration of streetcars is suggested."],
      ],
      why: "The paragraph says the spacing is \"a number that was inherited rather than chosen\" from streetcar systems that lost nothing by stopping, and ends: \"the vehicles changed. The spacing did not.\"",
      steps: [
        "Note the concession the paragraph opens with.",
        "Read the closing two sentences.",
      ],
      hint: "The last two sentences state the point in eight words.",
    },
  ],
};
