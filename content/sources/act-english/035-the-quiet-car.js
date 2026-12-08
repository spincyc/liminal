"use strict";

module.exports = {
  "id": "act-english-p035",
  "type": "informative-essay",
  "title": "A Rule Nobody Wrote",
  "content": `[1] Consider an imaginary commuter railroad. On this line, a quiet car
began as a complaint: a group of commuters asked whether one car might be set
aside for people who
did not want to hear anyone's telephone. They were regular riders who had shared
the same carriage every weekday morning for years, and what they wanted was
modest and specific. The railroad agreed to try {1 it on one
train nobody} expected it to last.

[2] {2 Similarly,} the experiment had no enforcement behind it. The quiet car had {3 fewer rules than} any other car on the line — just a single sign — and beyond the {4 railroad's} sign there was nothing but whatever
the passengers were willing to do.

[3] What happened next is the part worth recording. Passengers enforced it
themselves, through gestures nobody had agreed on in advance: a look, a tap on a
seatback, a finger raised to the {5 lips, the gestures were remarkably
consistent} from car to car. Within a few years riders who had never met were
policing {6 a standard that was unwritten and not written down}.

[4] {7 Consequently,} the railroad expanded the program and other systems
copied it. Some of them wrote rules. In this imagined case, the written versions worked less
well, because a passenger enforcing a norm acts on behalf of everyone in the
car, while a passenger citing a regulation is {8 doing something else entirely}.

[5] {9} The practice eventually reached several neighboring railroads in
this fictional region, even lines with different schedules and passenger groups. It spread by imitation rather than by policy, one
operator watching another and copying what appeared to work. {10 Copied from line to line without central
direction, passengers use the same three gestures wherever the car exists.} Nobody
{11 designed} them.`,
  "questions": [
    {
      "number": 1,
      "subskill": "commas",
      "family": "run-on-sentence",
      "difficulty": "Easy",
      "keep": false,
      "key": "it on one train. Nobody",
      "noChange": "Two complete sentences run together with no punctuation between them.",
      "wrong": [
        [
          "it on one train, nobody",
          "Adding a comma turns the run-on into a comma splice."
        ],
        [
          "it on one train nobody,",
          "The comma now falls after the new subject and before its verb."
        ]
      ],
      "why": "'The railroad agreed to try it on one train' and 'Nobody expected it to last' are both complete sentences, and nothing joins them.",
      "steps": [
        "Find where the first complete thought ends: after 'train.'",
        "Separate the two sentences with a full stop."
      ],
      "hint": "Read to the end of the first idea and check whether a new subject follows.",
      "trap": "The two halves are closely related, which makes them feel like one sentence."
    },
    {
      "number": 2,
      "subskill": "transitions",
      "family": "comparison-versus-emphasis-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Notably,",
      "noChange": "'Similarly' claims a likeness to the first paragraph, which described a request.",
      "wrong": [
        [
          "Consequently,",
          "The absence of enforcement did not follow from the railroad agreeing to try."
        ],
        [
          "Nevertheless,",
          "Nothing in the first paragraph is being conceded or contradicted."
        ]
      ],
      "why": "Paragraph 1 sets up an experiment. This paragraph points out the surprising thing about it — that nothing stood behind it — so the transition should mark that emphasis.",
      "steps": [
        "Ask what this paragraph does: it singles out an unexpected feature.",
        "Choose the transition that marks emphasis rather than resemblance."
      ],
      "hint": "The paragraph's content is a surprise, and the transition should signal one.",
      "trap": "'Similarly' is doing nothing at all, and words doing nothing are easy to read past."
    },
    {
      "number": 3,
      "subskill": "comparisons",
      "family": "fewer-versus-less",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "less rules than",
          "'Rules' is a countable plural noun, so standard usage requires 'fewer,' not 'less.'"
        ],
        [
          "fewest rules than",
          "The superlative 'fewest' cannot pair with 'than.'"
        ],
        [
          "fewer rules as",
          "Comparative 'fewer' requires 'than,' not 'as.'"
        ]
      ],
      "why": "'Rules' can be counted individually, so standard English pairs 'fewer' with 'than' rather than 'less,' 'fewest than,' or 'fewer... as.'",
      "steps": [
        "Test whether 'rules' is countable (one rule, two rules) -> use 'fewer.'",
        "Confirm 'fewer' pairs cleanly with 'than.'"
      ],
      "hint": "Use 'fewer' for countable plural nouns and pair it with 'than.'",
      "trap": "Accepting 'less rules' because it is common in casual speech."
    },
    {
      "number": 4,
      "subskill": "apostrophes",
      "family": "singular-possessive",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "railroads",
          "The bare plural shows no possession, so the sign belongs to nothing."
        ],
        [
          "railroads'",
          "The plural possessive contradicts the single railroad the essay describes."
        ],
        [
          "railroad",
          "The singular is right in number but marks no possessive relationship."
        ]
      ],
      "why": "One railroad owns the sign, so the noun takes the singular possessive: apostrophe, then s.",
      "steps": [
        "Ask how many railroads the paragraph names. One.",
        "Keep the singular possessive."
      ],
      "hint": "Count the owners before you place the apostrophe.",
      "trap": "The plural and the possessive sound identical, so the ear gives no signal."
    },
    {
      "number": 5,
      "subskill": "semicolons and colons",
      "family": "semicolon-between-balanced-clauses",
      "difficulty": "Hard",
      "keep": false,
      "key": "lips; the gestures were remarkably consistent",
      "noChange": "A comma alone cannot join two independent clauses, and this one follows a list of commas.",
      "wrong": [
        [
          "lips; although the gestures were remarkably consistent",
          "The semicolon is followed by a dependent 'although' clause instead of the independent clause it requires."
        ],
        [
          "lips, however, the gestures were remarkably consistent",
          "'However' is a conjunctive adverb, so it cannot join the two independent clauses with commas alone."
        ]
      ],
      "why": "The sentence has already run a three-item list separated by commas. A semicolon raises the separation a level so the new clause is not read as a fourth gesture.",
      "steps": [
        "Count the commas already in the sentence.",
        "Separate the independent clause with the next mark up."
      ],
      "hint": "When a sentence is already full of commas, a clause boundary needs something stronger.",
      "trap": "A semicolon may look acceptable even when the words after it form only a dependent clause."
    },
    {
      "number": 6,
      "subskill": "conciseness",
      "family": "redundant-modifier",
      "difficulty": "Easy",
      "keep": false,
      "key": "an unwritten standard",
      "noChange": "'Unwritten' and 'not written down' say the same thing, and the paragraph has said it already.",
      "wrong": [
        [
          "an unwritten standard that had not been written down",
          "The relative clause repeats the meaning of 'unwritten.'"
        ],
        [
          "a standard not written down in any written form",
          "The final phrase repeats the idea of not being written down."
        ]
      ],
      "why": "'An unwritten standard' preserves the meaning in one adjective. Each longer option repeats that adjective's meaning.",
      "steps": [
        "Identify the necessary meaning: the shared standard was unwritten.",
        "Remove words that restate the same fact without adding information."
      ],
      "hint": "State the fact once, retaining both the shared standard and its unwritten nature.",
      "trap": "Repeated wording can sound emphatic even when it adds no meaning."
    },
    {
      "number": 7,
      "subskill": "transitions",
      "family": "consequence-versus-sequence-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "In time,",
      "noChange": "'Consequently' claims the expansion followed directly from the gestures.",
      "wrong": [
        [
          "In contrast,",
          "The paragraph continues the account rather than opposing it."
        ],
        [
          "For example,",
          "Expanding the program is not an instance of passengers policing it."
        ]
      ],
      "why": "Paragraph 3 describes riders enforcing a norm. This paragraph moves the account forward by years, so the transition should mark elapsed time rather than assert a cause.",
      "steps": [
        "Ask whether the expansion followed immediately or over a period.",
        "Choose the transition that marks the passage of time."
      ],
      "hint": "The essay is a history, so its transitions are mostly about when.",
      "trap": "The two paragraphs really are connected, which makes a causal word feel earned."
    },
    {
      "number": 8,
      "subskill": "precision",
      "family": "vague-phrase",
      "difficulty": "Medium",
      "keep": false,
      "key": "informing on a neighbor",
      "noChange": "'Doing something else entirely' names nothing in the sentence that explains the difference.",
      "wrong": [
        [
          "in a different position",
          "The phrase restates that there is a difference without naming it."
        ],
        [
          "engaged in another sort of act",
          "The wording is longer and just as unspecific as the original."
        ]
      ],
      "why": "The sentence contrasts two roles, and the first is named exactly — acting on behalf of everyone in the car. The second has to be named as precisely for the contrast to work.",
      "steps": [
        "Read the first half and note how specifically it describes the role.",
        "Name the second role with the same precision."
      ],
      "hint": "The sentence explains why written rules worked worse; say what they turned people into.",
      "trap": "The vague phrase gestures at an idea the reader can supply, which feels like restraint."
    },
    {
      "number": 9,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Assuming that all the choices are true within this imagined case, which one, if added here, best supports the essay's point about how the practice spread?",
      "key": "No railroad ever published the gestures, and no passenger was ever taught them.",
      "wrong": [
        [
          "Several neighboring operators use a symbol rather than a written sign on the door.",
          "How the car is labeled is a design choice, not evidence about how enforcement spread."
        ],
        [
          "Quiet cars are usually placed at one end of a train rather than in the middle.",
          "Where the car sits in the train has no bearing on the behavior inside it."
        ],
        [
          "Ridership on the original line grew steadily through the following decade.",
          "Passenger numbers say nothing about whether the norm traveled with them."
        ]
      ],
      "why": "The essay's claim is that a standard spread without being written down or taught. The support has to state that absence directly.",
      "steps": [
        "Name the claim: the practice traveled with no central direction.",
        "Keep the choice that says nobody published or taught it."
      ],
      "hint": "The support should describe what did not happen.",
      "trap": "Each choice could be true within the imagined case without supporting the particular claim."
    },
    {
      "number": 10,
      "subskill": "modifiers",
      "family": "misattached-opening-phrase",
      "difficulty": "Hard",
      "keep": false,
      "key": "Copied from line to line without central direction, the same three gestures turn up wherever the car exists.",
      "noChange": "The opening phrase is meant to describe the gestures, but it attaches to 'passengers' instead.",
      "wrong": [
        [
          "Copying from line to line without central direction, the same three gestures turn up wherever the car exists.",
          "The active participle makes the gestures themselves perform the copying."
        ],
        [
          "Copied from line to line without central direction, passengers everywhere use the same three gestures.",
          "The modifier again describes passengers as being copied instead of the gestures."
        ]
      ],
      "why": "The gestures are copied. Making 'the same three gestures' the subject after the opening phrase attaches that description to the right noun.",
      "steps": [
        "Identify what gets copied in the example: the gestures.",
        "Place that noun after the introductory participial phrase."
      ],
      "hint": "Read the introductory phrase together with the subject that follows it.",
      "trap": "A modifier can refer to the intended noun later in the sentence while grammatically attaching to a different subject."
    },
    {
      "number": 11,
      "subskill": "verb forms",
      "family": "simple-past-in-a-historical-account",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "designs",
          "The present tense contradicts the account of how the gestures arose."
        ],
        [
          "had designed",
          "The past perfect places the designing before an earlier past that is never named."
        ],
        [
          "was designing",
          "The progressive suggests an unfinished attempt rather than an absence of design."
        ]
      ],
      "why": "The sentence reports that no act of design ever occurred, and the simple past is what states a completed absence in a historical account.",
      "steps": [
        "Ask what the sentence claims: that the designing never happened.",
        "Keep the simple past that reports it."
      ],
      "hint": "The sentence is two words long; read it as a flat statement of fact.",
      "trap": "The gestures still exist, which invites a present tense for the verb about their origin."
    },
    {
      "number": 12,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to write an essay about a rule that worked better for never having been written. Would this essay accomplish that goal?",
      "key": "Yes, because it reports that the written versions worked less well and explains what writing them changed.",
      "wrong": [
        [
          "Yes, because the quiet car spread to several railroads with different passenger groups.",
          "Its spread shows the idea traveled, not that being unwritten is what made it work."
        ],
        [
          "No, because the railroad did eventually expand the program across its network.",
          "Expansion is not the same as codification, and the essay distinguishes the two."
        ],
        [
          "No, because a sign was posted in the car from the very first experiment.",
          "A sign naming the car is not a rule with enforcement behind it."
        ]
      ],
      "why": "The essay states that systems which wrote rules did worse, and explains why: enforcing a norm is acting for everyone in the car, while citing a regulation is informing on a neighbor.",
      "steps": [
        "Find the sentence comparing written and unwritten versions.",
        "Keep the reason that names both the outcome and the cause."
      ],
      "hint": "The fourth paragraph makes the comparison explicitly.",
      "trap": "One wrong choice cites the essay's most impressive fact, which is about reach rather than mechanism."
    },
    {
      "number": 13,
      "subskill": "conclusions",
      "family": "closing-sentence-effect",
      "difficulty": "Medium",
      "stem": "Which choice best explains the effect of the essay's final sentence (“Nobody designed them.”)?",
      "key": "It sharpens the title's irony by crediting riders' unspoken norms over policy.",
      "wrong": [
        [
          "It reveals that the commuter railroad eventually canceled the quiet-car experiment on all lines.",
          "Paragraph 5 says the practice spread across neighboring railroads rather than being canceled."
        ],
        [
          "It argues that transit agencies should pass stricter fines against passengers who make phone calls.",
          "Paragraph 4 says written rules worked less well than informal norms, and the closing urges no fines."
        ],
        [
          "It questions whether the three hand gestures described in Paragraph 3 were actually consistent.",
          "The sentence right before it says passengers use the exact same three gestures across lines."
        ]
      ],
      "why": "'Nobody designed them' echoes the title ('A Rule Nobody Wrote') and caps the essay's thesis: shared social norms spread reliably by imitation without central policy.",
      "steps": [
        "Check what 'them' refers to (the same three gestures) and how the closing echoes the title.",
        "Eliminate choices that contradict Paragraphs 4–5."
      ],
      "hint": "Compare the closing three words with the essay's title, 'A Rule Nobody Wrote.'",
      "trap": "Inventing a policy call for stricter enforcement when Paragraph 4 argues the opposite."
    }
  ]
};
