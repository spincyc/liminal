"use strict";

module.exports = {
  "id": "act-english-p023",
  "type": "historical-account",
  "title": "Paid by the Hour to Look",
  "content": `[1] The Harvard College Observatory employed women to do arithmetic.
They were called computers, which at the time was a job title rather than a machine {1 (though modern laptops are much faster)}, and between the 1880s and the 1920s several dozen of them {2 worked}
through hundreds of thousands of photographic glass plates.

[2] {3 Similarly,} the work was measurement. A plate {4 holds} the spectrum of a
star as a band of light crossed by dark lines, and a computer's job was to
record the positions of those lines, compare them against other plates, and file the result. {5} The pay was twenty-five to fifty cents an hour, well below what a
man doing the same {6 work would have been paid for doing it}.

[3] Williamina Fleming cataloged more than ten thousand stars. Annie Jump
Cannon built the classification system astronomy still uses. Sorted by the pattern of their lines, the stars fell into a sequence that turned out to track temperature. {7} She is said to have classified some three hundred thousand stars
by hand.

[4] {8 Nevertheless,} Henrietta Swan Leavitt was assigned the variable stars,
the ones whose brightness rises and falls on a cycle. In the two Magellanic
Clouds she found more than a thousand of {9 it}. Studying one kind, now called
Cepheids, in the Small Cloud, she noticed a pattern: the brighter the star, the longer its cycle took; the relation was tight enough to be a {10 thing you could count on}.

[5] {11} A rule like that is a measuring stick. If the cycle tells you the true
brightness of a star, and the apparent brightness tells you how dim it looks
from here, the gap between them tells you how far away it is. Within twenty
years the relation had been used to show that other galaxies exist and that the
universe is far larger than anyone had argued.

[6] The plates are still in Cambridge. So are the notebooks, in the handwriting
of women who were paid by the hour to look at them.`,
  "questions": [
    {
      "number": 1,
      "subskill": "relevance",
      "family": "delete-anachronistic-aside",
      "difficulty": "Easy",
      "keep": false,
      "key": "DELETE the underlined portion.",
      "noChange": "Commenting on modern laptop speed inserts an irrelevant anachronism into an 1880s observatory history.",
      "wrong": [
        [
          "(and today's electronic devices compute far faster)",
          "Replacing laptops with electronic devices still injects an irrelevant modern comparison."
        ],
        [
          "— unlike the electronic processors used today —",
          "Because 'rather than a machine' already makes the contrast, this aside adds off-focus clutter."
        ]
      ],
      "why": "The clause 'which at the time was a job title rather than a machine' already clarifies the historical sense of 'computers.' Comparing modern laptop speed derails the historical opening, so deleting it is best.",
      "steps": [
        "Check whether the sentence already distinguishes the 1880s job title from modern machines.",
        "Confirm that removing the parenthetical keeps the sentence sharp and on-topic."
      ],
      "hint": "Notice whether the preceding words already draw the needed contrast.",
      "trap": "Keeping a true modern comparison even though it sidetracks an 1880s historical opening."
    },
    {
      "number": 2,
      "subskill": "subject-verb agreement",
      "family": "subject-across-a-prepositional-phrase",
      "difficulty": "Medium",
      "keep": true,
      "wrong": [
        [
          "works",
          "The singular present matches neither the plural subject nor the past-tense account."
        ],
        [
          "was working",
          "The singular progressive misses the number and narrows a forty-year span."
        ],
        [
          "has worked",
          "The present perfect carries the work into the present, which the essay does not."
        ]
      ],
      "why": "The subject is 'several dozen,' which is plural, and the paragraph reports a period that ended in the 1920s.",
      "steps": [
        "Cross out 'of them' and read 'several dozen … worked.'",
        "Keep the plural past-tense verb."
      ],
      "hint": "'Several dozen' counts people, however singular 'dozen' sounds.",
      "trap": "'Dozen' reads as a single unit, which pulls the ear toward a singular verb."
    },
    {
      "number": 3,
      "subskill": "transitions",
      "family": "comparison-versus-specification-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "In practice,",
      "noChange": "'Similarly' claims a likeness to the previous paragraph, which introduced the job.",
      "wrong": [
        [
          "Consequently,",
          "The nature of the work is not caused by the women having been hired."
        ],
        [
          "Nevertheless,",
          "Nothing in the first paragraph is being conceded or contradicted."
        ]
      ],
      "why": "Paragraph 1 names the job. This paragraph says what the job actually consisted of, so the transition should mark a move from the label to the substance.",
      "steps": [
        "Ask what this paragraph does with the previous one: it specifies it.",
        "Choose the transition that marks specification rather than resemblance."
      ],
      "hint": "Name the relationship in your own words before reading the choices.",
      "trap": "'Similarly' is doing nothing at all, and words doing nothing are easy to read past."
    },
    {
      "number": 4,
      "subskill": "verb forms",
      "family": "simple-past-in-a-historical-account",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "had held",
          "The past perfect places the plate before an earlier past that is never named."
        ],
        [
          "was holding",
          "The progressive suggests a temporary state rather than what a plate is."
        ]
      ],
      "why": "The paragraph describes the work as it was done, in the simple past, and the verbs around this one are in that tense.",
      "steps": [
        "Check the tense of the surrounding verbs: 'was,' 'worked.'",
        "Keep the simple past that matches them."
      ],
      "hint": "Match the tense the account is already using.",
      "trap": "The plates still exist, which makes the present tense feel more accurate.",
      "key": "held",
      "noChange": "The present tense contradicts the period the essay places in the past."
    },
    {
      "number": 5,
      "subskill": "relevance",
      "family": "relevant-work-context",
      "difficulty": "Medium",
      "stem": "At this point, the writer is considering adding the following sentence: “Each plate could hold thousands of faint stellar spectra requiring a magnifying lens to measure.” Should the writer make this addition?",
      "key": "Yes, because it shows the exacting precision demanded by the work before the low wage is stated.",
      "wrong": [
        [
          "Yes, because it explains how Henrietta Swan Leavitt later discovered the Cepheid brightness rule.",
          "Leavitt's Cepheid discovery appears two paragraphs later and involves brightness cycles, not magnifying lenses."
        ],
        [
          "No, because Paragraph 2 is concerned solely with comparing men's and women's salaries.",
          "Paragraph 2 opens 'In practice, the work was measurement' and describes the plate workflow before noting pay."
        ],
        [
          "No, because the essay states in Paragraph 1 that the observatory hired women only to file notebooks.",
          "Paragraph 1 states they were employed to do arithmetic and work through photographic glass plates."
        ]
      ],
      "why": "Paragraph 2 defines the daily measurement labor and then contrasts it with the twenty-five-to-fifty-cent wage. Showing how exacting each plate was sharpens that contrast directly.",
      "steps": [
        "Read the sentences immediately before and after {5}: recording line positions, then stating the low wage.",
        "Confirm the sentence deepens the description of the skilled labor and strengthens the transition to wages."
      ],
      "hint": "See how describing the skilled precision makes the next sentence's low wage land harder.",
      "trap": "Rejecting a tightly focused supporting detail on the mistaken idea that Paragraph 2 is only about pay."
    },
    {
      "number": 6,
      "subskill": "conciseness",
      "family": "redundant-tail",
      "difficulty": "Easy",
      "keep": false,
      "key": "work would have been paid",
      "noChange": "'For doing it' repeats the work the sentence has already named twice.",
      "wrong": [
        [
          "work would have been paid for it",
          "The shortened tail still points back at a noun already stated."
        ],
        [
          "work would have received payment for doing",
          "The phrasing is longer and less direct than the passive verb."
        ]
      ],
      "why": "'Doing the same work' has already established what the payment is for. The trailing phrase adds no information the sentence lacks.",
      "steps": [
        "Read the sentence without the trailing phrase and check nothing is lost.",
        "Cut it."
      ],
      "hint": "If a phrase only repeats the sentence's own subject, delete it.",
      "trap": "The tail gives the sentence a rhythmic close, which makes it feel intended."
    },
    {
      "number": 7,
      "subskill": "organization",
      "family": "sentence-placement-credit",
      "difficulty": "Hard",
      "stem": "For the sake of the logic and coherence of the essay, Paragraph 3 should be placed:",
      "key": "where it is now, showing major cataloging achievements before Paragraph 4 zooms in on Leavitt's distance rule.",
      "wrong": [
        [
          "before Paragraph 2, so Cannon's spectral sequence appears before readers learn what a photographic plate holds.",
          "Paragraph 3 refers to 'the pattern of their lines,' which presupposes Paragraph 2's explanation of dark spectral lines."
        ],
        [
          "after Paragraph 4, so Leavitt's Cepheid rule interrupts the description of routine plate measurement.",
          "Paragraph 4 leads directly into Paragraph 5's 'A rule like that is a measuring stick,' which would break if Paragraph 3 intervened."
        ],
        [
          "after Paragraph 5, so Fleming and Cannon serve as a conclusion to measuring other galaxies.",
          "Paragraph 5 scales up Leavitt's rule to the universe; moving earlier classification work after it reverses the build."
        ]
      ],
      "why": "Paragraph 2 explains spectral lines on glass plates; Paragraph 3 shows Fleming and Cannon's massive breakthroughs using those lines; Paragraphs 4–5 escalate to Leavitt's Cepheid distance rule and cosmic scale.",
      "steps": [
        "Check Paragraph 3's reference to 'their lines' (defined in Paragraph 2) and Paragraph 5's link 'A rule like that' (from Paragraph 4).",
        "Confirm moving Paragraph 3 anywhere else breaks one of those two direct chains."
      ],
      "hint": "Trace which paragraphs depend on 'dark lines' and which depend on 'A rule like that.'",
      "trap": "Moving Paragraph 3 between Paragraphs 4 and 5, severing 'A rule like that' from Leavitt's rule."
    },
    {
      "number": 8,
      "subskill": "transitions",
      "family": "concession-versus-sequence-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Then,",
      "noChange": "'Nevertheless' concedes something, but this paragraph continues a list of women.",
      "wrong": [
        [
          "Similarly,",
          "Leavitt's assignment differs from Cannon's work rather than resembling it."
        ],
        [
          "Consequently,",
          "Leavitt's assignment was not caused by Cannon's classification system."
        ]
      ],
      "why": "Paragraphs 3 and 4 move through the computers one at a time. The transition should mark the next in that sequence.",
      "steps": [
        "Ask what this paragraph does: it introduces the next person in a series.",
        "Choose the transition that marks sequence."
      ],
      "hint": "Look at how the previous paragraph moved from Fleming to Cannon.",
      "trap": "'Nevertheless' sounds considered and concedes something that was never claimed."
    },
    {
      "number": 9,
      "subskill": "pronouns",
      "family": "plural-antecedent",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "those ones",
          "The phrase is nonstandard and adds nothing the pronoun does not carry."
        ],
        [
          "which",
          "A relative pronoun cannot be the object of 'of' in this construction."
        ]
      ],
      "why": "The pronoun refers to 'the variable stars,' the plural noun phrase in the sentence before, so the plural object pronoun is correct.",
      "steps": [
        "Find what she found more than a thousand of: variable stars.",
        "Match the pronoun to that noun in number."
      ],
      "hint": "'More than a thousand of' requires a plural to draw from.",
      "trap": "'The Small Magellanic Cloud' is singular and sits closer to the pronoun.",
      "key": "them",
      "noChange": "The singular pronoun cannot stand for the plural 'the variable stars.'"
    },
    {
      "number": 10,
      "subskill": "precision",
      "family": "vague-noun",
      "difficulty": "Medium",
      "keep": false,
      "key": "rule",
      "noChange": "'A thing you could count on' is vague and turns to address the reader as 'you.'",
      "wrong": [
        [
          "dependable sort of pattern",
          "The phrase hedges where the sentence needs a definite claim."
        ],
        [
          "thing that could be relied upon",
          "The passive rewording is longer and no more exact."
        ]
      ],
      "why": "The next paragraph opens 'A rule like that,' so this sentence has to supply that noun. It is also the word that makes the discovery matter: not a tendency but a law.",
      "steps": [
        "Read the first words of the next paragraph.",
        "Use the noun it refers back to."
      ],
      "hint": "The paragraph after this one names the word for you.",
      "trap": "The vaguer phrasing sounds appropriately cautious for a scientific claim."
    },
    {
      "number": 11,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, best prepares the reader for the explanation that follows?",
      "key": "For very distant stars, apparent brightness alone could not reveal distance.",
      "wrong": [
        [
          "Leavitt published her result in a short paper issued by the observatory in 1912.",
          "The publication date does not establish what problem the relation solved."
        ],
        [
          "The Small Magellanic Cloud is visible only from the southern hemisphere.",
          "Where the cloud can be seen has no bearing on the measuring stick that follows."
        ],
        [
          "Variable stars of this kind are now called Cepheids after an earlier example.",
          "The name of the star type is a label rather than the problem it answered."
        ]
      ],
      "why": "The paragraph explains a new way to measure great distances. The setup identifies what apparent brightness alone could not establish, without claiming that all earlier stellar distance measurements were impossible.",
      "steps": [
        "Identify the explanation's result: a distance inferred from intrinsic and apparent brightness.",
        "Choose the limitation that this method addresses."
      ],
      "hint": "A setup sentence should make the payoff feel like an answer.",
      "trap": "The publication detail is the most historical choice and sets up nothing."
    },
    {
      "number": 12,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to write an essay about work classed as routine that turned out not to be. Would this essay accomplish that goal?",
      "key": "Yes, because the job was defined as recording and filing, and one of the recorders found the relation that measured the universe.",
      "wrong": [
        [
          "Yes, because the women were paid twenty-five to fifty cents an hour for their work.",
          "The wage shows how the work was valued, not that its nature was misjudged."
        ],
        [
          "No, because Cannon and Leavitt are both described as making major contributions.",
          "That they made them while employed as computers is exactly the essay's point."
        ],
        [
          "No, because the essay concerns the history of astronomy rather than the nature of work.",
          "The astronomy is the evidence; the essay's frame is the job and what it was thought to be."
        ]
      ],
      "why": "The job was described as recording line positions, comparing plates, and filing. Out of that came a classification system still in use and a method for measuring cosmic distance.",
      "steps": [
        "Name how the essay defines the job in paragraph 2.",
        "Set that against what paragraphs 3 to 5 say came out of it."
      ],
      "hint": "Compare the job description with the results.",
      "trap": "One wrong choice restates the essay's own evidence and calls it a contradiction."
    },
    {
      "number": 13,
      "subskill": "conclusions",
      "family": "closing-image-purpose",
      "difficulty": "Hard",
      "stem": "Which choice best explains why the final paragraph (“The plates are still in Cambridge. So are the notebooks, in the handwriting of women who were paid by the hour to look at them.”) effectively concludes the essay?",
      "key": "It grounds a vast cosmological breakthrough back in the surviving physical artifacts of underpaid labor.",
      "wrong": [
        [
          "It urges Harvard University to digitize the glass plates before the emulsion deteriorates.",
          "The paragraph makes no recommendation or plea about archival preservation."
        ],
        [
          "It reveals for the first time that women worked at the observatory as early as the 1880s.",
          "Paragraph 1 already introduced the women employed between the 1880s and 1920s."
        ],
        [
          "It contrasts Cannon's spectral classification with Fleming's earlier star catalog.",
          "Paragraph 6 mentions neither astronomer by name and draws no comparison between their catalogs."
        ]
      ],
      "why": "Paragraph 5 expands all the way out to other galaxies and the size of the universe; Paragraph 6 pulls back to the surviving notebooks and hourly wages, echoing the essay's title and core irony.",
      "steps": [
        "Compare Paragraph 5's cosmic scale with Paragraph 6's physical plates, notebooks, and hourly wages.",
        "Select the option that captures that contrast without inventing claims the closing never makes."
      ],
      "hint": "Notice how the closing phrase directly echoes the essay's title, 'Paid by the Hour to Look.'",
      "trap": "Inventing a preservation plea that is nowhere in the final paragraph."
    }
  ]
};
