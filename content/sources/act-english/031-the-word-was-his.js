"use strict";

module.exports = {
  "id": "act-english-p031",
  "type": "historical-account",
  "title": "The Word Was His",
  "content": `[1] When a severe storm struck in October {1 1859 a} steam clipper called the Royal Charter was
driven onto the Anglesey coast and broke apart within sight of land.
More than four hundred people died. The wreck {2 (still remembered along the Welsh coast,} was one of about two hundred that week.

[2] {3} Robert FitzRoy had commanded the {4 Beagle, by 1859 he ran} the small
meteorological office of the Board of Trade. His department collected weather
observations from ships and coastal {5 stations and gathered them from those
sources}. Its collected tables were far {6 more fuller than} any sailor's logbook, yet they said nothing about tomorrow.

[3] FitzRoy proposed that it should. Telegraph lines already linked the coasts.
{7 Falling at one station, another could be warned before the weather arrived.}
In 1861 his office began issuing storm {8 warnings, later that year the Times
began printing} what he called {9 the things}. The word was his.

[4] {10 Similarly,} the objections were immediate, and they came from two
directions. Shipowners disliked warnings {11 — issued from London,} that kept their vessels in port on
days that turned out fine. Scientists disliked the enterprise on principle: the
Royal Society held that meteorology {12 was} not yet capable of prediction, and
that issuing guesses under an official name damaged the whole field.

[5] FitzRoy died in 1865. The warnings were suspended the following year, on the
grounds that they were unscientific.

[6] They were restored in 1867, after two years in which the fishing fleets had gone on keeping their own records, comparing them against the old warnings, and counting which had been right. {13} The pressure had not come from the
Royal Society. {14}`,
  "questions": [
    {
      "number": 1,
      "subskill": "commas",
      "family": "introductory-phrase-comma",
      "difficulty": "Easy",
      "keep": false,
      "key": "1859, a",
      "noChange": "The introductory 'When' clause must be separated from the main clause by a comma.",
      "wrong": [
        [
          "1859, a,",
          "The second comma separates the article from the noun it belongs to."
        ],
        [
          "1859; a",
          "The opening clause is dependent, so a semicolon cannot join it to the main clause."
        ]
      ],
      "why": "The introductory dependent clause ends at '1859.' Its comma comes before the main subject, 'a steam clipper.'",
      "steps": [
        "Locate the end of the introductory dependent clause.",
        "Separate it from the main clause with a comma."
      ],
      "hint": "Determine which words belong to the opening dependent clause before placing its comma.",
      "trap": "The sentence is long, so the missing pause is behind you by the time it matters."
    },
    {
      "number": 2,
      "subskill": "dashes and parentheses",
      "family": "unclosed-parenthesis",
      "difficulty": "Medium",
      "keep": false,
      "key": "(still remembered along the Welsh coast)",
      "noChange": "An opening parenthesis cannot be closed with a comma.",
      "wrong": [
        [
          "(still remembered along the Welsh coast —",
          "An opening parenthesis cannot close with a dash."
        ],
        [
          "— still remembered along the Welsh coast)",
          "An opening dash cannot close with a parenthesis."
        ]
      ],
      "why": "Parenthetical insertions must open and close with identical marks. Closing the opening parenthesis with a matching closing parenthesis keeps the main clause 'The wreck was one of about two hundred that week' clean.",
      "steps": [
        "Locate the opening parenthesis before 'still remembered.'",
        "Close it with a matching closing parenthesis rather than a comma or dash."
      ],
      "hint": "Match the closing mark to the opening mark.",
      "trap": "Reading past a comma that follows an opening parenthesis."
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "The data that might have kept those ships in harbor already existed.",
      "wrong": [
        [
          "The Royal Charter had been carrying gold from Australia when she was lost.",
          "The cargo is a detail of the wreck and connects to nothing the essay goes on to argue."
        ],
        [
          "Barometers had been in common use aboard British ships for many decades.",
          "The instrument's history is background the paragraph never returns to."
        ],
        [
          "There were several government departments concerned with maritime matters.",
          "The vague plural promises an overview where the paragraph names one office."
        ]
      ],
      "why": "Paragraph 1 is a disaster. This paragraph introduces an office that was already collecting the relevant data and doing nothing predictive with it, so the opening should join the two.",
      "steps": [
        "Note what paragraph 1 leaves the reader with: preventable deaths.",
        "Choose the opening that makes this paragraph the answer to that."
      ],
      "hint": "The paragraph ends on what the office did not do; the opening should set that up.",
      "trap": "The gold is the most memorable fact about the wreck and leads nowhere in the essay."
    },
    {
      "number": 4,
      "subskill": "clause relationships",
      "family": "comma-splice",
      "difficulty": "Medium",
      "keep": false,
      "key": "Beagle, and by 1859 he ran",
      "noChange": "Two independent clauses are joined by a comma with no conjunction.",
      "wrong": [
        [
          "Beagle; by 1859 running",
          "A semicolon requires an independent clause after it; this participial construction has no main verb."
        ],
        [
          "Beagle; although by 1859 he ran",
          "The semicolon cannot be followed by a dependent clause beginning with 'although.'"
        ]
      ],
      "why": "'Robert FitzRoy had commanded the Beagle' and 'by 1859 he ran the small meteorological office' are both complete, so joining them takes a comma plus a conjunction.",
      "steps": [
        "Test each side of the comma as its own sentence. Both stand.",
        "Add a coordinating conjunction after the comma."
      ],
      "hint": "Cover the comma and read each half aloud on its own.",
      "trap": "A linking word can make a sentence sound connected without repairing its clause structure."
    },
    {
      "number": 5,
      "subskill": "conciseness",
      "family": "redundant-tail",
      "difficulty": "Easy",
      "keep": false,
      "key": "stations",
      "noChange": "'Gathered them from those sources' repeats what the sentence has already said.",
      "wrong": [
        [
          "stations and gathered them",
          "The second verb still restates the collecting already named."
        ],
        [
          "stations, gathering them from those sources",
          "The participle keeps the repetition and adds a comma."
        ]
      ],
      "why": "'Collected weather observations from ships and coastal stations' already names the action and both sources. The trailing clause repeats all three.",
      "steps": [
        "Read the sentence without the trailing clause and check nothing is lost.",
        "Cut it."
      ],
      "hint": "If a clause repeats its own sentence's verb and objects, delete it.",
      "trap": "The tail gives the sentence a rhythmic close, which makes it feel intended."
    },
    {
      "number": 6,
      "subskill": "comparisons",
      "family": "double-comparative",
      "difficulty": "Easy",
      "keep": false,
      "key": "fuller than",
      "noChange": "'More fuller' creates an ungrammatical double comparative by stacking 'more' onto '-er.'",
      "wrong": [
        [
          "fullest than",
          "The superlative 'fullest' cannot pair with 'than.'"
        ],
        [
          "more full as",
          "Comparative 'more full' requires 'than,' not 'as,' and 'fuller' is cleaner."
        ]
      ],
      "why": "A short adjective like 'full' forms its comparative with '-er' ('fuller than'), never with both 'more' and '-er.'",
      "steps": [
        "Spot the stacked comparative 'more fuller.'",
        "Replace it with the single standard comparative 'fuller than.'"
      ],
      "hint": "Never combine 'more' with an '-er' adjective.",
      "trap": "Accepting 'more fuller' because 'far more' is a familiar opening phrase."
    },
    {
      "number": 7,
      "subskill": "modifiers",
      "family": "dangling-participle",
      "difficulty": "Hard",
      "keep": false,
      "key": "Falling at one station, a barometer could warn another before the weather arrived.",
      "noChange": "The opening phrase describes a barometer, but the noun after the comma is 'another.'",
      "wrong": [
        [
          "Falling at one station, the warning could reach another before the weather arrived.",
          "The phrase now describes the warning, which is not the thing that falls."
        ],
        [
          "Fallen at one station, another could be warned before the weather arrived.",
          "Changing the participle leaves it attached to the same empty pronoun."
        ]
      ],
      "why": "A participial phrase at the head of a sentence attaches to the first noun after the comma. A barometer falls; a station being warned does not.",
      "steps": [
        "Ask what falls at one station. A barometer does.",
        "Rewrite so 'a barometer' follows the comma."
      ],
      "hint": "The sentence never names the thing the opening phrase describes.",
      "trap": "The meaning is recoverable from the paragraph, which hides the missing noun."
    },
    {
      "number": 8,
      "subskill": "semicolons and colons",
      "family": "semicolon-between-balanced-clauses",
      "difficulty": "Hard",
      "keep": false,
      "key": "warnings; later that year the Times began printing",
      "noChange": "A comma alone cannot join two independent clauses of equal weight.",
      "wrong": [
        [
          "warnings; although later that year the Times began printing",
          "The semicolon is followed by a dependent 'although' clause instead of the independent clause it requires."
        ],
        [
          "warnings and later that year the Times began printing",
          "Without a comma before 'and' the two clauses run together unpunctuated."
        ]
      ],
      "why": "Both clauses are complete and equally weighted — what the office did, and what the newspaper then did. A semicolon joins equals without subordinating either.",
      "steps": [
        "Confirm both sides stand alone as sentences. They do.",
        "Ask whether the second explains the first or follows it. It follows."
      ],
      "hint": "Two dated developments of similar importance want a mark that treats them equally.",
      "trap": "A semicolon may look acceptable even when the words after it form only a dependent clause."
    },
    {
      "number": 9,
      "subskill": "precision",
      "family": "vague-noun",
      "difficulty": "Easy",
      "keep": false,
      "key": "forecasts",
      "noChange": "'The things' withholds the word the next sentence depends on entirely.",
      "wrong": [
        [
          "these predictions",
          "The paraphrase names the concept but not the word FitzRoy coined."
        ],
        [
          "them",
          "The pronoun points back to the warnings and loses the new term altogether."
        ]
      ],
      "why": "The sentence that follows is 'The word was his.' Without the word itself on the page, that sentence has no referent and the paragraph's point disappears.",
      "steps": [
        "Read the sentence immediately after this one.",
        "Supply the word it is about."
      ],
      "hint": "The next sentence tells you exactly what is missing.",
      "trap": "'The things' reads as casual shorthand rather than as a hole in the argument."
    },
    {
      "number": 10,
      "subskill": "transitions",
      "family": "comparison-versus-contrast-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Even so,",
      "noChange": "'Similarly' claims a likeness, but this paragraph turns against the achievement just described.",
      "wrong": [
        [
          "Consequently,",
          "The objections did not follow from the coining of the word."
        ],
        [
          "For instance,",
          "The objections are not an example of the warnings but a reaction to them."
        ]
      ],
      "why": "Paragraph 3 ends on FitzRoy's success. Paragraph 4 reports that it was attacked at once, so the transition has to mark the reversal.",
      "steps": [
        "Ask whether this paragraph continues the last one or opposes it.",
        "Choose the transition that concedes and turns."
      ],
      "hint": "The paragraph's first adjective is 'immediate,' which signals a reaction.",
      "trap": "'Similarly' is doing nothing at all, and words doing nothing are easy to read past."
    },
    {
      "number": 11,
      "subskill": "dashes and parentheses",
      "family": "paired-dashes-modifier",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "(issued from London —",
          "An opening parenthesis cannot be closed by a dash."
        ],
        [
          "issued from London —",
          "A single closing dash without an opening dash cannot set off a mid-sentence phrase."
        ]
      ],
      "why": "The short interrupting modifier 'issued from London' is properly set off by a matched pair of dashes.",
      "steps": [
        "Read around the inserted modifier ('Shipowners disliked warnings ... that kept their vessels in port').",
        "choose the option with matching dashes."
      ],
      "hint": "Check both sides of the interrupting phrase for matching marks.",
      "trap": "Switching one dash to a comma.",
      "key": "— issued from London —",
      "noChange": "Pairing an opening dash with a closing comma leaves the pair mismatched."
    },
    {
      "number": 12,
      "subskill": "consistency",
      "family": "sequence-of-tenses",
      "difficulty": "Medium",
      "keep": true,
      "wrong": [
        [
          "is",
          "The present tense breaks the sequence set by the past-tense reporting verb 'held.'"
        ],
        [
          "will be",
          "The future contradicts a position stated in the past."
        ],
        [
          "had been",
          "The past perfect places the incapacity before the Society's own statement."
        ]
      ],
      "why": "'Held' is past, so the reported clause takes the past as well. That is the standard sequence of tenses after a past-tense reporting verb.",
      "steps": [
        "Find the reporting verb: 'held.'",
        "Put the reported clause in the matching past tense."
      ],
      "hint": "A past-tense reporting verb pulls the clause after it into the past.",
      "trap": "The claim about meteorology could be stated in the present, which invites 'is.'"
    },
    {
      "number": 13,
      "subskill": "relevance",
      "family": "irrelevant-detail",
      "difficulty": "Medium",
      "stem": "At this point, the writer is considering adding the following true sentence: “FitzRoy had sailed as captain of the Beagle on the voyage that carried Charles Darwin.” Should the writer make this addition?",
      "key": "No, because the paragraph is about who restored the warnings, not FitzRoy's past.",
      "wrong": [
        [
          "Yes, because it establishes FitzRoy's scientific standing against the Royal Society's objection.",
          "The paragraph has moved past the objection to the people who overturned it."
        ],
        [
          "Yes, because the Beagle has already been mentioned and the detail completes it.",
          "A detail can complete an earlier mention and still interrupt the paragraph it lands in."
        ],
        [
          "No, because the essay has not established that FitzRoy was a scientist at all.",
          "The essay describes him running a meteorological office, so the reason is inaccurate."
        ]
      ],
      "why": "The final paragraph is about fishing fleets keeping their own tallies and forcing a reversal. FitzRoy's most famous command belongs two paragraphs earlier, if anywhere.",
      "steps": [
        "Name what the paragraph is doing: identifying who restored the warnings.",
        "Test the sentence against that rather than against its interest."
      ],
      "hint": "Ask whose story the last paragraph is telling.",
      "trap": "The Beagle is the one fact most readers already know, which makes it feel essential."
    },
    {
      "number": 14,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, most effectively completes the essay's argument?",
      "key": "It came from the people who had been betting their boats on whether the warnings held.",
      "wrong": [
        [
          "The Board of Trade continued to publish weather observations throughout the suspension.",
          "Observations are what the office had always published; the dispute was about prediction."
        ],
        [
          "Storm warnings are now issued by national services in almost every maritime country.",
          "The modern arrangement postdates the argument rather than completing it."
        ],
        [
          "The Royal Society did not formally revisit its position on prediction for some years.",
          "What the Society did next is precisely what the paragraph has just set aside."
        ]
      ],
      "why": "The sentence before it rules out the Royal Society. The essay's point is that the warnings were vindicated by people with something at stake rather than by the institution that judged them.",
      "steps": [
        "Read the sentence before the marker and note what it denies.",
        "Keep the choice that supplies the positive half of that contrast."
      ],
      "hint": "The previous sentence says where the pressure did not come from.",
      "trap": "The modern-services choice sounds like a natural closing and answers nothing."
    },
    {
      "number": 15,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to write an essay about a service judged by the wrong people. Would this essay accomplish that goal?",
      "key": "Yes, because the Royal Society ruled on the warnings in principle while the fleets were checking whether they worked.",
      "wrong": [
        [
          "Yes, because shipowners objected to warnings that kept their vessels in port needlessly.",
          "The shipowners had an interest but were judging cost, not whether the warnings were right."
        ],
        [
          "No, because the Royal Society was the body qualified to assess a scientific claim.",
          "Its objection was that prediction was impossible in principle, which the records tested directly."
        ],
        [
          "No, because the essay concerns the coining of the word 'forecast' rather than its use.",
          "The word occupies one sentence; the dispute over the warnings occupies four paragraphs."
        ]
      ],
      "why": "The Society suspended the warnings on the grounds that meteorology could not predict. The fishing fleets had been keeping tallies of which warnings had been right, and it was their evidence that restored the service.",
      "steps": [
        "Name the two groups judging the warnings and what each was measuring.",
        "Keep the reason that contrasts a ruling in principle with a record of results."
      ],
      "hint": "Ask which group had actually tested the warnings against outcomes.",
      "trap": "One wrong choice names a genuinely interested party who was measuring something else."
    },
    {
      "number": 16,
      "subskill": "conclusions",
      "family": "effective-closing-line",
      "difficulty": "Hard",
      "stem": "Which choice, if added as the final sentence of Paragraph 6, would best conclude the essay while echoing its central theme?",
      "key": "What restored FitzRoy's forecasts was not a theory of the atmosphere, but proof kept by people at sea.",
      "wrong": [
        [
          "Modern weather satellites and supercomputers now forecast storms across the Atlantic days in advance.",
          "Shifting to modern satellites leaves behind the 1867 restoration and the fleets' own logbooks."
        ],
        [
          "Robert FitzRoy's earlier voyage aboard the Beagle with Charles Darwin remains his most celebrated achievement.",
          "Returning to the Beagle voyage distracts from the dispute over storm forecasts."
        ],
        [
          "Today the Royal Society funds dozens of maritime research grants across universities in Britain.",
          "Adding modern Royal Society funding turns away from the essay's contrast between theory and seagoing practice."
        ]
      ],
      "why": "The essay contrasts the Royal Society's theoretical dismissal with the working fishing fleets who tracked actual storm accuracy. A closing line naming that contrast crystallizes the entire narrative.",
      "steps": [
        "Recall the contrast driving Paragraphs 4–6: Royal Society principle vs. working fleets' records.",
        "Pick the closing sentence that resolves that exact tension without drifting to modern trivia or Darwin."
      ],
      "hint": "Choose a conclusion that unites both sides of the 1861–1867 dispute.",
      "trap": "Picking an appealing modern weather update instead of closing the historical argument."
    }
  ]
};
