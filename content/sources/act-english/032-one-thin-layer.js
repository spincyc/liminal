"use strict";

module.exports = {
  "id": "act-english-p032",
  "type": "process-narrative",
  "title": "One Thin Layer",
  "content": `[1] {1 Planted in a garden a Honeycrisp seed} will grow into an apple
tree. It will not grow into a Honeycrisp. Apples do not come true from seed, and
each tree of a named variety in an orchard is a clone whose fruit matches the parent closer {2 than any seed-grown apple}. Grafting can preserve a variety through generations of trees; some old
varieties have been propagated this way for more than two hundred years.

[2] {3} The joining is called grafting, and the whole operation depends on a
single layer. Between the bark and the wood of a young shoot lies a band of
dividing cells a fraction of a millimeter {4 thick and very thin indeed}, called
the cambium. It {5 was} what makes new wood and new bark. If the cambium of the
cutting meets the cambium of the rootstock, the two will knit. If it does not, nothing happens at all.

[3] The work is done in late winter, while both pieces are dormant. A scion — a
pencil-thick length of last year's growth from the tree being copied — is cut
with a long sloping face. {6 Cut to match the scion, the grafter then splits
each face partway.} The two pieces interlock and hold themselves together.

[4] {7 Similarly,} the cut faces are pressed together with their edges
{8 aligned, alignment is the entire operation}. If the scion is thinner than the
stock, the grafter lines up one side rather than {9 doing it in the middle},
because a centered scion {10 — misaligned with the stock's outer ring,} has its cambium touching nothing.

[5] {11} The joint is wrapped and sealed against drying, and then it is left
alone. A graft that is {12 checked, unwrapped, and you adjust it} is a graft that
fails.`,
  "questions": [
    {
      "number": 1,
      "subskill": "commas",
      "family": "introductory-participle-comma",
      "difficulty": "Easy",
      "keep": false,
      "key": "Planted in a garden, a Honeycrisp seed",
      "noChange": "The introductory participial phrase runs into the subject with no comma.",
      "wrong": [
        [
          "Planted in a garden a Honeycrisp seed,",
          "The comma now falls after the subject and before its own verb."
        ],
        [
          "Planted, in a garden, a Honeycrisp seed",
          "The commas isolate the prepositional phrase and leave the clause boundary unmarked."
        ]
      ],
      "why": "'Planted in a garden' opens the sentence and describes the seed. A comma marks where the phrase ends and the main clause begins.",
      "steps": [
        "Find where the opening phrase stops: after 'garden.'",
        "Place a single comma there."
      ],
      "hint": "A participial phrase opening a sentence is followed by one comma.",
      "trap": "The phrase is short enough that punctuating it feels fussy."
    },
    {
      "number": 2,
      "subskill": "comparisons",
      "family": "illogical-comparison-fruit-vs-tree",
      "difficulty": "Medium",
      "keep": false,
      "key": "than that of any seed-grown apple tree",
      "noChange": "Comparing 'whose fruit' to 'any seed-grown apple' blurs fruit with tree and uses an imprecise parallel.",
      "wrong": [
        [
          "as that of any seed-grown apple tree",
          "Comparative 'closer' requires 'than,' not 'as.'"
        ],
        [
          "than any seed-grown apple trees",
          "Plural 'trees' still compares fruit directly against whole trees rather than against their fruit."
        ]
      ],
      "why": "The subject of the comparison is 'whose fruit.' Using 'than that [the fruit] of any seed-grown apple tree' matches fruit to fruit cleanly.",
      "steps": [
        "Find what is being compared: 'whose fruit.'",
        "Match it with 'than that of any seed-grown apple tree' so fruit is compared with fruit."
      ],
      "hint": "Use 'that of' to refer back to a singular noun ('fruit') in a comparison.",
      "trap": "Comparing 'fruit' directly to 'apple trees' or replacing 'than' with 'as.'"
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "Keeping a variety alive therefore means joining wood to wood, and that turns out to hang on one thin layer.",
      "wrong": [
        [
          "Apple trees belong to the rose family and are grown on every continent but Antarctica.",
          "The tree's botanical family is never taken up again anywhere in the essay."
        ],
        [
          "Commercial orchards usually replace their trees every twenty to thirty years.",
          "Orchard economics are not what this paragraph goes on to explain."
        ],
        [
          "There are a number of methods a grafter can choose between.",
          "The vague plural promises a survey where the paragraph describes one requirement."
        ]
      ],
      "why": "Paragraph 1 establishes that varieties survive only as cuttings. This paragraph explains what makes joining a cutting to a root work, so the opening should connect the two.",
      "steps": [
        "Note that grafting preserves a named variety through successive trees.",
        "Choose the opening that turns that fact into this paragraph's problem."
      ],
      "hint": "The paragraph is about one layer; the opening should point at it.",
      "trap": "Every choice is true about apples, so accuracy alone cannot decide it."
    },
    {
      "number": 4,
      "subskill": "conciseness",
      "family": "doubled-phrasing",
      "difficulty": "Easy",
      "keep": false,
      "key": "thick",
      "noChange": "'Very thin indeed' repeats the measurement the sentence has already given exactly.",
      "wrong": [
        [
          "thick and very thin",
          "The two halves still describe the same dimension twice."
        ],
        [
          "thick, very thin indeed",
          "Punctuating the repetition does not remove it."
        ]
      ],
      "why": "'A fraction of a millimeter' has already stated the thickness precisely. A vague restatement adds nothing and weakens the number.",
      "steps": [
        "Notice the sentence has already measured the layer.",
        "Cut the phrase that measures it again, less well."
      ],
      "hint": "A precise figure does not need a vague adjective after it.",
      "trap": "The repetition sounds emphatic, and the layer's thinness is the point."
    },
    {
      "number": 5,
      "subskill": "verb forms",
      "family": "present-tense-for-a-standing-fact",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "has been",
          "The present perfect implies a span that began and might end."
        ],
        [
          "is being",
          "The progressive suggests a temporary state rather than what the cambium is."
        ]
      ],
      "why": "The sentence states what the cambium always does, and every verb around it is in the simple present.",
      "steps": [
        "Check the tense of the neighboring verbs: 'lies,' 'meets,' 'happens.'",
        "Choose the verb in that tense."
      ],
      "hint": "A biological property does not belong to any particular time.",
      "trap": "The next paragraph shifts to describing a procedure, which invites a different tense.",
      "key": "is",
      "noChange": "The past tense would confine a permanent property of the cambium to some earlier time."
    },
    {
      "number": 6,
      "subskill": "modifiers",
      "family": "dangling-participle",
      "difficulty": "Hard",
      "keep": false,
      "key": "Cut to match the scion, the rootstock is then split partway across its face.",
      "noChange": "The opening phrase describes the rootstock, but the noun after the comma is 'the grafter.'",
      "wrong": [
        [
          "Cutting to match the scion, the rootstock is then split partway across its face.",
          "The active participle makes the rootstock perform the cutting instead of receive it."
        ],
        [
          "Cut to match the scion, the grafter's next task is to split each face partway.",
          "The opening description now attaches to the task, not to the piece of wood that was cut."
        ]
      ],
      "why": "A participial phrase at the head of a sentence attaches to the first noun after the comma. The rootstock is cut to match; the grafter is not.",
      "steps": [
        "Ask what is cut to match the scion. The rootstock is.",
        "Rewrite so 'the rootstock' follows the comma."
      ],
      "hint": "Read the opening phrase, then the first noun after the comma, and see if they match.",
      "trap": "The grafter really does the cutting, which makes the original read as accurate."
    },
    {
      "number": 7,
      "subskill": "transitions",
      "family": "sequence-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Only then",
      "noChange": "'Similarly' claims a likeness, but this is the step that follows the shaping.",
      "wrong": [
        [
          "Consequently,",
          "Pressing the faces together is not caused by the splitting; it comes after it."
        ],
        [
          "Meanwhile,",
          "The faces cannot be pressed together while they are still being shaped."
        ]
      ],
      "why": "The two pieces have to be shaped before they can be joined. The transition should mark that this step waits on the last one.",
      "steps": [
        "Ask whether this step can happen during the previous one. It cannot.",
        "Choose the transition that marks a step that had to wait."
      ],
      "hint": "The essay is a sequence, and this is the join it has been building toward.",
      "trap": "'Similarly' fits the essay's step-by-step rhythm while asserting nothing."
    },
    {
      "number": 8,
      "subskill": "semicolons and colons",
      "family": "semicolon-between-balanced-clauses",
      "difficulty": "Hard",
      "keep": false,
      "key": "aligned; alignment is the entire operation",
      "noChange": "A comma alone cannot join two independent clauses of equal weight.",
      "wrong": [
        [
          "aligned; although alignment is the entire operation",
          "The semicolon is followed by a dependent 'although' clause instead of the independent clause it requires."
        ],
        [
          "aligned and alignment is the entire operation",
          "Without a comma before 'and' the two clauses run together unpunctuated."
        ]
      ],
      "why": "Both clauses are complete — what is done, and how much it matters. A semicolon joins equals and lets the second clause land as its own claim.",
      "steps": [
        "Confirm both sides stand alone as sentences. They do.",
        "Ask whether the second explains the first or judges it. It judges."
      ],
      "hint": "The second clause is the paragraph's thesis; it should not be subordinated.",
      "trap": "A semicolon may look acceptable even when the words after it form only a dependent clause."
    },
    {
      "number": 9,
      "subskill": "precision",
      "family": "vague-verb-phrase",
      "difficulty": "Medium",
      "keep": false,
      "key": "centering it",
      "noChange": "'Doing it in the middle' names no technique in a sentence about a specific choice.",
      "wrong": [
        [
          "putting it in the center",
          "The phrasing is longer and still describes rather than names."
        ],
        [
          "going down the middle with it",
          "The wording is vaguer than the original it was meant to fix."
        ]
      ],
      "why": "The sentence contrasts two placements, and the next clause names the centered scion outright. The verb has to match that noun for the contrast to hold.",
      "steps": [
        "Read the clause that follows and note the word it uses.",
        "Use the verb form of that word here."
      ],
      "hint": "The rest of the sentence already supplies the right term.",
      "trap": "'In the middle' is perfectly clear in meaning and imprecise as terminology."
    },
    {
      "number": 10,
      "subskill": "dashes and parentheses",
      "family": "paired-dashes-cause",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "(misaligned with the stock's outer ring —",
          "An opening parenthesis cannot be closed by a dash."
        ],
        [
          ", misaligned with the stock's outer ring —",
          "Opening with a comma and closing with a dash breaks the matching pair."
        ]
      ],
      "why": "A nonessential clarifying phrase inserted between subject ('a centered scion') and verb ('has') requires matching marks on both sides — here, paired dashes.",
      "steps": [
        "Check that removing the phrase leaves a complete clause: 'a centered scion has its cambium touching nothing.'",
        "Confirm both ends of the inserted phrase carry matching dashes."
      ],
      "hint": "Both boundaries of an interrupting phrase must match.",
      "trap": "Mixing a dash with a comma or parenthesis.",
      "key": "— misaligned with the stock's outer ring —",
      "noChange": "Opening with a dash and closing with a comma leaves the pair mismatched."
    },
    {
      "number": 11,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, best supports the essay's closing claim about leaving the graft alone?",
      "key": "The knitting happens in the first few weeks, and every disturbance tears cells that have just joined.",
      "wrong": [
        [
          "Grafting wax and specialized tapes are sold for sealing the joint.",
          "The materials used for sealing say nothing about why the joint must not be disturbed."
        ],
        [
          "A successful graft will usually push its first leaves within a month or so.",
          "When leaves appear is a sign of success rather than a reason for patience."
        ],
        [
          "Grafting has been practiced in orchards for at least two thousand years.",
          "The antiquity of the technique does not bear on what happens after the wrap goes on."
        ]
      ],
      "why": "The closing says a graft that is checked and adjusted fails. The support has to explain why inspection is destructive rather than merely unnecessary.",
      "steps": [
        "Read the final sentence and name what it warns against.",
        "Keep the choice that explains the damage checking would do."
      ],
      "hint": "The claim is about harm, so the support has to describe harm.",
      "trap": "The leaf choice is the most encouraging detail and answers a different question."
    },
    {
      "number": 12,
      "subskill": "parallelism",
      "family": "parallel-participle-series",
      "difficulty": "Hard",
      "keep": false,
      "wrong": [
        [
          "checked, unwrapping, and adjusted",
          "The middle item shifts to an -ing form the other two do not use."
        ],
        [
          "checked, unwrapped, and then adjustment",
          "The third item becomes a noun where the series needs a participle."
        ]
      ],
      "why": "Three past participles share the subject 'A graft' and one auxiliary, 'is.' Each has to be able to follow that auxiliary on its own.",
      "steps": [
        "Read 'A graft that is' into each of the three items in turn.",
        "Keep the version in which all three fit that frame."
      ],
      "hint": "Test a series by reading the sentence stem separately into each item.",
      "trap": "The three actions escalate, which makes varying the last one feel like emphasis.",
      "key": "checked, unwrapped, and adjusted",
      "noChange": "The third item becomes a clause with a new subject and an active verb."
    },
    {
      "number": 13,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to describe a procedure whose success depends on something too small to see clearly. Would this essay accomplish that goal?",
      "key": "Yes, because everything from the sloping cut to the off-center alignment exists to make two fractions of a millimeter meet.",
      "wrong": [
        [
          "Yes, because the work must be carried out in late winter while the wood is dormant.",
          "The timing is a condition of the work, not the thing too small to see."
        ],
        [
          "No, because the essay explains that apples do not come true from seed.",
          "That fact is why grafting is done at all, not an argument against the goal."
        ],
        [
          "No, because the grafter aligns the pieces by eye rather than with instruments.",
          "Aligning by eye is what makes the smallness of the target the whole difficulty."
        ]
      ],
      "why": "The cambium is a fraction of a millimeter thick, and every step described — the long sloping face, the interlocking split, lining up one edge instead of centring — exists to bring two such layers into contact.",
      "steps": [
        "Name the thing the essay says the operation depends on.",
        "Keep the reason that shows the other steps serving it."
      ],
      "hint": "Ask what the sloping cut and the off-center alignment are both for.",
      "trap": "One wrong choice states a real condition of the work and mistakes it for the subject."
    },
    {
      "number": 14,
      "subskill": "conclusions",
      "family": "closing-sentence-alignment",
      "difficulty": "Medium",
      "stem": "Which choice best explains why the final sentence (“A graft that is checked, unwrapped, and adjusted is a graft that fails.”) effectively concludes the essay?",
      "key": "It reinforces the paragraph's call for patience by showing that disturbing the healing cambium ruins the join.",
      "wrong": [
        [
          "It introduces a new winter pruning technique used in commercial Honeycrisp orchards.",
          "The sentence warns against unwrapping a graft, not about winter orchard pruning."
        ],
        [
          "It explains why apple trees grown from seed rarely taste like the variety they came from.",
          "Seed genetics were covered in Paragraph 1, not in the final sentence."
        ],
        [
          "It suggests that wrapping a graft tightly is unnecessary once the sloping faces align.",
          "The preceding sentence explicitly says the joint is wrapped and sealed against drying."
        ]
      ],
      "why": "Paragraph 5 stresses sealing the graft and leaving it alone so newly joined cambium cells are not torn. The closing aphorism hammers home that exact restraint.",
      "steps": [
        "Read the last two sentences of Paragraph 5 together.",
        "Match the closing warning to the paragraph's point about leaving the sealed joint undisturbed."
      ],
      "hint": "See how the closing sentence mirrors 'and then it is left alone' right before it.",
      "trap": "Attributing Paragraph 1's genetics point to Paragraph 5's closing sentence."
    }
  ]
};
