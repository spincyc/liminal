"use strict";

// Original illustrative bar chart for this practice passage (invented data).
const figure = {
  svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 315">
<g fill="none" stroke="currentColor" stroke-width="1">
<path d="M72 44 V240 H500"/>
<path d="M66 240 H500 M66 201 H500 M66 162 H500 M66 123 H500 M66 84 H500 M66 45 H500" stroke-opacity="0.16"/>
</g>
<g stroke="currentColor" stroke-width="1.5">
<rect x="122" y="80" width="54" height="160" fill="currentColor" fill-opacity="0.72"/>
<rect x="184" y="205" width="54" height="35" fill="currentColor" fill-opacity="0.18"/>
<rect x="336" y="228" width="54" height="12" fill="currentColor" fill-opacity="0.72"/>
<rect x="398" y="88" width="54" height="152" fill="currentColor" fill-opacity="0.18"/>
</g>
<g fill="currentColor" font-family="sans-serif" font-size="13">
<text x="280" y="22" text-anchor="middle">Figure 1. Illustrative first-choice cache searches by delay</text>
<text x="58" y="244" text-anchor="end">0</text><text x="58" y="205" text-anchor="end">20</text><text x="58" y="166" text-anchor="end">40</text><text x="58" y="127" text-anchor="end">60</text><text x="58" y="88" text-anchor="end">80</text><text x="58" y="49" text-anchor="end">100</text>
<text x="149" y="73" text-anchor="middle">82%</text><text x="211" y="198" text-anchor="middle">18%</text>
<text x="363" y="221" text-anchor="middle">6%</text><text x="425" y="81" text-anchor="middle">78%</text>
<text x="180" y="262" text-anchor="middle">4-hour delay</text><text x="394" y="262" text-anchor="middle">5-day delay</text>
<text x="18" y="142" transform="rotate(-90 18 142)" text-anchor="middle">Share of searches (%)</text>
<text x="122" y="294">Dark bar: wax moth larvae</text><text x="336" y="294">Light bar: peanuts</text>
</g></svg>`,
  alt: "Figure 1 is a grouped bar chart showing illustrative shares of first-choice scrub-jay cache searches at two delays. At the 4-hour delay, wax moth larvae receive 82% of searches and peanuts receive 18%. At the 5-day delay, wax moth larvae receive 6% of searches and peanuts receive 78%.",
  notToScale: false,
};

module.exports = {
  id: "act-reading-p015",
  type: "natural-science",
  title: "What the Jay Remembers",
  intro: "This original passage discusses animal memory. Figure 1 contains invented data illustrating the experimental contrast described in the text.",
  figure,
  content: `A western scrub jay can hide many separate items of food, one at a time, in different
places, and recover caches later. Watching a bird cache food reveals the act of hiding;
following its recoveries requires much longer observation. The
interesting question is what the bird has to know in order to do it.

The obvious answer is location, and jays are extraordinary at location. Nicola Clayton and colleagues established something less obvious in a series of experiments beginning in
the late 1990s. Jays were given two kinds of food to cache: peanuts, which keep, and wax moth
larvae, which the birds prefer strongly but which decay within about four days. The birds
cached both, in trays they could later be returned to. When they were let back after four
hours, they went for the larvae. When they were let back after five days, they ignored the
larvae entirely and dug up the peanuts.

Figure 1 illustrates this reversal using invented trial percentages: at a 4-hour delay, birds directed 82% of first-choice searches to wax moth larvae and 18% to peanuts; at a 5-day delay, searches dropped to 6% for larvae and rose to 78% for peanuts (with remaining birds searching empty sites).

Nothing about the tray told them how long it had been. The larvae had not visibly changed
and the birds did not sample them; they walked past. To choose correctly the jay had to hold
three things together: what it had cached, where it had put it, and how long ago. Clayton
called this what-where-when memory, and the finding was significant because that combination
had been widely treated as the signature of human episodic memory — remembering an event as
an event, rather than knowing a fact.

The claim was contested immediately, and the objection was a good one. A bird could produce
exactly this behavior without remembering anything as an event, if what it had formed was a
rule: peanuts stay good, larvae go bad after four days, and the cache made at such-and-such a
time is now old. That is knowing a fact about the world, not reliving an episode. Critics
proposed calling the capacity *episodic-like* memory, and Clayton's group accepted the term,
which is why the literature now uses it.

The experiments that followed were designed to press on the difference. In one, jays that
had been allowed to cache larvae, and had then learned in a separate context that larvae
degrade faster than they had thought, changed their recovery behavior on caches made
*before* they learned it. A rule formed at the time of caching cannot do that; the birds
appear to be revisiting a stored record and applying new information to it. In another, jays
that had themselves stolen from other birds' caches were far more likely to re-hide their own
food if another jay had watched them cache it — and jays with no history of pilfering did not
show the effect. What a bird had done seemed to inform what it expected others to do.

The last result attracted the most attention and the most caution, because the leap from it
to a claim about mental attribution is enormous and the alternative explanations are not
exotic. A jay that has pilfered has simply had more experience of what a watched cache looks
like from the outside, and stress from a rival's presence may be enough on its own. Careful
researchers state the finding at the level the design supports and let the larger question
stand open.

What is no longer defensible is the position the field held in 1990, which is that this kind
of memory required language, or a primate brain, or both. Corvids have neither. Their
forebrains are organized on a plan that diverged from the mammalian line some three hundred
million years ago, and they arrive at something functionally similar by an architecture that
does not resemble ours. Whatever the jay is doing when it walks past a five-day-old larva, it
is not doing it the way we do.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "what jay caching experiments do and do not establish about memory.",
      wrong: [
        ["how scrub jays manage to retrieve many separate hidden food caches.", "Recovery ability is the starting point, not the question the passage pursues."],
        ["why wax moth larvae decay faster than peanuts do in storage.", "The two foods are experimental materials; their chemistry is never discussed."],
        ["how corvid brains evolved separately from those of mammals.", "Brain organization appears once, in the final paragraph, as a closing point."],
      ],
      why: "The passage says \"the interesting question is what the bird has to know in order to do it,\" then reports each result together with the objection to it and the position that remains defensible.",
      steps: [
        "Note the question the first paragraph poses.",
        "Check that the option accounts for the objections as well as the findings.",
      ],
      hint: "Every experiment in the passage is followed by a caution.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, jays returned to their caches after five days chose to recover:",
      key: "the peanuts and not the larvae.",
      wrong: [
        ["the larvae and not the peanuts.", "That is what the birds did after four hours, when the larvae were still fresh."],
        ["both foods in roughly equal numbers.", "The passage says they ignored one food entirely rather than dividing their effort."],
        ["neither food until the trays were refilled.", "The birds do recover food at five days; no refilling is described."],
      ],
      why: "The second paragraph says that when the birds were let back after five days, \"they ignored the larvae entirely and dug up the peanuts.\"",
      steps: [
        "Find the sentence describing the five-day condition.",
        "Distinguish it from the four-hour condition in the sentence before.",
      ],
      hint: "Two delays are described in consecutive sentences.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-a-behaviour",
      difficulty: "Easy",
      stem: "The passage reports that a jay was more likely to re-hide its food if the bird:",
      key: "had stolen from other birds' caches before.",
      wrong: [
        ["had been kept from its cache for several days.", "Delay affects which food is recovered, not whether a cache is moved."],
        ["had cached larvae instead of peanuts.", "The re-hiding result is not reported as depending on the food type."],
        ["was returning to a tray it had not used before.", "Familiarity with the tray is not among the conditions the passage describes."],
      ],
      why: "The fifth paragraph says jays \"that had themselves stolen from other birds' caches were far more likely to re-hide their own food if another jay had watched them,\" and that birds with no such history \"did not show the effect.\"",
      steps: [
        "Locate the second experiment described in the fifth paragraph.",
        "Identify which group of birds showed the behavior.",
      ],
      hint: "The passage contrasts two groups of birds by their own history.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Easy",
      stem: "As it is used in the fourth paragraph, the word *rule* refers to:",
      key: "a general fact a bird could learn about food.",
      wrong: [
        ["a procedure imposed on the birds by researchers.", "The rule described is something the bird might form, not a protocol applied to it."],
        ["a pattern in where the birds prefer to cache.", "The objection concerns knowledge about time and decay, not about places."],
        ["a limit on how long a trial was allowed to run.", "No constraint on trial length is discussed anywhere in the passage."],
      ],
      why: "The paragraph gives the content directly: \"peanuts stay good, larvae go bad after four days,\" and calls this \"knowing a fact about the world, not reliving an episode.\"",
      steps: [
        "Read the clause that spells out what the rule would say.",
        "Note the contrast drawn at the end of the paragraph.",
      ],
      hint: "The passage states the rule in the bird's own terms.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The experiment in which jays learned about faster decay after caching is presented as evidence that the birds:",
      key: "can apply new information to an older stored record.",
      wrong: [
        ["can smell the condition of food without digging it up.", "The passage says the birds did not sample the larvae and walked past them."],
        ["prefer peanuts once they have eaten spoiled larvae.", "No change in preference is reported; the birds still prefer larvae strongly."],
        ["learn faster when tested in an unfamiliar context.", "The separate context is where the learning happened, not a speed comparison."],
      ],
      why: "The passage says the birds changed their behavior on caches made \"*before* they learned it,\" and that \"a rule formed at the time of caching cannot do that; the birds appear to be revisiting a stored record.\"",
      steps: [
        "Note when the caches were made relative to when the birds learned.",
        "Read what the passage says a rule formed earlier could not account for.",
      ],
      hint: "The design turns on the order of two events.",
    },
    {
      subskill: "function",
      family: "function-of-a-term",
      difficulty: "Medium",
      stem: "The introduction of the term *episodic-like* memory functions in the passage to:",
      key: "record a concession the researchers made to their critics.",
      wrong: [
        ["mark a discovery that superseded the earlier findings.", "The findings stand; only the name attached to them was narrowed."],
        ["distinguish jays from other corvids that were tested.", "No comparison among corvid species appears in the passage."],
        ["name a memory system found only in birds and primates.", "The term marks uncertainty about interpretation, not a taxonomy of systems."],
      ],
      why: "The passage says critics \"proposed calling the capacity *episodic-like* memory, and Clayton's group accepted the term, which is why the literature now uses it.\" The hedge is the point of the word.",
      steps: [
        "Find who proposed the term and who adopted it.",
        "Ask what the added word is protecting against.",
      ],
      hint: "The word was suggested by the objectors, not by the discoverers.",
    },
    {
      subskill: "interpret detail",
      family: "detail-interpretation",
      difficulty: "Easy",
      stem: "The observation that the birds \"walked past\" the larvae is offered to show that they:",
      key: "decided without inspecting the cached food.",
      wrong: [
        ["had forgotten the location of those caches.", "The passage says the jays could locate caches accurately over months."],
        ["preferred peanuts to larvae in general terms.", "The birds are described as preferring larvae strongly when fresh."],
        ["were disturbed by the researchers' presence.", "No effect of observers on this part of the experiment is described."],
      ],
      why: "The third paragraph says \"the larvae had not visibly changed and the birds did not sample them; they walked past,\" which rules out judging the food on the spot.",
      steps: [
        "Read the sentence that says what the birds did not do.",
        "Ask what possibility that sentence is designed to exclude.",
      ],
      hint: "The detail rules out one obvious explanation.",
    },
    {
      subskill: "author's purpose",
      family: "purpose-of-a-paragraph",
      difficulty: "Medium",
      stem: "The author's purpose in the sixth paragraph is to:",
      key: "urge that a striking result be stated modestly.",
      wrong: [
        ["dismiss the re-hiding experiment as poorly designed.", "The design is not faulted; the caution concerns what may be concluded from it."],
        ["argue that stress explains all of the birds' caching.", "Stress is offered as one alternative for one result, not as a general account."],
        ["show that jays understand what rivals are thinking.", "The paragraph is written against that conclusion, calling the leap enormous."],
      ],
      why: "The paragraph says the leap to \"a claim about mental attribution is enormous,\" lists ordinary alternatives, and ends: \"careful researchers state the finding at the level the design supports.\"",
      steps: [
        "Identify which result the paragraph is about.",
        "Read its final sentence, which states the standard being recommended.",
      ],
      hint: "The paragraph's last sentence names the practice it endorses.",
    },
    {
      subskill: "integrate graph data",
      family: "reading-a-figure",
      difficulty: "Hard",
      stem: "According to Figure 1, how does the share of searches directed toward peanuts compare between the 4-hour delay and the 5-day delay?",
      key: "It rises by 60 percentage points, reversing the birds' initial focus on larvae.",
      wrong: [
        ["It falls by 76 percentage points as the birds abandon decayed caches.", "The 76-percentage-point drop belongs to wax moth larvae (82% to 6%), not to peanuts."],
        ["It rises by 64 percentage points to reach the same level larvae held at 4 hours.", "Peanuts rise from 18% to 78% (a 60-point increase), which stays 4 points below larvae's 82%."],
        ["It remains near 18% because the birds prefer wax moth larvae at both delays.", "At the 5-day delay, peanut searches jump from 18% to 78% as birds avoid decayed larvae."],
      ],
      why: "Figure 1 shows peanut searches increasing from 18% at the 4-hour delay to 78% at the 5-day delay — a rise of 60 percentage points — while larvae searches drop from 82% to 6%, reversing the birds' focus as described in the second paragraph.",
      steps: [
        "Read both light bars (peanuts) in Figure 1: 18% at 4 hours and 78% at 5 days.",
        "Subtract to find the change: 78% − 18% = 60 percentage points.",
        "Verify that this shift reverses the 4-hour preference for wax moth larvae.",
      ],
      hint: "Compare the two light bars labeled for peanuts across the two delay conditions.",
      trap: "Reporting the 76-point decrease in larvae searches instead of the 60-point increase in peanut searches.",
    },
    {
      subskill: "integrate graph data",
      family: "integrating-figure-and-text",
      difficulty: "Hard",
      stem: "Taken together, Figure 1 and the fourth paragraph show that the dramatic shift from 82% to 6% in larvae searches:",
      key: "demonstrates time-sensitive choice without settling whether jays relive an event.",
      wrong: [
        ["proves that jays rely on visible cues of decay when walking past older trays.", "The third paragraph states that the larvae had not visibly changed and the birds did not sample them."],
        ["rules out any learned rule linking food type with the passage of time.", "The fourth paragraph notes that a learned rule about decay could produce the exact same recovery shift."],
        ["confirms that episodic memory in birds operates through the same brain structure as in mammals.", "The final paragraph states that corvid forebrains diverged from mammals and do not resemble ours."],
      ],
      why: "Figure 1 quantifies the strong shift away from larvae after five days, while the fourth paragraph explains that a bird could produce this exact pattern through a learned semantic rule rather than reliving an episode — which is why critics proposed 'episodic-like' memory.",
      steps: [
        "Note what Figure 1 establishes: a sharp drop in larvae searches from 82% to 6% after five days.",
        "Read the fourth paragraph's objection: the same behavior could come from knowing a rule rather than reliving an episode.",
        "Select the choice that preserves both the demonstrated time sensitivity and the unresolved interpretive limit.",
      ],
      hint: "Combine the data reversal in Figure 1 with the critics' objection in paragraph four.",
      trap: "Treating a stark graphical contrast as conclusive proof of human-like episodic reliving.",
    },
  ],
};
