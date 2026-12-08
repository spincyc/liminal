"use strict";

// Fact-check: Cross-inhibition between rival scouts: https://pubmed.ncbi.nlm.nih.gov/22157081/
// Original illustrative line chart for this practice passage (invented data).

const figure = {
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 315">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M72 44 V240 H492"/>
<path d="M66 212 H492 M66 184 H492 M66 156 H492 M66 128 H492 M66 72 H492 M66 44 H492" stroke-opacity="0.16"/>
<path d="M72 100 H492" stroke-dasharray="6 4" stroke-width="1.3" stroke-opacity="0.7"/>
</g>
<g fill="none" stroke="currentColor" stroke-width="2.2">
<polyline points="72,240 142,217.6 212,189.6 282,150.4 352,116.8 422,83.2 492,66.4"/>
<polyline points="72,240 142,206.4 212,178.4 282,195.2 352,217.6 422,234.4 492,240" stroke-dasharray="5 4" stroke-opacity="0.72"/>
</g>
<g stroke="currentColor" stroke-width="1.5">
<circle cx="72" cy="240" r="3.5" fill="currentColor"/><circle cx="142" cy="217.6" r="3.5" fill="currentColor"/><circle cx="212" cy="189.6" r="3.5" fill="currentColor"/><circle cx="282" cy="150.4" r="3.5" fill="currentColor"/><circle cx="352" cy="116.8" r="3.5" fill="currentColor"/><circle cx="422" cy="83.2" r="3.5" fill="currentColor"/><circle cx="492" cy="66.4" r="3.5" fill="currentColor"/>
<circle cx="72" cy="240" r="3.5" fill="none"/><circle cx="142" cy="206.4" r="3.5" fill="none"/><circle cx="212" cy="178.4" r="3.5" fill="none"/><circle cx="282" cy="195.2" r="3.5" fill="none"/><circle cx="352" cy="217.6" r="3.5" fill="none"/><circle cx="422" cy="234.4" r="3.5" fill="none"/><circle cx="492" cy="240" r="3.5" fill="none"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="12.5">
<text x="282" y="22" text-anchor="middle" font-size="13">Figure 1. Illustrative scout counts at two candidate cavities</text>
<text x="58" y="244" text-anchor="end">0</text><text x="58" y="216" text-anchor="end">5</text><text x="58" y="188" text-anchor="end">10</text><text x="58" y="160" text-anchor="end">15</text><text x="58" y="132" text-anchor="end">20</text><text x="58" y="104" text-anchor="end">25</text><text x="58" y="76" text-anchor="end">30</text><text x="58" y="48" text-anchor="end">35</text>
<text x="72" y="260" text-anchor="middle">0</text><text x="142" y="260" text-anchor="middle">6</text><text x="212" y="260" text-anchor="middle">12</text><text x="282" y="260" text-anchor="middle">18</text><text x="352" y="260" text-anchor="middle">24</text><text x="422" y="260" text-anchor="middle">30</text><text x="492" y="260" text-anchor="middle">36</text>
<text x="282" y="278" text-anchor="middle">Hours after search begins</text>
<text x="18" y="142" transform="rotate(-90 18 142)" text-anchor="middle">Scouts simultaneously at site</text>
<text x="190" y="94">Quorum threshold (25 scouts)</text>
<text x="90" y="302">Solid line: Site A (excellent cavity)</text><text x="320" y="302">Dashed line: Site B (mediocre cavity)</text>
</g></svg>`,
  alt: "Figure 1 is a line graph tracking illustrative simultaneous scout counts over 36 hours at two cavities against a 25-scout quorum line. Site A (excellent cavity, solid line) rises from 0 at Hour 0 to 4 (Hour 6), 9 (Hour 12), 16 (Hour 18), 22 (Hour 24), 28 (Hour 30), and 31 (Hour 36), crossing 25 between Hours 24 and 30. Site B (mediocre cavity, dashed line) rises to 6 (Hour 6) and peaks at 11 (Hour 12), then drops to 8 (Hour 18), 4 (Hour 24), 1 (Hour 30), and 0 (Hour 36).",
  notToScale: false,
};

module.exports = {
  id: "act-reading-p041",
  type: "natural-science",
  title: "How a Swarm Decides",
  intro: "This original passage discusses collective decision-making in honeybees. Figure 1 contains invented scout counts illustrating dance decay and quorum building described in the text.",
  figure,
  content: `When a honeybee colony outgrows its hive, about two-thirds of the workers leave with
the old queen and hang in a cluster on a branch, sometimes for several days. In that time
the swarm must choose a new home, and the choice is close to irreversible: a cluster that
settles in a cavity too small, too damp, or too exposed will not survive the winter. It has
no leader. The queen does not choose the new nest site, and no individual bee visits more than
one or two candidate sites.

Thomas Seeley spent three decades working out how the choice is made, largely on an island
off the coast of Maine that had no natural cavities, so that every site a swarm could
consider was a box he had put there and measured.

The process begins with a few hundred scouts, older workers who leave the cluster and search
independently over an area of many square kilometers. A scout that finds a cavity inspects it
thoroughly — walking the interior walls, measuring the volume by a route that takes about
forty minutes, noting the size and height of the entrance — and returns to the cluster to
dance. The waggle dance encodes direction and distance in the angle and duration of a
repeated figure, and the scout repeats it a number of times that depends on how good she
judges the site to be. A mediocre cavity gets a few circuits. An excellent one gets a
hundred.

The crucial detail is what happens next, and it is the reason the system converges rather
than deadlocking. A returning scout does not dance indefinitely. Each time she leaves the
cluster and comes back she dances fewer circuits than before, and after a number of trips
she stops dancing altogether and becomes an ordinary member of the audience. This decay is
independent of what other scouts are advertising. This gradual fading does not require another bee to persuade the dancer.
It is distinct from a second process: scouts can also inhibit rival dancers with
stop signals. Decay is one mechanism in the decision, not the only way dancing ends.

The consequence is that support for a site can only be sustained by new recruits going out,
inspecting it themselves, and coming back convinced. A poor site attracts a few dancers whose
displays decay and are not replaced. A good one recruits faster than its advocates fade.
Within a day or two the dancing on the cluster is nearly unanimous, and it is unanimous for a
site that most of the dancers have personally inspected.

The final step is not a count of dancers. Scouts at a candidate cavity monitor how many other
scouts are present there, and when the number at one site passes a threshold — roughly
twenty or thirty bees in the same place at the same time — those scouts return and produce a
signal that warms the whole cluster for flight. The swarm then lifts off and is guided to the
site by the scouts who know where it is. Seeley's experiments showed that the quorum, not the
dance count, is what triggers departure: swarms could be made to leave early by artificially
crowding a site with bees, even a poor one.

Figure 1 illustrates this divergence using invented simultaneous scout counts against a 25-bee quorum threshold: Site A (an excellent cavity) climbs from 0 scouts at Hour 0 to 4 (Hour 6), 9 (Hour 12), 16 (Hour 18), 22 (Hour 24), 28 (Hour 30), and 31 (Hour 36); Site B (a mediocre cavity discovered early) climbs to 6 (Hour 6) and peaks at 11 (Hour 12) before falling to 8 (Hour 18), 4 (Hour 24), 1 (Hour 30), and 0 (Hour 36).

The system's properties are worth stating carefully, because they are frequently overstated.
It is accurate: in Seeley's trials, swarms chose the best available cavity in the great
majority of cases. It is not infallible, and it can be fooled by exactly the manipulation
just described. And its accuracy depends on conditions that are easy to state and easy to
lose — scouts search independently, they report honestly, they assess sites themselves rather
than copying an assessment, and their enthusiasm decays whether or not anyone is listening.
Remove any one of those and the swarm still reaches a decision, quickly and unanimously, and its reliability may suffer. Agreement alone is therefore not enough to show
that the process examined its options well.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "the mechanism by which a leaderless group chooses well.",
      wrong: [
        ["the difficulty a swarm faces in surviving a winter.", "Winter survival is given as the stake, not as the subject."],
        ["the way the waggle dance encodes distance and direction.", "The dance is one component of the process described."],
        ["the design of the island experiments Seeley carried out.", "The island appears in one sentence explaining experimental control."],
      ],
      why: "The passage describes the search, the dance, the decay of dancing, the quorum, and closes by listing the conditions on which the accuracy of the choice depends.",
      steps: [
        "Note that the opening paragraph stresses the absence of a leader.",
        "Check that the option covers the final paragraph's conditions.",
      ],
      hint: "The first paragraph names what makes the problem hard.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, a scout inspecting a cavity measures its volume by:",
      key: "walking a route inside for about forty minutes.",
      wrong: [
        ["counting the other scouts already present.", "Counting other scouts is how the quorum is assessed later."],
        ["comparing it with the colony's previous hive.", "No comparison with the old hive is described."],
        ["dancing a number of circuits proportional to it.", "The circuits report her judgment; they do not measure the cavity."],
      ],
      why: "The passage says a scout inspects a cavity thoroughly, \"walking the interior walls, measuring the volume by a route that takes about forty minutes.\"",
      steps: [
        "Find the description of an inspection.",
        "Take the method given for volume in particular.",
      ],
      hint: "A duration is attached to the measurement.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-convergence",
      difficulty: "Easy",
      stem: "The passage says support for a site can be sustained only if:",
      key: "new scouts inspect it and return convinced.",
      wrong: [
        ["the original scouts keep dancing for it.", "Each scout's dancing decays and eventually stops entirely."],
        ["the queen moves closer to that direction.", "The queen is not described as choosing the new nest site."],
        ["rival sites are abandoned by their dancers.", "Decay happens independently of what rivals are advertising."],
      ],
      why: "The passage says that because each dancer's display decays, \"support for a site can only be sustained by new recruits going out, inspecting it themselves, and coming back convinced.\"",
      steps: [
        "Note that every dancer eventually stops.",
        "Ask what must happen for a site to keep any advocates.",
      ],
      hint: "The answer follows from the decay described in the paragraph before.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "As it is used in the passage, the word *quorum* refers to:",
      key: "a number of scouts present at one site.",
      wrong: [
        ["a number of circuits danced on the cluster.", "The passage says the trigger is not the dance count."],
        ["the share of the colony that leaves the hive.", "That share is described in the opening paragraph as two-thirds."],
        ["the minimum size a cavity must have.", "Cavity size is assessed by individual scouts, not by a quorum."],
      ],
      why: "The passage says scouts \"monitor how many other scouts are present there, and when the number at one site passes a threshold — roughly twenty or thirty bees in the same place.\"",
      steps: [
        "Read the sentence introducing the threshold.",
        "Note what is being counted and where.",
      ],
      hint: "The count happens at the cavity, not on the cluster.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage implies that a scout's decay in dancing is important because it:",
      key: "prevents an early advocate from dominating.",
      wrong: [
        ["conserves the energy the swarm needs for flight.", "No energetic benefit of the decay is suggested."],
        ["lets the queen intervene whenever she chooses.", "The queen makes no decisions at any point."],
        ["ensures that every cavity receives equal attention.", "Poor sites are explicitly left with no advocates."],
      ],
      why: "The passage says the decay \"is independent of what other scouts are advertising\" and that consequently a site's support must be renewed by new bees who have inspected it themselves.",
      steps: [
        "Ask what would happen if a scout could dance indefinitely.",
        "Compare that with what the passage says makes the system converge.",
      ],
      hint: "The paragraph calls this the reason the system converges.",
    },
    {
      subskill: "function",
      family: "function-of-a-detail",
      difficulty: "Medium",
      stem: "The detail that the island had no natural cavities serves mainly to:",
      key: "show that every option could be controlled.",
      wrong: [
        ["explain why the swarms studied were unusually small.", "Swarm size is not connected to the island in the passage."],
        ["indicate that the bees had been introduced recently.", "Nothing is said about how the bees came to be there."],
        ["establish that the research took three decades.", "The duration is given separately from the island."],
      ],
      why: "The passage says the island was chosen \"so that every site a swarm could consider was a box he had put there and measured.\"",
      steps: [
        "Read the clause following the description of the island.",
        "Note what the arrangement guaranteed for the experimenter.",
      ],
      hint: "The sentence names what he could then know about every site.",
    },
    {
      subskill: "integrate graph data",
      family: "graph-decay-trajectory",
      difficulty: "Hard",
      stem: "Based on Figure 1 and the fifth paragraph, what best explains Site B's trajectory after Hour 12?",
      key: "Its early advocates stopped dancing faster than new scouts inspected and endorsed the site.",
      wrong: [
        ["The queen redirected the cluster toward Site A as soon as Site A reached nine scouts.", "The passage states that the queen does not choose the site or direct individual scouts."],
        ["Site B crossed the quorum threshold at Hour 12 and emptied once scouts left to warn the hive.", "Site B peaked at 11 scouts, well below the 25-scout quorum line shown in Figure 1."],
        ["Scouts abandoned Site B only after Site A surpassed twenty-five simultaneous visitors.", "Site B began dropping between Hours 12 and 18, long before Site A reached 25 scouts after Hour 24."],
      ],
      why: "In Figure 1, Site B leads Site A at Hours 6 and 12 (peaking at 11 scouts) and then falls steadily to 0 by Hour 36. The fifth paragraph explains that a mediocre site's displays decay and are not replaced fast enough by convinced new recruits.",
      steps: [
        "Trace Site B's dashed curve in Figure 1 after its Hour 12 peak of 11 scouts.",
        "Match that steady decline to the fifth paragraph's explanation of dance decay outpacing recruitment.",
        "Reject explanations that cite the queen or claim Site B dropped only after Site A hit quorum.",
      ],
      hint: "Connect Site B's decline between Hours 12 and 36 to what happens when dancers fade without replacement.",
      trap: "Assuming Site B fell only because Site A had already crossed the quorum threshold.",
    },
    {
      subskill: "integrate graph data",
      family: "graph-quorum-interval",
      difficulty: "Hard",
      stem: "According to Figure 1 and the sixth paragraph, during which six-hour interval would Site A scouts first initiate the flight warm-up signal?",
      key: "Between Hour 24 and Hour 30, when scout attendance at Site A crosses the 25-bee quorum line.",
      wrong: [
        ["Between Hour 12 and Hour 18, when Site A first overtakes Site B in simultaneous scout visits.", "Overtaking a rival site does not trigger departure; the sixth paragraph specifies crossing the quorum threshold."],
        ["Between Hour 18 and Hour 24, when Site A climbs past twenty simultaneous scouts at the cavity.", "Figure 1 sets the quorum threshold line at 25 scouts, and Site A is still at 22 scouts at Hour 24."],
        ["Between Hour 30 and Hour 36, when Site B's simultaneous scout count finally reaches zero.", "Departure is triggered by Site A crossing the quorum threshold, not by rival sites reaching zero scouts."],
      ],
      why: "The sixth paragraph says scouts return to warm the cluster once simultaneous attendance passes the quorum threshold. In Figure 1, Site A moves from 22 scouts at Hour 24 to 28 scouts at Hour 30, crossing the 25-scout quorum line inside that interval.",
      steps: [
        "Locate the dashed horizontal quorum threshold line at 25 scouts in Figure 1.",
        "Find where Site A's solid curve rises from below 25 (22 at Hour 24) to above 25 (28 at Hour 30).",
        "Reject earlier milestones such as overtaking Site B or later ones such as Site B hitting zero.",
      ],
      hint: "Check where the solid curve crosses the horizontal dashed threshold line, not where the two curves cross each other.",
      trap: "Confusing the intersection of Site A and Site B (~Hour 13) with the quorum crossing.",
    },
    {
      subskill: "strengthen or weaken",
      family: "weakening-a-position",
      difficulty: "Hard",
      stem: "Which finding, if true, would most weaken the claim that scouts assess sites independently?",
      key: "Scouts dance for cavities they have never entered.",
      wrong: [
        ["Scouts search areas of many square kilometers.", "A wide search is consistent with independent assessment."],
        ["Scouts stop dancing after a fixed number of trips.", "The decay is the passage's own evidence for independence."],
        ["Scouts monitor how many bees are at a cavity.", "Quorum sensing occurs at the site after inspection, not instead of it."],
      ],
      why: "The passage's account requires that each dancer \"assess sites themselves rather than copying an assessment,\" and that the final consensus be one \"most of the dancers have personally inspected.\" Dancing for an uninspected cavity would be copying.",
      steps: [
        "State the condition the claim asserts.",
        "Find the observation that would directly violate it.",
        "Reject findings that the passage already reports as part of the system.",
      ],
      hint: "Independence fails if a bee advertises on someone else's word.",
      trap: "Choosing a feature of the system that supports rather than undercuts the claim.",
    },
    {
      subskill: "synthesize information",
      family: "combining-sections",
      difficulty: "Medium",
      stem: "Taken together, the paragraphs on decay and on the quorum indicate that the swarm's accuracy and its speed are produced by:",
      key: "two separate mechanisms doing different jobs.",
      wrong: [
        ["one mechanism operating at two different scales.", "Dance decay and site crowding are described as distinct processes."],
        ["the same scouts doing both jobs at once.", "Scouts do both, but the passage separates the jobs the mechanisms do."],
        ["a comparison between rival sites on the cluster.", "The passage says decay is independent of what rivals advertise."],
      ],
      why: "The passage says a good site \"recruits faster than its advocates fade,\" so dance decay is what filters sites by quality; it then states that the quorum at a cavity, not the dance count, is what triggers departure.",
      steps: [
        "State what the decay accomplishes.",
        "State what the quorum accomplishes.",
        "Choose the option that keeps them distinct.",
      ],
      hint: "One mechanism selects and the other launches.",
    },
    {
      subskill: "interpret detail",
      family: "detail-interpretation",
      difficulty: "Easy",
      stem: "The remark that gradual fading does not require another bee to persuade the dancer indicates that this particular process is:",
      key: "internal rather than a response to rivals.",
      wrong: [
        ["a sign that the site she found was poor.", "Even excellent sites' dancers decay on the same schedule."],
        ["evidence that she has forgotten the location.", "Nothing suggests scouts lose the information they carry."],
        ["caused by fatigue from the long inspection.", "No physical cause of the decline is offered in the passage."],
      ],
      why: "The passage separates gradual decay from inhibitory stop signals sent by rivals. This particular decline in dancing can occur without a rival signal; the passage does not deny that other scouts can also stop a dance.",
      steps: [
        "Read the two sentences around the remark.",
        "Note what they rule out and what they substitute.",
      ],
      hint: "The schedule is described as fixed.",
    },
  ],
};
