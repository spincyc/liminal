"use strict";

module.exports = {
  "id": "act-english-p026",
  "type": "informative-essay",
  "title": "Three Ways Out",
  "content": `[1] Heat moves in three ways, and a vacuum flask {1 (which many campers pack with soup)} is built to block all three. Nothing about the object is complicated. What is interesting is how {2 super thoroughly} each path has to be closed before the thing works at all.

[2] {3} {4 First,} conduction is heat traveling through a material. Convection is heat
carried by a moving fluid. Both need matter, so both stop when the matter is removed. {5} A flask is two vessels, one inside the other, joined only at the
neck, with the space between them pumped out.

[3] The vacuum is never perfect and does not {6 need to be perfect or have to
be}. What remains is thin enough that the few molecules left carry almost
nothing across. The joint at the neck is the exception, because it is solid
glass or steel and heat conducts through it steadily. {7 Made long and thin, a
manufacturer is trying to turn a short conductor into a long one.}

[4] {8 Similarly,} radiation needs no matter at all. A hot liquid emits
infrared, and infrared crosses a vacuum without difficulty. This is why the
facing surfaces are silvered: a mirrored surface emits very little and
{9 does a lot with} most of what strikes it, so the two walls trade almost no
radiation between {10 it}.

[5] {11} The stopper is the last path and the crudest. A {12 flask's} weakest
point is the one part that has to come out: it touches the liquid, the air above
it, and the room, and no vacuum surrounds any of it.

[6] A flask does not keep anything hot. It makes things cool slowly, and it does
that by closing every route out except the one it cannot close.`,
  "questions": [
    {
      "number": 1,
      "subskill": "relevance",
      "family": "delete-off-focus-aside",
      "difficulty": "Easy",
      "keep": false,
      "key": "DELETE the underlined portion.",
      "noChange": "A casual aside about camping soup interrupts a clean physics opening about heat transfer.",
      "wrong": [
        [
          "— a staple of outdoor hiking trips —",
          "Calling the flask a hiking staple still sidetracks the opening claim about blocking three paths of heat."
        ],
        [
          "that travelers carry for warm drinks",
          "Focusing on traveler convenience distracts from the physics framing of Paragraph 1."
        ]
      ],
      "why": "The opening sentence sets up a crisp three-path physics outline ('three ways... block all three'). Deleting the camping aside keeps the sentence direct and tightly focused.",
      "steps": [
        "Identify the job of the opening sentence: introducing the three routes of heat loss.",
        "Confirm that removing the parenthetical keeps grammar intact and removes off-topic clutter."
      ],
      "hint": "Ask whether a detail about campers serves an opening sentence about physics.",
      "trap": "Keeping a relatable everyday image even though it blurs the physics setup."
    },
    {
      "number": 2,
      "subskill": "style and tone",
      "family": "slang-adverb-in-science",
      "difficulty": "Medium",
      "keep": false,
      "key": "completely",
      "noChange": "The casual phrase 'super thoroughly' clashes with the essay's clean, objective scientific prose.",
      "wrong": [
        [
          "totally all the way",
          "The slang string 'totally all the way' sounds conversational and wordy."
        ],
        [
          "exhaustively and comprehensively",
          "The doubled formal adverbs are redundant and needlessly heavy."
        ]
      ],
      "why": "Plain, exact 'completely' matches the essay's spare, lucid scientific voice without casual slang or doubled formal adverbs.",
      "steps": [
        "Note the crisp, uncluttered tone of 'Nothing about the object is complicated.'",
        "Reject slang ('super thoroughly', 'totally all the way') and doubled adverbs."
      ],
      "hint": "Choose the single precise adverb that matches the surrounding prose.",
      "trap": "Picking two formal synonyms ('exhaustively and comprehensively') to avoid slang."
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "Two of the three paths shut the same way because they share a need.",
      "wrong": [
        [
          "The vacuum flask was invented by James Dewar in the late nineteenth century.",
          "The invention's history is never taken up again anywhere in the essay."
        ],
        [
          "Most domestic flasks are made of stainless steel rather than of glass.",
          "The choice of material is not what this paragraph goes on to explain."
        ],
        [
          "There are several physical principles at work inside a vacuum flask.",
          "The vague plural restates the first paragraph instead of advancing it."
        ]
      ],
      "why": "Paragraph 1 promises that all three paths must be closed. This paragraph closes two of them at once, so the opening should say why two can be taken together.",
      "steps": [
        "Note what paragraph 1 sets up: three paths, all of which must be blocked.",
        "Choose the opening that explains why this paragraph handles two."
      ],
      "hint": "The paragraph covers conduction and convection together; the opening should say why.",
      "trap": "Every choice is true about vacuum flasks, so accuracy alone cannot decide it."
    },
    {
      "number": 4,
      "subskill": "transitions",
      "family": "enumerating-paths-transition",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "However,",
          "Defining conduction introduces the first of the two paths promised in Sentence 1 rather than opposing it."
        ],
        [
          "Consequently,",
          "Conduction is not a result of shutting two paths; it is one of the paths being defined."
        ],
        [
          "Meanwhile,",
          "There is no time sequence separating Sentence 1 from the definition of conduction."
        ]
      ],
      "why": "Sentence 1 announces 'Two of the three paths can be shut the same way.' Beginning the next sentence with 'First,' cleanly introduces conduction as the first of those paths.",
      "steps": [
        "Read Sentence 1 ('Two of the three paths') and Sentence 2 ('conduction is...').",
        "Confirm 'First,' signals enumeration while the other choices signal contrast, result, or timing."
      ],
      "hint": "Look for the transition that launches an itemized explanation.",
      "trap": "Replacing a clean NO CHANGE transition with a causal connector."
    },
    {
      "number": 5,
      "subskill": "organization",
      "family": "paragraph-placement-physics",
      "difficulty": "Medium",
      "stem": "For the sake of the logic and coherence of the essay, Paragraph 4 (on radiation) should be placed:",
      "key": "where it is now, contrasting radiation with the matter-dependent paths covered in Paragraphs 2 and 3.",
      "wrong": [
        [
          "before Paragraph 2, so radiation is explained before readers know why a vacuum is pumped out.",
          "Paragraph 4 opens 'By contrast, radiation needs no matter at all,' which depends on Paragraphs 2–3 establishing matter-based transfer."
        ],
        [
          "between Paragraphs 2 and 3, separating the pumped-out vacuum from how thin that vacuum is.",
          "Paragraph 3 opens 'The vacuum is never perfect,' linking directly to the pumped-out space at the end of Paragraph 2."
        ],
        [
          "after Paragraph 6, so silvered walls appear after the essay concludes that a flask cannot close every route.",
          "Paragraph 6 closes the entire essay by summing up all routes, including the stopper from Paragraph 5."
        ]
      ],
      "why": "Paragraph 4 opens 'By contrast, radiation needs no matter at all,' explicitly pivoting from the matter-based conduction and convection examined in Paragraphs 2 and 3 before Paragraph 5 turns to the stopper.",
      "steps": [
        "Check the opening transition of Paragraph 4 ('By contrast, radiation needs no matter at all').",
        "Check Paragraph 3's direct link to Paragraph 2 ('The vacuum'). Only the current order preserves both links."
      ],
      "hint": "Use the opening cues of Paragraphs 3 and 4 to verify the chain.",
      "trap": "Splitting Paragraphs 2 and 3 even though Paragraph 3 opens with 'The vacuum.'"
    },
    {
      "number": 6,
      "subskill": "conciseness",
      "family": "doubled-phrasing",
      "difficulty": "Easy",
      "keep": false,
      "key": "need to be",
      "noChange": "'Perfect' repeats the previous clause and 'or have to be' repeats 'need to be.'",
      "wrong": [
        [
          "need to be perfect",
          "The adjective repeats the word the first half of the sentence just used."
        ],
        [
          "have to be or need to be",
          "Two identical constructions remain where one says everything."
        ]
      ],
      "why": "The clause before it has already supplied 'perfect,' and the elliptical 'need to be' carries it forward without repeating it.",
      "steps": [
        "Read the first half of the sentence and note the adjective it establishes.",
        "Leave that adjective implied rather than restating it."
      ],
      "hint": "The sentence can end on 'be' because the reader already has the missing word.",
      "trap": "Restating the adjective feels clearer, which is how redundancy survives."
    },
    {
      "number": 7,
      "subskill": "modifiers",
      "family": "dangling-participle",
      "difficulty": "Hard",
      "keep": false,
      "key": "Made long and thin, the neck becomes a long conductor rather than a short one.",
      "noChange": "The opening phrase describes the neck, but the noun after the comma is a manufacturer.",
      "wrong": [
        [
          "Making it long and thin, the neck becomes a long conductor rather than a short one.",
          "The active form makes the neck do the shaping to itself."
        ],
        [
          "Made long and thin, turning a short conductor into a long one is the aim.",
          "The phrase now describes 'turning,' which is not what gets made long and thin."
        ]
      ],
      "why": "A participial phrase at the head of a sentence attaches to the first noun after the comma. The neck is what is made long and thin, so the neck has to be that noun.",
      "steps": [
        "Ask what is made long and thin. The neck is.",
        "Rewrite so 'the neck' follows the comma."
      ],
      "hint": "Read the opening phrase, then the first noun after the comma, and see if they match.",
      "trap": "A manufacturer really does the shaping, which makes the original read as accurate."
    },
    {
      "number": 8,
      "subskill": "transitions",
      "family": "comparison-versus-contrast-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "By contrast,",
      "noChange": "'Similarly' claims a likeness, but radiation differs from the two paths just described.",
      "wrong": [
        [
          "Consequently,",
          "Radiation's independence from matter is not caused by the vacuum."
        ],
        [
          "For instance,",
          "Radiation is not an example of conduction or convection but a third path."
        ]
      ],
      "why": "Paragraphs 2 and 3 close two paths by removing matter. This paragraph introduces the one path removing matter does not touch, so the transition marks opposition.",
      "steps": [
        "Ask what makes radiation different from the first two paths.",
        "Choose the transition that marks that difference."
      ],
      "hint": "The sentence says radiation needs no matter, which is the opposite of the last two.",
      "trap": "The three paths are parallel in the essay's structure, which makes 'Similarly' feel apt."
    },
    {
      "number": 9,
      "subskill": "precision",
      "family": "vague-verb-phrase",
      "difficulty": "Medium",
      "keep": false,
      "key": "reflects",
      "noChange": "'Does a lot with' names no action in the sentence explaining the mechanism.",
      "wrong": [
        [
          "handles",
          "The verb is shorter but still names no specific behavior."
        ],
        [
          "deals with in some way",
          "The phrasing is vaguer than the original it was meant to fix."
        ]
      ],
      "why": "A mirrored surface does one specific thing to incoming radiation, and it is the opposite of emitting. Naming it is what makes the sentence's contrast work.",
      "steps": [
        "Ask what a mirror does to radiation striking it.",
        "Use the verb that names it."
      ],
      "hint": "The verb is the pair to 'emits' earlier in the same clause.",
      "trap": "'Does a lot with' is idiomatic enough that the sentence does not sound wrong."
    },
    {
      "number": 10,
      "subskill": "pronouns",
      "family": "plural-antecedent",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "themselves",
          "A reflexive needs the walls to be both subject and object of the same verb."
        ],
        [
          "those",
          "The demonstrative points outward rather than back to a noun in the sentence."
        ]
      ],
      "why": "The pronoun refers to 'the two walls,' the plural subject of the clause it sits in, so the plural object pronoun is correct.",
      "steps": [
        "Find what trades radiation: the two walls.",
        "Match the pronoun to that noun in number."
      ],
      "hint": "'Between' requires more than one thing.",
      "trap": "'Radiation' is singular and sits immediately before the pronoun.",
      "key": "them",
      "noChange": "The singular pronoun cannot stand for the plural 'the two walls.'"
    },
    {
      "number": 11,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, best supports the essay's point that the stopper is the path that cannot be closed?",
      "key": "A flask that could be sealed permanently would keep its contents hot for days, and would also be useless.",
      "wrong": [
        [
          "Modern stoppers are usually molded from polypropylene or silicone rubber.",
          "The material of the stopper says nothing about why the path stays open."
        ],
        [
          "Heat lost through the stopper can be reduced by preheating the flask first.",
          "Preheating changes the starting temperature rather than the route out."
        ],
        [
          "The stopper also prevents the contents from spilling when the flask is carried.",
          "A second function of the stopper does not explain why its path is unavoidable."
        ]
      ],
      "why": "The paragraph claims this path is structural rather than an oversight. Only the choice showing that closing it would defeat the object explains why it stays open.",
      "steps": [
        "Name the claim: this route is not a design failure but a requirement.",
        "Keep the choice that shows the alternative is unusable."
      ],
      "hint": "The support has to explain why nobody has fixed it.",
      "trap": "The material choice is the most technical and answers a question the essay is not asking."
    },
    {
      "number": 12,
      "subskill": "apostrophes",
      "family": "singular-possessive",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "flasks",
          "The bare plural shows no possession, so the weak point belongs to nothing."
        ],
        [
          "flasks'",
          "The plural possessive contradicts the singular 'A' in front of it."
        ],
        [
          "flask",
          "The singular is right in number but marks no possessive relationship."
        ]
      ],
      "why": "One flask owns the weak point, so the noun takes the singular possessive: apostrophe, then s.",
      "steps": [
        "Note the singular article in front of the noun.",
        "Keep the singular possessive that agrees with it."
      ],
      "hint": "The article before the noun tells you how many owners there are.",
      "trap": "The plural and the possessive sound identical, so the ear gives no signal."
    },
    {
      "number": 13,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to explain a device by naming what it fails to do. Would this essay accomplish that goal?",
      "key": "Yes, because it closes by saying a flask does not keep anything hot and names the one route it cannot shut.",
      "wrong": [
        [
          "Yes, because it explains that the vacuum inside a flask is never perfect.",
          "An imperfect vacuum is described as sufficient, not as a failure of the device."
        ],
        [
          "No, because the essay describes three separate mechanisms the flask successfully blocks.",
          "Those successes are what make the single unclosed route the essay's point."
        ],
        [
          "No, because the stopper is presented as a necessary feature rather than a defect.",
          "Being necessary is precisely why the failure is permanent rather than fixable."
        ]
      ],
      "why": "The last paragraph states outright that a flask does not keep anything hot, only slows the cooling, and that it works by closing every route but one.",
      "steps": [
        "Read the final paragraph and note what it denies.",
        "Keep the reason that names both the denial and the unclosed path."
      ],
      "hint": "The essay's last sentence answers the question directly.",
      "trap": "Two wrong choices cite real successes and treat them as contradicting the goal."
    },
    {
      "number": 14,
      "subskill": "conclusions",
      "family": "closing-reframe-function",
      "difficulty": "Hard",
      "stem": "Which choice best describes how the final paragraph (“A flask does not keep anything hot. It makes things cool slowly, and it does that by closing every route out except the one it cannot close.”) functions in the essay?",
      "key": "It reframes the flask around the three blocked routes and the stopper leak.",
      "wrong": [
        [
          "It argues that manufacturers should redesign vacuum flasks to seal stoppers permanently.",
          "Paragraph 5 notes that a permanently sealed flask would be useless, and Paragraph 6 proposes no redesign."
        ],
        [
          "It introduces radiation as a fourth heat-transfer path overlooked in earlier paragraphs.",
          "Radiation was already one of the three paths examined in Paragraph 4, not a new fourth path."
        ],
        [
          "It withdraws Paragraph 1's claim that heat travels by conduction, convection, and radiation.",
          "Paragraph 6 builds directly on those three paths rather than contradicting them."
        ]
      ],
      "why": "The closing reframes everyday intuition ('keeps things hot') into exact physics ('makes things cool slowly') while tying back to the three routes from Paragraph 1 and the stopper from Paragraph 5.",
      "steps": [
        "Check what the final two sentences echo: closing every route (Paragraphs 1–4) except the stopper (Paragraph 5).",
        "Eliminate choices that invent a redesign proposal or contradict earlier paragraphs."
      ],
      "hint": "Connect 'closing every route out except the one it cannot close' to Paragraphs 1 through 5.",
      "trap": "Mistaking the stopper exception for a call to redesign flasks."
    }
  ]
};
