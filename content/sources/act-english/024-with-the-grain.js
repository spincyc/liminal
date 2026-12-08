"use strict";

module.exports = {
  "id": "act-english-p024",
  "type": "process-narrative",
  "title": "With the Grain",
  "content": `[1] A sheet of paper has a grain. The fibers in it {1 lie} mostly one way {2 because of how mills press pulp} as a result of how the sheet was made, and paper folds cleanly along the
grain and badly across it. Everything else in bookbinding follows from that.

[2] {3} {4 First,} the sheets are folded into signatures, usually four nested together
to make sixteen pages. The grain has to run head to tail, parallel to the spine.
A book gathered against the grain will not lie open, and the pages cockle in damp weather despite careful sewing and fitting later in the process. {5}

[3] The signatures are sewn onto tapes. A needle goes in at one station and out
at the next, catching the tape as it passes, so that every signature is tied to
every other through the tapes rather than {6 to its neighbors alone and only to
them}. Brushed on afterward, the glue does much less work than people assume. {7}

[4] {8 Similarly,} the spine is rounded and backed. Rounding gives it a convex curve; backing splays the outermost signatures outward with a hammer to
{9 make a thing} on each side. The shoulder is what the boards sit against, and
{10 they} is the reason a well-bound book opens flat instead of springing shut.

[5] {11} The case is built separately: two boards and a strip of card, covered
in cloth. Only at the very end are the {12 books} two halves brought together,
the endpapers pasted down, and the whole thing put under a press overnight.

[6] Nothing in the sequence can be done out of order. The grain decides the
fold, the fold decides the sewing, and the sewing decides whether the thing will open at all. Many university libraries also maintain climate-controlled vaults for rare medieval manuscripts.`,
  "questions": [
    {
      "number": 1,
      "subskill": "subject-verb agreement",
      "family": "subject-across-a-prepositional-phrase",
      "difficulty": "Medium",
      "keep": true,
      "wrong": [
        [
          "lies",
          "The singular verb has been matched to 'it' rather than to the plural 'fibers.'"
        ],
        [
          "is lying",
          "The singular progressive misses the number and describes a moment, not a property."
        ],
        [
          "has lain",
          "The present perfect reports a completed settling rather than a standing fact."
        ]
      ],
      "why": "The subject is 'The fibers,' which is plural. 'In it' is a prepositional phrase, and the noun inside one is never the subject.",
      "steps": [
        "Cross out 'in it' and read 'The fibers … lie.'",
        "Keep the plural verb that matches."
      ],
      "hint": "Delete the phrase between the subject and the verb before deciding.",
      "trap": "'It' sits directly before the verb and is singular, which is where the ear listens."
    },
    {
      "number": 2,
      "subskill": "relevance",
      "family": "delete-redundant-cause-aside",
      "difficulty": "Easy",
      "keep": false,
      "key": "DELETE the underlined portion.",
      "noChange": "'Because of how mills press pulp' duplicates 'as a result of how the sheet was made' immediately after it.",
      "wrong": [
        [
          "thanks to industrial pulp rollers",
          "Naming industrial rollers injects an unneeded manufacturing tangent that repeats the next phrase."
        ],
        [
          "owing to the paper-mill process",
          "This repeats 'as a result of how the sheet was made' with wordier phrasing."
        ]
      ],
      "why": "With the underlined portion deleted, the sentence reads smoothly: 'The fibers in it lie mostly one way as a result of how the sheet was made.' Every alternative repeats that cause.",
      "steps": [
        "Read the sentence with the underlined words removed to confirm smooth grammar and complete meaning.",
        "Notice that every alternative duplicates 'as a result of how the sheet was made.'"
      ],
      "hint": "Read the words right after the underlined span before deciding whether the span is needed.",
      "trap": "Keeping a plausible manufacturing detail that says the same thing as the clause after it."
    },
    {
      "number": 3,
      "subskill": "introductions",
      "family": "paragraph-opening",
      "difficulty": "Medium",
      "stem": "Which choice, if added here, provides the most effective opening for this paragraph?",
      "key": "The first decision a binder makes is the one that cannot be revisited.",
      "wrong": [
        [
          "Papermaking by machine became widespread in Europe during the nineteenth century.",
          "The history of papermaking is never taken up again anywhere in the essay."
        ],
        [
          "Signatures may contain anywhere from one to six sheets depending on the paper.",
          "A variation in signature size is a detail the paragraph does not go on to use."
        ],
        [
          "There are several considerations that a binder must keep in mind at this stage.",
          "The vague plural promises a list where the paragraph explains one irreversible choice."
        ]
      ],
      "why": "Paragraph 1 ends by saying everything follows from the grain. This paragraph is about the fold that commits to it, so the opening should mark that it cannot be undone.",
      "steps": [
        "Note what paragraph 1 claims: the grain governs everything after it.",
        "Choose the opening that makes this paragraph the first consequence."
      ],
      "hint": "The paragraph ends on 'no amount of care later will correct it'; the opening should agree.",
      "trap": "Every choice is true about bookbinding, so accuracy alone cannot decide it."
    },
    {
      "number": 4,
      "subskill": "transitions",
      "family": "first-step-transition",
      "difficulty": "Easy",
      "keep": true,
      "wrong": [
        [
          "However,",
          "Folding sheets into signatures illustrates the opening step rather than opposing Sentence 1."
        ],
        [
          "Nevertheless,",
          "Nothing in Sentence 2 contradicts the claim that the first decision cannot be revisited."
        ],
        [
          "Instead,",
          "Folding does not replace an earlier binding step; it is the opening step itself."
        ]
      ],
      "why": "Sentence 1 refers to 'The first decision a binder makes,' and Sentence 2 immediately begins the binding workflow with folding sheets into signatures. 'First,' marks that starting step cleanly.",
      "steps": [
        "Link Sentence 1 ('The first decision') to Sentence 2 (folding sheets into signatures).",
        "Keep 'First,' and eliminate contrast transitions."
      ],
      "hint": "Check whether folding is the opening step or a contrast to Sentence 1.",
      "trap": "Changing an already accurate opening-step transition."
    },
    {
      "number": 5,
      "subskill": "relevance",
      "family": "kept-consequence-sentence",
      "difficulty": "Medium",
      "stem": "The writer is considering deleting the preceding sentence (“A book gathered against the grain will not lie open, and the pages cockle in damp weather despite careful sewing and fitting later in the process.”). Should the sentence be kept or deleted?",
      "key": "Kept, because it shows why a wrong grain choice at the fold cannot be undone later.",
      "wrong": [
        [
          "Kept, because it explains how many sheets are nested together to form a sixteen-page signature.",
          "The sixteen-page count was already supplied in Sentence 2, not in this sentence."
        ],
        [
          "Deleted, because the essay states in Paragraph 5 that pressing overnight cures cockled pages.",
          "Paragraph 5 mentions pressing the finished book overnight, not fixing against-the-grain cockling."
        ],
        [
          "Deleted, because damp weather is unrelated to how well a sewn book opens flat on a table.",
          "Cockling in dampness and refusing to lie open are both direct physical symptoms of wrong grain."
        ]
      ],
      "why": "Paragraph 2 opens by calling grain orientation 'the one decision that cannot be revisited.' Showing that poor folding ruins opening and flatness even after careful sewing directly proves that opening claim.",
      "steps": [
        "Re-read the opening sentence of Paragraph 2 ('cannot be revisited').",
        "Confirm the sentence supplies the concrete proof for why later sewing cannot rescue a bad fold."
      ],
      "hint": "Check how this sentence backs up Paragraph 2's opening sentence.",
      "trap": "Deleting a concrete consequence on the assumption that Paragraph 2 only defines folding."
    },
    {
      "number": 6,
      "subskill": "conciseness",
      "family": "stacked-redundancy",
      "difficulty": "Easy",
      "keep": false,
      "key": "to its neighbors alone",
      "noChange": "'And only to them' repeats exactly what 'alone' has already said.",
      "wrong": [
        [
          "to its neighbors and only to them",
          "'Only to them' now carries the sense 'alone' carried more briefly."
        ],
        [
          "to only its neighbors alone",
          "Two limiting words remain where the sentence needs one."
        ]
      ],
      "why": "'Alone' already restricts the attachment to the neighboring signatures. Any further phrase restricting it to the same thing adds length without meaning.",
      "steps": [
        "Notice the two halves of the phrase impose the same restriction.",
        "Keep the shorter one."
      ],
      "hint": "Stacked limiting words usually mean one can go.",
      "trap": "The doubled phrasing sounds emphatic, which is how redundancy survives revision."
    },
    {
      "number": 7,
      "subskill": "organization",
      "family": "sentence-order-binding",
      "difficulty": "Hard",
      "stem": "The writer wants to add the following sentence to Paragraph 3: “Because the thread links every gathering mechanically to the cloth tapes, the book holds together before a drop of adhesive touches the spine.” Where is the most logical placement?",
      "key": "Between the sentence about tying every signature through the tapes and the final sentence about glue.",
      "wrong": [
        [
          "Before the first sentence of Paragraph 3, before sewing or cloth tapes have been introduced.",
          "Referring to 'the thread' and 'the cloth tapes' before Sentences 1–2 introduce them breaks reference."
        ],
        [
          "After the final sentence of Paragraph 3, separating the sewing mechanism from why glue does less work.",
          "Stating that sewing holds the book before glue arrives naturally sets up why glue does less work afterward."
        ],
        [
          "At the end of Paragraph 5, after the separately built cloth case is pasted onto the text block.",
          "Paragraph 5 describes pasting endpapers to the case, not sewing signatures onto spine tapes."
        ]
      ],
      "why": "Sentence 2 describes sewing signatures onto tapes; the proposed sentence concludes that mechanical sewing already holds the book before adhesive is applied; Sentence 3 then follows naturally with 'Brushed on afterward, the glue does much less work.'",
      "steps": [
        "Trace the reference chain: tapes and needle (Sentence 2) -> mechanical hold before adhesive (proposed) -> glue brushed on afterward (Sentence 3).",
        "Confirm placing the sentence between Sentences 2 and 3 makes 'Brushed on afterward' flow seamlessly."
      ],
      "hint": "Look at the words 'Brushed on afterward' in the final sentence of Paragraph 3.",
      "trap": "Placing the sentence after the final sentence so 'Brushed on afterward' lacks a direct mention of adhesive."
    },
    {
      "number": 8,
      "subskill": "transitions",
      "family": "sequence-transition",
      "difficulty": "Medium",
      "keep": false,
      "key": "Next,",
      "noChange": "'Similarly' claims a likeness, but this paragraph is the following step in the sequence.",
      "wrong": [
        [
          "Consequently,",
          "Rounding is not caused by the sewing; it is simply what happens after it."
        ],
        [
          "Even so,",
          "Nothing in the previous paragraph is being conceded or contradicted."
        ]
      ],
      "why": "The essay walks through the binding in order, and this paragraph takes the next step. The transition should mark sequence rather than resemblance.",
      "steps": [
        "Ask where this paragraph falls in the process.",
        "Choose the transition that marks the next stage."
      ],
      "hint": "The essay is organized by order of operations, so its transitions mostly count.",
      "trap": "'Similarly' is doing nothing at all, and words doing nothing are easy to read past."
    },
    {
      "number": 9,
      "subskill": "precision",
      "family": "vague-noun",
      "difficulty": "Medium",
      "keep": false,
      "key": "form a shoulder",
      "noChange": "'Make a thing' names nothing, and the next sentence depends on the name.",
      "wrong": [
        [
          "create a sort of ridge",
          "The hedged phrasing still withholds the term the next sentence uses."
        ],
        [
          "produce a raised area",
          "The description is longer and does not supply the noun that follows."
        ]
      ],
      "why": "The next sentence begins 'The shoulder,' so this sentence has to introduce that noun. Without it the definite article points at nothing.",
      "steps": [
        "Read the first words of the following sentence.",
        "Supply the noun it refers back to."
      ],
      "hint": "The sentence after this one tells you the word.",
      "trap": "'A thing' reads as informal shorthand rather than as a missing definition."
    },
    {
      "number": 10,
      "subskill": "pronouns",
      "family": "pronoun-with-a-clear-antecedent",
      "difficulty": "Easy",
      "keep": false,
      "wrong": [
        [
          "this",
          "The bare demonstrative points at the clause rather than at a noun."
        ],
        [
          "the boards",
          "Naming the boards reverses the claim, since the shoulder is what makes it work."
        ]
      ],
      "why": "The pronoun refers to 'The shoulder,' the singular subject of the sentence, and the sentence is crediting the shoulder rather than the boards.",
      "steps": [
        "Find the subject of the sentence: the shoulder.",
        "Keep the singular pronoun that matches it."
      ],
      "hint": "The subject of the first clause is the antecedent.",
      "trap": "'Boards' is plural and sits immediately before the pronoun.",
      "key": "it",
      "noChange": "The plural pronoun does not agree with the singular noun 'The shoulder.'"
    },
    {
      "number": 11,
      "subskill": "support",
      "family": "supporting-detail",
      "difficulty": "Medium",
      "stem": "Given that all the choices are true, which one, if added here, best supports the essay's point that the book block and the case are made independently?",
      "key": "A binder can have a finished case sitting on the bench for weeks before the block that goes in it exists.",
      "wrong": [
        [
          "Bookcloth is usually a woven fabric backed with paper or starch filling.",
          "The composition of the covering material says nothing about the order of work."
        ],
        [
          "Boards are cut slightly larger than the pages so that they overhang on three sides.",
          "The overhang is a dimension rather than evidence of separate construction."
        ],
        [
          "Casing-in is the term binders use for joining the two halves together.",
          "Naming the step restates the sentence that follows instead of supporting the claim."
        ]
      ],
      "why": "The paragraph's claim is that the case is built separately. The detail that supports it is the one showing the two halves need not exist at the same time.",
      "steps": [
        "Name the claim: the case is made on its own, apart from the book.",
        "Keep the choice that demonstrates the independence rather than describing the case."
      ],
      "hint": "The support has to be about timing, since the claim is about separateness.",
      "trap": "The casing-in choice uses the right vocabulary and merely renames the next sentence."
    },
    {
      "number": 12,
      "subskill": "apostrophes",
      "family": "singular-possessive",
      "difficulty": "Easy",
      "keep": false,
      "key": "book's",
      "noChange": "The bare plural shows no possession, so the halves belong to nothing.",
      "wrong": [
        [
          "books'",
          "The plural possessive implies several books sharing one pair of halves."
        ],
        [
          "books's",
          "The form is standard for neither the singular nor the plural possessive."
        ]
      ],
      "why": "One book owns the two halves, so the noun takes the singular possessive: apostrophe, then s.",
      "steps": [
        "Ask how many books the sentence describes. One.",
        "Add apostrophe-s to form the singular possessive."
      ],
      "hint": "Decide the number of owners before placing the apostrophe.",
      "trap": "'Two halves' immediately after makes a plural feel correct."
    },
    {
      "number": 13,
      "subskill": "purpose",
      "family": "goal-assessment",
      "difficulty": "Hard",
      "stem": "Suppose the writer's goal had been to describe a process in which an early, invisible decision determines whether the finished object works. Would this essay accomplish that goal?",
      "key": "Yes, because the grain direction is chosen at the fold, is invisible in a bound book, and decides whether it opens.",
      "wrong": [
        [
          "Yes, because the case is constructed separately from the sewn book block.",
          "Separate construction is a fact about sequence, not about an invisible early decision."
        ],
        [
          "No, because the essay states that glue does much less work than people assume.",
          "That correction concerns a later step and does not bear on the grain at all."
        ],
        [
          "No, because rounding and backing are described as the steps that make a book open flat.",
          "Those steps depend on signatures already folded with the grain running correctly."
        ]
      ],
      "why": "The grain is set before anything is sewn, cannot be seen once the book is bound, and the closing sentence makes it the first term in the chain that ends in whether the book opens.",
      "steps": [
        "Find the decision the essay says cannot be corrected later.",
        "Keep the reason that names it and connects it to the finished book."
      ],
      "hint": "The last sentence of the essay states the chain in order.",
      "trap": "One wrong choice cites the essay's other memorable claim, which is about a later step."
    },
    {
      "number": 14,
      "subskill": "conclusions",
      "family": "delete-unrelated-ending",
      "difficulty": "Hard",
      "stem": "The writer is considering deleting the final sentence of Paragraph 6 (“Many university libraries also maintain climate-controlled vaults for rare medieval manuscripts.”). Should the sentence be kept or deleted?",
      "key": "Deleted, because storage vaults break the closing recap of binding order.",
      "wrong": [
        [
          "Kept, because it proves that books bound with the grain never suffer damage from damp air.",
          "Climate-controlled vaults for medieval manuscripts do not prove anything about paper grain."
        ],
        [
          "Kept, because it explains why binders build the cloth case separately before pressing the book.",
          "Library vaults have no connection to separate case-building in Paragraph 5."
        ],
        [
          "Deleted, because the essay argued earlier that handmade books rarely last more than a few years.",
          "The essay never makes that claim; it explains how proper sequence makes a book open flat and endure."
        ]
      ],
      "why": "The sentence 'The grain decides the fold, the fold decides the sewing, and the sewing decides whether the thing will open at all' closes the essay with crisp structural symmetry. Adding a stray sentence about rare-book vaults breaks that closure.",
      "steps": [
        "Compare the rhythmic chain sentence with the added sentence about library vaults.",
        "Delete the vault sentence using the rationale that accurately describes the essay."
      ],
      "hint": "Spot where the real closing sentence ends and an unrelated extra sentence begins.",
      "trap": "Keeping a book-related detail at the end even though it changes the subject from craft to archives."
    }
  ]
};
