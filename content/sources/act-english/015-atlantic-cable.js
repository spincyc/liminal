"use strict";

module.exports = {
  "id": "act-english-p015",
  "type": "historical-account",
  "title": "Nine Years and Four Expeditions",
  "content": `[1] The first attempt was made in 1857, and it {1 fails} within days.
Four hundred miles out of Valentia Bay, the cable {2 totally snapped} under its own weight and went to the bottom, and the ships turned around.

[2] {3} The idea was not absurd. Telegraphy on land already worked, and a wire
across the Atlantic {4 were} going to cut the time between London and New York
from ten days to minutes. The trouble was that nobody had ever laid twenty-five
hundred miles of anything across two miles of {5 water, and the engineering had to be invented} while it was being used.

[3] They tried again in 1858, and that time the cable reached both shores. In
August, Queen Victoria and President Buchanan exchanged {6 greetings and
messages of goodwill with each other}, and cities on both coasts held parades.
The Queen's message took sixteen hours to send. Within three weeks the cable was
dead, {7 it's} insulation ruined. Raised too far by an operator trying to force signals through faster, the voltage destroyed the insulation. {8} For
years afterward nobody could say with certainty whether the fault lay in the cable {9 itself as an object} or in the way it had been used.

[4] {10 Meanwhile,} the failure cost more than money. Investors had been told
the Atlantic was conquered and had then watched it go silent in a month; several London papers said openly that the whole enterprise had been
a fraud.

[5] {11} The 1865 expedition broke six hundred miles short of Newfoundland. The
1866 expedition worked, and then the same ship turned around, grappled the 1865
cable up off the sea floor, and finished it as well. From 1866 there {12 were}
two.

[6] Nine years, four expeditions, and a long stretch in the middle when the only
evidence anyone could point to was a dead wire and a great many parades. Modern undersea fiber-optic cables now carry nearly all international internet traffic across the ocean floor.`,
  "questions": [
    {
      "number": 1,
      "subskill": "consistency",
      "family": "historical-tense-consistency",
      "difficulty": "Medium",
      "keep": false,
      "key": "failed",
      "noChange": "Present-tense 'fails' conflicts with the past-tense verb 'was made' in the first clause.",
      "wrong": [
        [
          "has failed",
          "Present perfect ties an 1857 shipwreck to the present rather than matching the past narrative."
        ],
        [
          "is failing",
          "Present progressive portrays a completed nineteenth-century expedition as still underway."
        ]
      ],
      "why": "The essay narrates the 1857–1866 cable expeditions in simple past tense ('was made,' 'parted,' 'went,' 'turned'). 'Failed' matches the opening clause and surrounding sentences.",
      "steps": [
        "Check the tense of 'was made' earlier in the sentence and 'parted' in the next sentence.",
        "Match that simple past tense with 'failed.'"
      ],
      "hint": "Keep both halves of the opening compound sentence in the same tense.",
      "trap": "Choosing present perfect 'has failed' as if it sounds more formal."
    },
    {
      "number": 2,
      "subskill": "style and tone",
      "family": "slang-in-historical-narrative",
      "difficulty": "Easy",
      "keep": false,
      "key": "parted",
      "noChange": "The colloquial intensifier 'totally' clashes with the essay's restrained historical narrative.",
      "wrong": [
        [
          "busted clean in half",
          "The informal idiom 'busted clean in half' jars with the formal nineteenth-century chronicle."
        ],
        [
          "suffered tensile discontinuity",
          "The stiff engineering jargon clashes with the direct narrative prose."
        ]
      ],
      "why": "The essay tells the story of the Atlantic cable in spare, factual language. The maritime term 'parted' fits both the setting and the understated tone.",
      "steps": [
        "Compare the tone of 'went to the bottom, and the ships turned around.'",
        "Reject slang ('totally snapped', 'busted') and stiff jargon ('tensile discontinuity')."
      ],
      "hint": "Pick the concise, authentic term that matches the quiet historical style.",
      "trap": "Choosing technical jargon because the topic involves engineering."
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "It is worth asking why anyone thought this could be done at all.",
      "wrong": [
        [
          "Valentia Bay lies on the southwestern coast of Ireland, facing the open Atlantic.",
          "The geography of the departure point is not what this paragraph goes on to explain."
        ],
        [
          "Samuel Morse had demonstrated his telegraph to Congress some fifteen years earlier.",
          "Morse's demonstration is background the paragraph never returns to or depends on."
        ],
        [
          "There were several notable engineering projects undertaken during this period.",
          "The vague plural promises a survey the paragraph does not deliver."
        ]
      ],
      "why": "Paragraph 1 ends with a cable on the sea floor and ships turning back. This paragraph defends the attempt as reasonable, so the opening should raise that question.",
      "steps": [
        "Note where paragraph 1 leaves the reader: with an apparent folly.",
        "Choose the opening that turns that impression into the paragraph's question."
      ],
      "hint": "The paragraph answers an objection, so its first sentence should raise it.",
      "trap": "The Valentia Bay detail connects to the previous sentence and leads nowhere after it."
    },
    {
      "number": 4,
      "subskill": "subject-verb agreement",
      "family": "subject-across-a-prepositional-phrase",
      "difficulty": "Easy",
      "keep": false,
      "key": "was",
      "noChange": "The plural verb has been matched to 'London and New York' rather than to 'a wire.'",
      "wrong": [
        [
          "are",
          "The verb is still plural and the present tense breaks the historical narration."
        ],
        [
          "have been",
          "The plural present perfect misses both the number and the past time frame."
        ]
      ],
      "why": "The subject is 'a wire,' singular. 'Across the Atlantic' is a prepositional phrase, and the noun inside one is never the subject.",
      "steps": [
        "Cross out 'across the Atlantic.'",
        "Read 'a wire … was going to cut' and confirm the match."
      ],
      "hint": "Delete the phrase between the subject and the verb before deciding.",
      "trap": "'The Atlantic' sits directly before the verb and reads as a heavy, plural-feeling noun."
    },
    {
      "number": 5,
      "subskill": "clause relationships",
      "family": "comma-splice",
      "difficulty": "Medium",
      "keep": true,
      "wrong": [
        [
          "water, the engineering had to be invented",
          "Two independent clauses are joined by a comma with no conjunction."
        ],
        [
          "water; the engineering having to be invented",
          "A semicolon requires an independent clause after it; this participial construction has no main verb."
        ],
        [
          "water; although the engineering had to be invented",
          "The semicolon cannot be followed by a dependent clause beginning with 'although.'"
        ]
      ],
      "why": "Both halves stand alone as sentences. A comma plus 'and' joins them and adds the second difficulty to the first without inventing a relationship between them.",
      "steps": [
        "Test each side of the comma as a sentence. Both stand.",
        "Add a coordinating conjunction after the comma."
      ],
      "hint": "Cover the comma and read each half aloud on its own.",
      "trap": "A linking word can make a sentence sound connected without repairing its clause structure."
    },
    {
      "number": 6,
      "subskill": "conciseness",
      "family": "doubled-phrasing",
      "difficulty": "Easy",
      "keep": false,
      "key": "greetings",
      "noChange": "'Messages of goodwill' repeats 'greetings,' and 'exchanged' already means with each other.",
      "wrong": [
        [
          "greetings with each other",
          "'Exchanged' already carries the mutual sense that 'with each other' adds."
        ],
        [
          "greetings and messages of goodwill",
          "The two nouns name the same thing in different words."
        ]
      ],
      "why": "Three redundancies are stacked: the second noun restates the first, and 'with each other' restates the verb. One noun says all of it.",
      "steps": [
        "Notice what 'exchanged' already tells you about direction.",
        "Keep one noun and cut the rest."
      ],
      "hint": "Check the verb before you read its object; the verb may already have done the work.",
      "trap": "Ceremonial language sounds appropriate for a ceremonial occasion."
    },
    {
      "number": 7,
      "subskill": "apostrophes",
      "family": "its-versus-it-is",
      "difficulty": "Easy",
      "keep": false,
      "key": "its",
      "noChange": "'It's' means 'it is,' which makes no sense before the noun 'insulation.'",
      "wrong": [
        [
          "its'",
          "There is no such form; the possessive of 'it' never takes an apostrophe."
        ],
        [
          "it is",
          "Spelling out the contraction makes the ungrammatical reading explicit."
        ]
      ],
      "why": "The insulation belongs to the cable, so the possessive pronoun 'its' is required. The possessive of 'it' is the one possessive in English that takes no apostrophe.",
      "steps": [
        "Read the underlined word as 'it is' and see whether the sentence works. It does not.",
        "Use the possessive form instead."
      ],
      "hint": "Substitute 'it is' out loud; if the sentence breaks, you need 'its.'",
      "trap": "Apostrophes mark possession almost everywhere else, which makes 'it's' feel right here."
    },
    {
      "number": 8,
      "subskill": "organization",
      "family": "sentence-placement-in-narrative",
      "difficulty": "Hard",
      "stem": "The writer wants to add the following sentence to Paragraph 3: “Crowds in New York had barely finished celebrating before the signals grew unreadable.” Where is the most logical placement?",
      "key": "Between the sentence about the Queen's sixteen-hour message and the sentence noting the cable was dead within three weeks.",
      "wrong": [
        [
          "Before the first sentence of Paragraph 3, before the 1858 cable or parades have been introduced.",
          "Referring to New York celebrations before Sentence 2 mentions parades leaves readers confused."
        ],
        [
          "After the final sentence of Paragraph 3, after years of later dispute over the fault's cause.",
          "Jumping back to the immediate post-parade weeks after discussing years of debate breaks chronology."
        ],
        [
          "At the end of Paragraph 5, after both the 1865 and 1866 cables were operating successfully.",
          "Paragraph 5 describes the working cables of 1866, eight years after the 1858 parades."
        ]
      ],
      "why": "Sentence 2 reports coastal parades and Sentence 3 notes the slow message; Sentence 4 reports the cable dying within three weeks. Placing the sentence between Sentences 3 and 4 connects the celebrations directly to the rapid failure.",
      "steps": [
        "Locate where the parades appear in Paragraph 3 (Sentence 2) and where the cable dies (Sentence 4).",
        "Confirm the proposed sentence bridges celebration to signal failure in strict chronological order."
      ],
      "hint": "Track the timeline: parades -> slow message -> fading signals -> dead within three weeks.",
      "trap": "Placing the sentence at the end of Paragraph 3, reversing the time sequence."
    },
    {
      "number": 9,
      "subskill": "conciseness",
      "family": "delete-redundant-modifier",
      "difficulty": "Easy",
      "keep": false,
      "key": "DELETE the underlined portion.",
      "noChange": "'Itself as an object' pads the contrast between the cable and its operation without adding information.",
      "wrong": [
        [
          "considered as a physical device",
          "Calling a cable a physical device adds wordy filler that weakens the crisp contrast."
        ],
        [
          "that had been manufactured",
          "The extra clause adds unnecessary words when 'in the cable' already stands against 'in the way it had been used.'"
        ]
      ],
      "why": "The phrase 'in the cable or in the way it had been used' already states the two possible sources of failure cleanly. Deleting the underlined words preserves full clarity and sharpens the parallel.",
      "steps": [
        "Read the sentence without the underlined words: 'whether the fault lay in the cable or in the way it had been used.'",
        "Verify that no essential meaning is lost and the contrast reads more crisply."
      ],
      "hint": "Check whether 'in the cable' needs extra nouns to contrast with 'the way it had been used.'",
      "trap": "Keeping 'itself as an object' because it feels emphatic."
    },
    {
      "number": 10,
      "subskill": "transitions",
      "family": "escalation-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Worse,",
      "noChange": "'Meanwhile' claims simultaneity, but this paragraph deepens the failure just described.",
      "wrong": [
        [
          "Similarly,",
          "The cost to investors is not like the technical failure that caused it."
        ],
        [
          "For instance,",
          "Financial damage is not an example of insulation breaking down."
        ]
      ],
      "why": "Paragraph 3 ends with a cable nobody could account for. Paragraph 4 says the damage went further than the wire, so the transition should escalate.",
      "steps": [
        "Ask whether this paragraph runs alongside the last one or goes beyond it.",
        "Choose the transition that marks escalation."
      ],
      "hint": "The sentence itself says the failure cost 'more than money.'",
      "trap": "'Meanwhile' feels natural in a chronological account and asserts the wrong relation."
    },
    {
      "number": 11,
      "subskill": "relevance",
      "family": "irrelevant-detail",
      "difficulty": "Medium",
      "stem": "At this point, the writer is considering adding the following true sentence: “The Great Eastern was the largest ship in the world and had been a commercial failure as a passenger liner.” Should the writer make this addition?",
      "key": "Yes, because a ship too large for its first role enabled the later runs.",
      "wrong": [
        [
          "Yes, because it explains why the 1865 expedition broke short of Newfoundland.",
          "The essay gives no cause for that break, and the ship's size is not offered as one."
        ],
        [
          "No, because the essay is concerned with the cable rather than with the vessels involved.",
          "The vessel is what allowed a single ship to carry the whole cable, so it is not a digression."
        ],
        [
          "No, because the commercial history of the Great Eastern is unrelated to telegraphy.",
          "Its capacity is precisely what telegraphy needed, whatever it failed at before."
        ]
      ],
      "why": "Earlier expeditions had to splice cable between ships. A vessel large enough to carry all of it at once is the reason 1866 could succeed where 1858 could not.",
      "steps": [
        "Ask what the paragraph needs the reader to understand about the later attempts.",
        "Test whether the sentence supplies it. The ship's capacity does."
      ],
      "hint": "Not every add-a-sentence question is answered 'no.'",
      "trap": "The sentence looks like a digression about shipping and is load-bearing."
    },
    {
      "number": 12,
      "subskill": "consistency",
      "family": "tense-consistency-in-a-historical-account",
      "difficulty": "Medium",
      "keep": true,
      "wrong": [
        [
          "are",
          "The present tense contradicts the 1866 date the sentence itself supplies."
        ],
        [
          "have been",
          "The present perfect carries the claim to the present, which the essay does not."
        ],
        [
          "was",
          "The singular verb does not agree with the plural subject 'two.'"
        ]
      ],
      "why": "The sentence reports the state of things from 1866, and the whole essay is narrated in the past. The subject 'two' is plural.",
      "steps": [
        "Note the date the sentence names: 1866.",
        "Keep the past-tense plural verb that matches both the date and the subject."
      ],
      "hint": "Two things have to agree here: the tense and the number.",
      "trap": "The cables did continue operating, which invites a tense that reaches the present."
    },
    {
      "number": 13,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to write an essay about a success that is remembered without the failures that produced it. Would this essay accomplish that goal?",
      "key": "Yes, because four paragraphs track failures and one covers the cable that worked.",
      "wrong": [
        [
          "Yes, because it reports that Queen Victoria and President Buchanan exchanged messages in 1858.",
          "That exchange is one of the failures, since the cable died three weeks later."
        ],
        [
          "No, because the essay states that the 1866 expedition succeeded and completed a second cable.",
          "Recording the success is not the same as letting it eclipse what came before."
        ],
        [
          "No, because the essay concerns engineering difficulty rather than public memory.",
          "The parades and the fraud accusations are precisely about how the work was perceived."
        ]
      ],
      "why": "The proportions are the argument. The essay gives 1866 a single sentence and gives nine years of breakage, silence, and accusation everything else.",
      "steps": [
        "Count how much of the essay is failure and how much is success.",
        "Keep the reason that rests on that proportion."
      ],
      "hint": "Look at how many sentences the successful expedition actually receives.",
      "trap": "One wrong choice cites the most famous moment in the story, which the essay treats as a failure."
    },
    {
      "number": 14,
      "subskill": "conclusions",
      "family": "delete-anachronistic-ending",
      "difficulty": "Hard",
      "stem": "The writer is considering deleting the final sentence of Paragraph 6 (“Modern undersea fiber-optic cables now carry nearly all international internet traffic across the ocean floor.”). Should the sentence be kept or deleted?",
      "key": "Deleted, because introducing modern fiber-optic internet traffic blunts the essay's closing summary of the 1857–1866 ordeal.",
      "wrong": [
        [
          "Kept, because it explains how the 1866 ship managed to grapple the broken 1865 cable off the sea floor.",
          "Modern fiber optics do not explain nineteenth-century cable-grappling engineering."
        ],
        [
          "Kept, because it answers the London newspapers that accused the 1858 promoters of committing fraud.",
          "Paragraph 5's working 1866 cables already answered those doubts; modern internet traffic is off-focus."
        ],
        [
          "Deleted, because the essay argued earlier that undersea telegraph cables never proved useful.",
          "Paragraph 5 states that two Atlantic cables worked reliably from 1866 onward."
        ]
      ],
      "why": "The preceding sentence ('Nine years, four expeditions, and a long stretch in the middle when the only evidence anyone could point to was a dead wire and a great many parades') echoes the title and closes the historical arc. Appending modern internet trivia dilutes that ending.",
      "steps": [
        "Compare the two closing lines of Paragraph 6 against the title and central arc.",
        "Confirm the fiber-optic sentence introduces a different century and technology, so deleting it keeps the ending sharp."
      ],
      "hint": "Watch for endings that tack on a 'today' fact after the essay has already landed.",
      "trap": "Keeping a true modern update at the end of a tightly framed historical essay."
    }
  ]
};
