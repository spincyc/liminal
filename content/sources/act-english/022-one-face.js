"use strict";

module.exports = {
  "id": "act-english-p022",
  "type": "informative-essay",
  "title": "Once Every Orbit",
  "content": `[1] The Moon keeps one face turned toward the Earth. It is often said
that this means the Moon {1 doesn't spin at all}, and the opposite is true: it
rotates exactly once for every orbit it completes, which is the only {2 setup} that keeps the same side pointed at us.

[2] {3} {4 Specifically,} the Earth's gravity pulls harder on the near side of the Moon than on the far side. That difference stretches the Moon slightly along the line
between the two {5 bodies, raising a bulge on each end of it on both sides}.
Rock is not perfectly rigid, so the bulge takes time to form and time to relax. {6}

[3] Early in its history the Moon spun faster than it orbited, so its bulge was
carried a little ahead of the line joining the two bodies. Dragged slightly ahead by the rotation, the bulge gave the Earth's pull something to brake against. {7}
The braking lasted as long as the mismatch did. It ended when the spin and the
orbit matched, because at that point the bulge stopped moving relative to the
Earth and there was nothing left to drag against.

[4] {8 Consequently,} we do not see exactly half the Moon. Its orbit is
elliptical and {9 their} axis is tilted, so it appears to rock from side to side
and nod up and down across a {10 while}. This libration brings about fifty-nine
percent of the surface into view over time; the rest of it went unseen by
anyone until 1959.

[5] {11} The same process is at work on the Earth. Tides raised by the Moon are
{12 slowing our rotation, lengthening the day by about two milliseconds a century, and the Moon is pushed away by roughly four centimeters a year}.

[6] Given enough time the Earth would become locked to the Moon in turn. There
is not enough time. The Sun will interrupt first.`,
  "questions": [
    {
      "number": 1,
      "subskill": "style and tone",
      "family": "informal-contraction-in-science",
      "difficulty": "Easy",
      "keep": false,
      "key": "does not rotate",
      "noChange": "The informal contraction 'doesn't' and casual 'spin at all' clash with the formal astronomy voice.",
      "wrong": [
        [
          "never twirls around once",
          "'Twirls around' is overly playful for an astronomy explanation of orbital mechanics."
        ],
        [
          "experiences zero axial rotation",
          "The stiff technical phrasing breaks the clean parallel with 'it rotates' right after the colon."
        ]
      ],
      "why": "The clause right after the colon reads 'it rotates exactly once for every orbit.' Using 'does not rotate' maintains both the clear scientific register and the direct verbal echo.",
      "steps": [
        "Look at the clause immediately after the colon: 'it rotates exactly once.'",
        "Match that exact verb and calm scientific register."
      ],
      "hint": "Look just past the colon to see the verb the sentence is setting up.",
      "trap": "Choosing 'experiences zero axial rotation' because it sounds more technical than 'does not rotate.'"
    },
    {
      "number": 2,
      "subskill": "style and tone",
      "family": "colloquial-noun-in-astronomy",
      "difficulty": "Medium",
      "keep": false,
      "key": "arrangement",
      "noChange": "The casual word 'setup' feels too informal for an explanatory essay on planetary mechanics.",
      "wrong": [
        [
          "deal",
          "The conversational noun 'deal' clashes even more sharply with the astronomical subject."
        ],
        [
          "orbital-rotational configurational schema",
          "The piled-up jargon is clumsy and unnatural in clear explanatory prose."
        ]
      ],
      "why": "'Arrangement' matches the essay's lucid, measured scientific register without drifting into slang ('setup', 'deal') or opaque jargon.",
      "steps": [
        "Compare the tone of the paragraph: precise, uncluttered science writing.",
        "Eliminate casual nouns and overly tangled jargon."
      ],
      "hint": "Choose the standard, precise noun that fits calmly beside 'orbit' and 'rotates.'",
      "trap": "Thinking the longest technical-sounding noun phrase is best in a science passage."
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "Nothing arranged that neatly happens by accident, and this one did not.",
      "wrong": [
        [
          "The Moon is roughly a quarter of the Earth's diameter and has no atmosphere.",
          "The Moon's size and airlessness are never taken up again anywhere in the essay."
        ],
        [
          "Astronomers have measured the Moon's rotation with considerable precision.",
          "How the rotation was measured is not what this paragraph goes on to explain."
        ],
        [
          "There are several forces acting on the Earth-Moon system at any given moment.",
          "The vague plural promises a survey where the paragraph traces one mechanism."
        ]
      ],
      "why": "Paragraph 1 establishes a suspiciously exact match between spin and orbit. This paragraph begins explaining how that match came about, so the opening should raise the question.",
      "steps": [
        "Note what paragraph 1 leaves unexplained: why the two periods are identical.",
        "Choose the opening that turns that coincidence into the paragraph's subject."
      ],
      "hint": "The paragraph explains a cause, so its first sentence should point at the effect.",
      "trap": "Every choice is true about the Moon, so accuracy alone cannot decide it."
    },
    {
      "number": 4,
      "subskill": "transitions",
      "family": "explanation-transition",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "However,",
          "Explaining Earth's uneven gravitational pull develops Sentence 1 rather than contradicting it."
        ],
        [
          "Meanwhile,",
          "Gravity's gradient is the mechanism itself, not a simultaneous side event."
        ],
        [
          "Nevertheless,",
          "Nothing in Sentence 2 runs against Sentence 1's claim that tidal locking is no accident."
        ]
      ],
      "why": "Sentence 1 asserts that tidal locking did not happen by accident, and Sentence 2 immediately begins explaining the exact physical cause. 'Specifically,' links the claim to the gravitational mechanism.",
      "steps": [
        "Check how Sentence 2 follows Sentence 1: it begins spelling out the physical cause.",
        "Keep 'Specifically,' and reject transitions of contrast or simultaneity."
      ],
      "hint": "Ask whether Sentence 2 opposes Sentence 1 or starts explaining it.",
      "trap": "Changing a valid NO CHANGE transition just to avoid picking A."
    },
    {
      "number": 5,
      "subskill": "conciseness",
      "family": "stacked-redundancy",
      "difficulty": "Easy",
      "keep": false,
      "key": "bodies, raising a bulge on each end",
      "noChange": "'Of it' and 'on both sides' each repeat what 'on each end' already says.",
      "wrong": [
        [
          "bodies, raising a bulge on each end of it",
          "'Of it' restates a possessor the sentence has already named."
        ],
        [
          "bodies, raising a bulge on both sides of it",
          "The phrasing is no shorter and still carries the extra pronoun."
        ]
      ],
      "why": "'On each end' already specifies two positions on the Moon named earlier in the sentence. Both additions restate part of that.",
      "steps": [
        "Strike each phrase that repeats information already in the sentence.",
        "Keep the shortest version that still locates the bulges."
      ],
      "hint": "Two separate redundancies are stacked here, not one.",
      "trap": "The extra phrases read as clarification, which is how padding survives revision."
    },
    {
      "number": 6,
      "subskill": "relevance",
      "family": "irrelevant-astronomy-trivia",
      "difficulty": "Medium",
      "stem": "At this point, the writer is considering adding the following true sentence: “Apollo astronauts later brought back more than eight hundred pounds of lunar rock samples.” Should the writer make this addition?",
      "key": "No, because Apollo sample collection distracts from how rock elasticity slows the tidal bulge.",
      "wrong": [
        [
          "Yes, because it proves the Moon's crust is made of solid rock rather than liquid ocean.",
          "The paragraph already treats lunar rock as established and focuses on its finite rigidity."
        ],
        [
          "Yes, because it explains why the bulge lagged ahead of the Earth-Moon line in Paragraph 3.",
          "Sample weights collected by astronauts do not explain why rock takes time to deform."
        ],
        [
          "No, because the essay indicates that no spacecraft visited or photographed the Moon until 1959.",
          "Paragraph 4 says the far side went unseen until 1959, not that Apollo never landed later."
        ]
      ],
      "why": "Paragraph 2 builds a tight physical chain: differential gravity -> tidal bulge -> delayed rock response. Inserting Apollo sample weights breaks that chain right before Paragraph 3 uses the lag.",
      "steps": [
        "Identify Paragraph 2's job: setting up the lagging rock bulge used in Paragraph 3.",
        "Confirm Apollo sample weights are off-topic and verify the 'No' rationale is faithful to the passage."
      ],
      "hint": "A true lunar fact still fails if it interrupts a step-by-step physical mechanism.",
      "trap": "Accepting an Apollo fact simply because the sentence before mentions 'Rock.'"
    },
    {
      "number": 7,
      "subskill": "organization",
      "family": "paragraph-logic-placement",
      "difficulty": "Hard",
      "stem": "If the writer were to delete Paragraph 3 entirely, the essay would primarily lose:",
      "key": "how tidal friction slowed the Moon's spin until it matched its orbit.",
      "wrong": [
        [
          "the observation that the Moon always shows roughly the same face from Earth.",
          "That basic observation is stated in Paragraph 1 and would remain intact."
        ],
        [
          "the explanation of why libration reveals about fifty-nine percent of the lunar surface.",
          "Libration and the fifty-nine percent figure are explained in Paragraph 4."
        ],
        [
          "the statement that lunar tides are gradually lengthening Earth's own day.",
          "Earth's slowing rotation is covered separately in Paragraph 5."
        ]
      ],
      "why": "Paragraph 2 creates the delayed bulge, and Paragraph 3 supplies the crucial braking mechanism explaining how that offset bulge actually slowed the Moon's early spin down to a one-to-one lock.",
      "steps": [
        "Summarize Paragraph 3's distinct contribution: turning the offset bulge into a rotational brake.",
        "Reject options describing content located in Paragraphs 1, 4, or 5."
      ],
      "hint": "Separate what Paragraph 3 proves from what Paragraphs 1, 4, and 5 cover.",
      "trap": "Selecting a memorable fact from another paragraph instead of Paragraph 3's core mechanism."
    },
    {
      "number": 8,
      "subskill": "transitions",
      "family": "consequence-versus-concession-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Even so,",
      "noChange": "'Consequently' says the partial view follows from the locking, but it qualifies it.",
      "wrong": [
        [
          "Similarly,",
          "Seeing more than half the Moon is not like the braking described before it."
        ],
        [
          "For example,",
          "Libration is not an instance of tidal locking but a departure from it."
        ]
      ],
      "why": "Paragraph 3 ends with the Moon locked. This paragraph concedes that the lock is not quite perfect, so the transition marks a qualification rather than a result.",
      "steps": [
        "Ask whether this paragraph follows from the last or complicates it.",
        "Choose the transition that concedes."
      ],
      "hint": "The sentence begins 'we do not,' which is the shape of an exception.",
      "trap": "'Consequently' sounds rigorous and asserts the opposite of what the paragraph does."
    },
    {
      "number": 9,
      "subskill": "pronouns",
      "family": "possessive-pronoun-agreement",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "it's",
          "'It's' means 'it is,' which cannot precede the noun 'axis.'"
        ],
        [
          "its'",
          "The possessive pronoun 'its' takes no apostrophe; 'its'' is not a standard form."
        ]
      ],
      "why": "The axis belongs to the Moon, a singular noun, so the singular possessive pronoun is correct — and it takes no apostrophe.",
      "steps": [
        "Ask whose axis is tilted: the Moon's.",
        "Use the singular possessive pronoun, with no apostrophe."
      ],
      "hint": "Try reading it as 'it is' — if that fails, the possessive is right.",
      "trap": "The parallel 'Its orbit' earlier in the sentence makes the second instance easy to skim.",
      "key": "its",
      "noChange": "The plural possessive does not agree with the singular noun 'the Moon.'"
    },
    {
      "number": 10,
      "subskill": "precision",
      "family": "vague-time-word",
      "difficulty": "Medium",
      "keep": false,
      "key": "month",
      "noChange": "'A while' gives no period in a sentence describing a regular cycle.",
      "wrong": [
        [
          "period of time",
          "The phrase names a duration without saying what it is."
        ],
        [
          "fairly long stretch",
          "The wording is vaguer than the original and adds a judgment."
        ]
      ],
      "why": "Libration completes its cycle over one orbit, and the paragraph is describing a repeating motion, so the sentence has to name the period.",
      "steps": [
        "Ask over what interval the rocking and nodding repeat.",
        "Name that interval."
      ],
      "hint": "The Moon's orbit gives you the unit.",
      "trap": "'A while' reads as deliberate vagueness rather than a missing number."
    },
    {
      "number": 11,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, best prepares the reader for the claim that follows?",
      "key": "Locking is not something that happened to the Moon alone; it is a process still running.",
      "wrong": [
        [
          "The Moon's gravitational pull is roughly a sixth as strong as the Earth's at the surface.",
          "Comparative surface gravity has no bearing on whether the process is ongoing."
        ],
        [
          "Ocean tides on Earth are the most familiar consequence of the Moon's gravity.",
          "Naming a familiar effect does not establish that the effect is still changing anything."
        ],
        [
          "The Earth completes one rotation roughly every twenty-four hours at present.",
          "The current day length is what the next sentence changes, not what sets it up."
        ]
      ],
      "why": "The sentence that follows applies the same mechanism to the Earth. The setup has to say that the mechanism did not stop when the Moon locked.",
      "steps": [
        "Read the sentence after the blank and name what it assumes.",
        "Keep the choice that supplies that assumption."
      ],
      "hint": "The paragraph turns from a finished process to an unfinished one.",
      "trap": "The tides choice mentions the right force and says nothing about time."
    },
    {
      "number": 12,
      "subskill": "parallelism",
      "family": "parallel-participle-series",
      "difficulty": "Hard",
      "keep": false,
      "wrong": [
        [
          "slowing our rotation, they lengthen the day by about two milliseconds a century, and pushing the Moon away by roughly four centimeters a year",
          "The middle item becomes a clause the two participles do not match."
        ],
        [
          "to slow our rotation, lengthening the day by about two milliseconds a century, and pushing the Moon away by roughly four centimeters a year",
          "The first item takes an infinitive where the others take participles."
        ]
      ],
      "why": "Three participles share the subject 'Tides' and one auxiliary, 'are.' Each has to be able to follow that auxiliary on its own for the series to hold.",
      "steps": [
        "Read 'Tides raised by the Moon are' into each item in turn.",
        "Keep the version in which all three fit that frame."
      ],
      "hint": "Test a series by reading the sentence stem separately into each item.",
      "trap": "The three effects are physically different, which makes varying the grammar feel natural.",
      "key": "slowing our rotation, lengthening the day by about two milliseconds a century, and pushing the Moon away by roughly four centimeters a year",
      "noChange": "The third item becomes an independent clause with a different subject."
    },
    {
      "number": 13,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to explain an arrangement that looks like a coincidence and is not. Would this essay accomplish that goal?",
      "key": "Yes, because it shows the matched periods being produced by a braking process that could only stop once they matched.",
      "wrong": [
        [
          "Yes, because it establishes that the Moon rotates once for every orbit it completes.",
          "That is the coincidence being explained, not the explanation of it."
        ],
        [
          "No, because libration means the Moon's rotation and orbit are not perfectly matched.",
          "Libration is an apparent rocking caused by orbital shape and tilt, not a mismatch in period."
        ],
        [
          "No, because the essay describes the Earth's tides as well as the Moon's rotation.",
          "The Earth is offered as the same process still running, which supports the goal."
        ]
      ],
      "why": "The braking depended on a mismatch between spin and orbit and necessarily stopped when the mismatch vanished. The exact match is the only stable end point, not a lucky one.",
      "steps": [
        "Name what would look like coincidence: the periods being identical.",
        "Keep the reason that explains why no other outcome was possible."
      ],
      "hint": "Ask what the braking process was still able to act on once the periods matched.",
      "trap": "One wrong choice restates the coincidence and mistakes it for the account of it."
    },
    {
      "number": 14,
      "subskill": "conclusions",
      "family": "effective-closing-evaluation",
      "difficulty": "Hard",
      "stem": "The writer is considering deleting the final paragraph (“Given enough time the Earth would become locked to the Moon in turn. There is not enough time. The Sun will interrupt first.”). Should the paragraph be kept or deleted?",
      "key": "Kept, because it completes Paragraph 5's symmetry while setting a cosmic limit.",
      "wrong": [
        [
          "Kept, because it explains why the Moon's far side was finally photographed in 1959.",
          "The 1959 milestone appears in Paragraph 4 and has nothing to do with Earth's future locking."
        ],
        [
          "Deleted, because it contradicts Paragraph 5 by denying that lunar tides slow Earth's rotation.",
          "Saying Earth will run out of time before finishing does not deny that the braking is occurring now."
        ],
        [
          "Deleted, because mentioning the Sun is scientifically irrelevant to the Earth-Moon system.",
          "The Sun's evolution genuinely bounds the timescale available for Earth to finish locking to the Moon."
        ]
      ],
      "why": "Paragraph 5 notes that the same tidal braking is slowing Earth today. Paragraph 6 answers the reader's immediate follow-up question — will Earth ever lock too? — with a crisp, memorable physical limit.",
      "steps": [
        "Check how Paragraph 6 follows Paragraph 5's statement that Earth is also slowing.",
        "Confirm Paragraph 6 answers that natural implication without contradicting Paragraph 5."
      ],
      "hint": "See how Paragraph 6 directly answers the question Paragraph 5 leaves hanging.",
      "trap": "Thinking a brief three-sentence ending is too abrupt or contradictory."
    }
  ]
};
