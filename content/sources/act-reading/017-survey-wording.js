"use strict";

// Fact-check: Rugg (1941), Experiments in Wording Questions: II: https://doi.org/10.1086/265467
// Fact-check: No numerical results are reproduced; the passage describes the direction of the wording effect.

module.exports = {
  id: "act-reading-p017",
  type: "social-science",
  title: "The Question Behind the Answer",
  intro: "This original passage discusses the design of opinion surveys. The table contains invented split-ballot results illustrating the wording effects described in the passage.",
  content: `A survey experiment reported by Donald Rugg in 1941 used a design that has been
repeated in some form ever since. Researchers put two versions of the same question to two matched
samples. One asked whether the United States should *forbid* public speeches against
democracy. The other asked whether the United States should *allow* such speeches. If the
two words are opposites, the answers should mirror each other: whatever share says forbid
should match the share that says do not allow. They did not. More respondents opposed allowing the speeches than favored forbidding them.
The comparison was between two groups answering logically equivalent versions. Each respondent saw one version,
so the result does not show anyone personally answering both ways.

Nothing was wrong with the sample. The gap is a property of the words. *Forbid* carries a
weight that *allow* does not; a respondent who is uneasy about the speeches may still balk
at forbidding them, because forbidding is an act with a history and allowing feels like
merely standing aside. The effect has been reproduced across languages and decades, on
subjects from firearms to advertising, and it is one of the most reliable findings in the
field.

It is also only one of several such effects, and the others are less dramatic and harder to
avoid. Respondents asked to agree or disagree can show a tendency toward agreement
beyond their underlying view of the statement; put the same proposition negatively and a portion of
the same people will agree with that too. Questions asked earlier in an interview change the
answers to questions asked later, because the first question tells the respondent what the
survey is about and what sort of person is being described. Offering an explicit "no
opinion" option can change the reported split substantially, since a respondent with a weak
view will take the exit if one is provided and will otherwise pick a side.

The invented table below illustrates four matched split-ballot tests (each n = 1,000, sampling margin ±3.1 percentage points).

Table 1. Illustrative split-ballot survey responses by question framing

Test topic          | Wording A (% restrictive) | Wording B (% restrictive) | Difference (pts)
Public speeches     | "Forbid" (46%)            | "Not allow" (62%)         |       16
Outdoor signage     | Forced choice (54%)       | With "no opinion" (41%)   |       13
Transit funding     | Agree-disagree (63%)      | Forced choice (49%)       |       14
Local park hours    | "Forbid" (71%)            | "Not allow" (73%)         |        2

The natural response is to conclude that surveys measure nothing, and that response is
wrong, though it takes some care to say why. What the wording effects demonstrate is that
many people do not carry a fixed, retrievable answer to the question being asked. They carry
considerations — things they know, things they feel, things they have recently heard — and
the question assembles an answer out of whichever considerations it makes available. The
answer is real. It is also constructed at the moment of asking, which is why a different
question produces a different one.

That model has a practical consequence, and good survey organizations act on it. If an
answer is assembled from what a question makes available, then no single question is
authoritative and the remedy is to ask several. A well-designed instrument approaches the
same underlying attitude from different directions — an agree-disagree item, a forced
choice, a rating, a question about a concrete case — and reports the pattern across them
rather than a headline from any one. Where the versions converge, something stable is being
measured. Where they diverge, the divergence is the finding, and it usually points at a
population that has not made up its mind rather than at an instrument that has failed.

The habit that survives all this is the practice of reporting a single percentage to one
decimal place, with a margin of error attached that describes only sampling. That margin is
honest as far as it goes. It quantifies the risk that this sample differs from the
population. It says nothing whatever about the risk that a different verb might have moved
the figure substantially. That additional source of uncertainty cannot be read from
the sampling margin alone.`,
  questions: [
    {
      subskill: "main idea",
      family: "central-claim",
      difficulty: "Medium",
      stem: "The passage is chiefly concerned with:",
      key: "why the wording of a question shapes the answer it gets.",
      wrong: [
        ["how survey samples are drawn from a large population.", "Sampling appears only at the end, and the passage says nothing was wrong with the sample."],
        ["why the public holds inconsistent views about free speech.", "The speech question is an example; the passage never analyzes that opinion itself."],
        ["how researchers first learned to conduct interviews by telephone.", "No history of interviewing methods or technology appears in the passage."],
      ],
      why: "The passage opens with the forbid-and-allow demonstration, adds three further wording effects, and explains them by saying an answer \"is constructed at the moment of asking.\"",
      steps: [
        "Note what the opening experiment is used to establish.",
        "Check that the option covers the model offered in the fourth paragraph.",
      ],
      hint: "Compare which part of the wording changes between matched samples.",
    },
    {
      subskill: "locate detail",
      family: "stated-detail",
      difficulty: "Easy",
      stem: "According to the passage, Rugg's two versions of the question differed in whether respondents were asked about:",
      key: "forbidding speeches or allowing them.",
      wrong: [
        ["supporting democracy or opposing it.", "Both versions concerned speeches against democracy; the changed element was the action proposed toward those speeches."],
        ["public speeches or private conversations.", "Both versions asked about public speeches."],
        ["a national policy or a local policy.", "Both versions concerned the United States."],
      ],
      why: "The opening paragraph contrasts a version asking about forbidding public speeches against democracy with one asking about allowing such speeches.",
      steps: [
        "Locate the two versions of the question in the opening paragraph.",
        "Identify which action word changes between them.",
      ],
      hint: "The two verbs are italicized.",
    },
    {
      subskill: "cause and effect",
      family: "cause-of-an-effect",
      difficulty: "Easy",
      stem: "The passage explains that an explicit \"no opinion\" option changes results because respondents who:",
      key: "hold a weak view will take the exit offered.",
      wrong: [
        ["dislike the interviewer will end the conversation.", "No effect of the interviewer on responses is discussed in the passage."],
        ["have strong views will restate them more forcefully.", "The effect is attributed to weak views, not to strengthening firm ones."],
        ["misunderstand the question will ask for a repetition.", "Comprehension problems are never raised as a source of the shift."],
      ],
      why: "The passage explains that an explicit no-opinion option changes the split because someone with a weak view may use that option instead of choosing a side.",
      steps: [
        "Locate the sentence about the no-opinion option.",
        "Read the clause introduced by *since*.",
      ],
      hint: "The sentence gives the reason after a comma.",
    },
    {
      subskill: "interpret detail",
      family: "detail-interpretation",
      difficulty: "Easy",
      stem: "The difference between the two matched samples indicates that:",
      key: "equivalent logical formulations produced different group response rates.",
      wrong: [
        ["individual respondents contradicted themselves within the same interview.", "Each respondent received one version; the comparison is between groups."],
        ["both groups refused to answer the question they received.", "The passage reports substantive answers, not a refusal to participate."],
        ["respondents changed their minds after hearing the second version.", "The design does not ask the same respondents both versions."],
      ],
      why: "The opening paragraph says each group received one wording. Different group response rates under equivalent formulations do not show that any individual answered both versions inconsistently.",
      steps: [
        "Identify the unit being compared: one sample with another.",
        "Distinguish a group response rate from an individual change of mind.",
      ],
      hint: "The design compares two groups, not two answers from one person.",
    },
    {
      subskill: "meaning in context",
      family: "vocabulary-in-context",
      difficulty: "Medium",
      stem: "As it is used in the fourth paragraph, the word *considerations* refers to:",
      key: "the material from which an answer gets assembled.",
      wrong: [
        ["the courtesies respondents extend to an interviewer.", "The paragraph is about mental content, not about manners during an interview."],
        ["the factors researchers weigh when choosing a sample.", "The word describes what respondents carry, not what researchers decide."],
        ["the reasons a person gives for refusing to take part.", "Non-response is not discussed anywhere in the passage."],
      ],
      why: "The paragraph says people \"carry considerations — things they know, things they feel, things they have recently heard — and the question assembles an answer out of whichever considerations it makes available.\"",
      steps: [
        "Read the material set off by dashes, which defines the word.",
        "Note what the rest of the sentence says is done with them.",
      ],
      hint: "The sentence defines the word and then gives it a job.",
    },
    {
      subskill: "logical inference",
      family: "supported-inference",
      difficulty: "Medium",
      stem: "The passage implies that two differently worded questions on one topic will diverge most when respondents:",
      key: "have not settled the matter for themselves already.",
      wrong: [
        ["are interviewed by telephone rather than in person.", "The mode of interview is never mentioned as a factor in the passage."],
        ["are asked the questions in the same sitting.", "Order effects are described within an interview, not as a cause of divergence."],
        ["belong to samples drawn from different populations.", "The passage stresses that the samples were matched and the effect remains."],
      ],
      why: "The fourth paragraph says the effects show that \"many people do not carry a fixed, retrievable answer,\" and that the answer is instead assembled from what the question makes available.",
      steps: [
        "Identify the condition the passage says produces constructed answers.",
        "Ask what would happen for a respondent who already held a firm view.",
      ],
      hint: "The model predicts stability where a fixed answer exists.",
    },
    {
      subskill: "function",
      family: "function-of-a-concession",
      difficulty: "Medium",
      stem: "The sentence granting that the margin of error \"is honest as far as it goes\" serves mainly to:",
      key: "limit a criticism to what the figure leaves out.",
      wrong: [
        ["defend the habit of reporting a decimal place.", "The decimal place is named as part of the habit the paragraph is criticizing."],
        ["concede that wording effects are usually very small.", "The paragraph says a different verb might move the figure substantially."],
        ["show that sampling risk is the larger of two risks.", "The passage distinguishes two sources of uncertainty without ranking their size."],
      ],
      why: "The paragraph says the margin \"quantifies the risk that this sample differs from the population\" and then that it \"says nothing whatever\" about wording. The concession fixes what the complaint is about.",
      steps: [
        "Identify what the sentence grants and what the next sentence withholds.",
        "Ask why an author would grant something before objecting.",
      ],
      hint: "The concession narrows the target rather than softening it.",
    },
    {
      subskill: "organization",
      family: "passage-structure",
      difficulty: "Medium",
      stem: "The passage is organized by moving from:",
      key: "a striking effect, to more of them, to an explanation and its use.",
      wrong: [
        ["a historical experiment, to its critics, to its eventual retraction.", "The Rugg finding is described as reproduced for decades, not retracted."],
        ["a practical problem, to two rival theories, to a judgment between them.", "Only one model of answering is offered, and no rival theory is stated."],
        ["a general rule, to its exceptions, to a revised version of it.", "The passage begins with a case, not a principle, and states no exceptions."],
      ],
      why: "The passage opens with the forbid-allow result, adds acquiescence, order, and no-opinion effects, then explains them with the considerations model, and finally draws a practical rule for designing instruments.",
      steps: [
        "Label each paragraph with the job it does.",
        "Check the option's sequence against those labels in order.",
      ],
      hint: "The fifth paragraph turns from explanation to practice.",
    },
    {
      subskill: "integrate table data",
      family: "reading-a-table",
      difficulty: "Medium",
      stem: "According to Table 1 and the fifth paragraph, on which topic do respondents appear to hold the most settled underlying view?",
      key: "Local park hours, where the two logically equivalent wordings differ by only 2 points.",
      wrong: [
        ["Public speeches, where the 'not allow' wording draws a 16-point higher share.", "A 16-point divergence shows strong sensitivity to wording rather than a settled underlying view."],
        ["Transit funding, where the agree-disagree format yields 63% support.", "A 14-point gap between formats signals substantial wording sensitivity rather than convergence."],
        ["Outdoor signage, where adding a 'no opinion' option lowers the share by 13 points.", "A 13-point shift when an exit is offered indicates weak views rather than settled ones."],
      ],
      why: "The fifth paragraph states that where differently framed versions converge, something stable is being measured, whereas divergence points to an unsettled public. In Table 1, local park hours shows by far the smallest wording gap (2 percentage points: 71% vs. 73%).",
      steps: [
        "Find the fifth paragraph's rule linking convergence across wordings to a stable underlying attitude.",
        "Compare the Difference column in Table 1 across all four topics: 16, 13, 14, and 2 points.",
        "Select local park hours, the only row where both versions closely agree.",
      ],
      hint: "Check which row in Table 1 shows the smallest gap between Wording A and Wording B.",
    },
    {
      subskill: "integrate table data",
      family: "integrating-table-and-text",
      difficulty: "Hard",
      stem: "Using Table 1 and the final paragraph, why would reporting only the ±3.1-point sampling margin for the public-speeches test be misleading?",
      key: "The 16-point wording shift exceeds the sampling margin by more than five times.",
      wrong: [
        ["The sample of 1,000 respondents is too small to calculate a sampling margin reliably.", "The final paragraph treats the sampling margin as honest for sampling risk, not miscalculated."],
        ["Both wordings of the public-speeches test produced figures below fifty percent.", "Wording B drew 62%, above fifty percent, and the issue is the gap between wordings."],
        ["The ±3.1-point margin accounts for verb choice but omits question-order effects.", "The final paragraph states that the sampling margin says nothing about verb choice at all."],
      ],
      why: "The final paragraph explains that a sampling margin measures only sampling risk and ignores how much a different verb can move the result. Table 1 puts concrete numbers on that contrast: a 16-point shift between 'forbid' (46%) and 'not allow' (62%) dwarfs the ±3.1-point sampling margin.",
      steps: [
        "Note the stated sampling margin (±3.1 percentage points) and the public-speeches wording gap (16 points).",
        "Compare 16 points against 3.1 points: the wording shift is more than five times larger.",
        "Connect that comparison to the final paragraph's point about what the sampling margin leaves out.",
      ],
      hint: "Compare the ±3.1-point sampling margin in the table note with the 16-point Difference column entry.",
      trap: "Assuming the sampling margin itself is mathematically wrong rather than incomplete.",
    },
  ],
};
