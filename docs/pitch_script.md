# Pitch script: ten minutes, ten slides

For the pitch deck (`slides/pitch.html`, built to `/slides/pitch.html` on the
site). Slides are in [slides/src/pitch.tsx](../slides/src/pitch.tsx); keep the
two in step.

- **▶** means press the right arrow (or space) once. Every press is marked, so
  if the slide and the script disagree, a press was missed.
- **Click** means a mouse click on the slide itself.
- About 1,125 spoken words: 9 minutes at an unhurried 125 words a minute, plus
  about a minute of waiting and clicking on slides 5 and 7.
- Before starting: open the deck, press `f` for full screen, pick the look
  with `t`, and stay on slide 1.

| Slide | | Time on slide | Clock at the end |
|---|---|---|---|
| 1 | Title | 0:25 | 0:25 |
| 2 | The problem | 1:05 | 1:30 |
| 3 | The pipeline | 1:00 | 2:30 |
| 4 | OCR | 1:15 | 3:45 |
| 5 | Passage map | 0:50 | 4:35 |
| 6 | Parking and walking | 1:05 | 5:40 |
| 7 | The assistant (demo) | 1:30 | 7:10 |
| 8 | Evaluation | 0:55 | 8:05 |
| 9 | A failure | 1:00 | 9:05 |
| 10 | Close | 0:55 | 10:00 |

If time is short, cut slide 5 (say its last sentence on slide 6) and show one
demo run instead of two. That saves about 1:15.

---

## 1 · Title (0:25)

Good afternoon. I'm Zhanchao Yang.

Penn has been writing campus plans since 1948. Together they are a
seventy-year record of how a university decided to use its land. My project
makes that record something you can ask a question, and get an answer that
points to the page it came from.

**▶** *(to slide 2)*

## 2 · The problem (1:05)

Here is a question a planner might ask: when did Penn stop planning for cars
and start planning for people on foot?

The answer is in these documents. Each bar is one plan, and its height is the
number of pages. The dark bars are scans. Only the three light ones at the
right, Penn Connects, have text a computer can read.

**▶** *(the three numbers appear)*

Seventeen plans. One thousand seven hundred and eighty-seven pages. Fifteen
hundred of them are pictures of pages: every plan before 2006. You cannot
search them, you cannot compare them, and to answer my question today you
would read all of them.

So the record exists, and nobody can search it. That is the problem.

**▶** *(to slide 3)*

## 3 · The pipeline (1:00)

I built one pipeline with four steps.

First, read. An open-source OCR model, PP-OCRv6, turns every scanned page into
text, on a laptop.

**▶** *(Check)*

Second, check. I typed 92 paragraphs by hand, without seeing the model's
output, so I could score the OCR against a person.

**▶** *(Compare)*

Third, compare. The text becomes about seventeen hundred passages. Each one is
embedded, so I can group them by theme and by period.

**▶** *(Ask)*

Fourth, ask. A small language model, running locally, answers questions from
those passages, and it has to cite them.

Two rules run through all of it. Every stage is measured before the next one
depends on it. And everything is open source and stays on one laptop.

**▶** *(to slide 4)*

## 4 · OCR (1:15)

First result. I expected to have to train the OCR on these old typefaces. I
did not.

On pages the model had never seen, it gets 0.63 percent of characters wrong.
The red dashed line is the interesting part: when two people type the same
paragraph, they disagree on 0.7 percent. The free model is already inside the
margin of a second typist.

**▶** *(the fine-tuning line appears)*

I fine-tuned it anyway, on 209 lines I had typed. It scored 0.62. On twelve
thousand characters that is one character better. A tie. So there was nothing
to train, and I used the model as published.

**▶** *(the risk appears)*

What is left is a different kind of error. Sometimes the detector does not see
a line at all, and the sentence just disappears. Nothing in the text tells you
it is gone. That is most of the remaining error, and it is the one I would
warn any archive about.

**▶** *(to slide 5)*

## 5 · Passage map (0:50)

With the text in hand, this is the whole archive. Every dot is a passage of
about a thousand characters, and dots that are close together mean similar
things.

The blue dots are the 1960s. They sit together, because the 1961, 1963 and
1966 plans are really one plan revised twice.

**Click** `Late 1970s` *(in the list on the right)*

The late 1970s move to one corner. That corner is a landscape plan: trees and
planting.

**Click** `2006-2018`

And Penn Connects has its own region again: the land east of campus, along the
river. The subject of the plans moves, period by period.

**▶** *(to slide 6)*

## 6 · Parking and walking (1:05)

Now I can answer the question I started with, and the answer surprised me.

The brown line is the share of each period's text about parking. It is flat:
three to seven percent, in every period, for seventy years. Parking never
leaves.

The blue line is walking. Before 1977 it is four to seven percent of a plan.
After 1977 it is ten to seventeen. The idea is older than that. The 1961 plan
already wants to close Locust Street to cars. What changes is how much of the
plan is given to it.

**▶** *(2006 appears)*

And the word sustainability does not appear as a subject until Penn Connects
in 2006, at two percent.

So Penn did not replace the car with the pedestrian. It kept planning for
parking, and added walking, landscape and then sustainability beside it. One
caution: this measures how much the plans talk about a subject, not what they
say about it.

**▶** *(to slide 7)*

## 7 · The assistant (1:30)

For what they say, there is the assistant. These are recorded runs, shown
exactly as the model wrote them.

*(The first run, "Parking figure, 1961", plays by itself. Wait for the answer.)*

The question is how many parking spaces the 1961 plan projected. The model
chose a search, got passages from the archive, and answered: three thousand
spaces for 1965, thirty-three hundred for 1970. The small numbers are
citations.

**Click** *a highlighted citation number in the answer*

On the right is the passage it cites: the table on page 29 of the 1961 plan. I
checked it by hand, and it matches.

**Click** `Parking, 1960s to 1970s` *(fifth in the row at the top)*

This one I kept because it is wrong. Asked how parking policy changed over two
decades, it builds its answer on a passage about student housing. It reads
just as confidently as the first one. That is why every answer comes with its
sources, and why I tested it properly.

**▶** *(to slide 8)*

## 8 · Evaluation (0:55)

Eighteen questions, where I had already found the right page by hand. Each one
asked three times. Every dot is one run.

For questions about a single plan: in 37 of 39 runs the right page was in
front of the model. In 34 the answer had the right fact. But in only 30 did it
cite the passage that actually holds that fact.

**▶** *(the two small numbers appear)*

And it gets worse at the edges. Of nine runs on questions the archive cannot
answer, it declined six and made something up in three. On parking across
decades: zero of three.

Let me show you one of those three.

**▶** *(to slide 9)*

## 9 · A failure (1:00)

I asked: what tuition did the 1961 plan propose? The plan does not propose any
tuition. This is what the model said, three times out of three.

*(Read the sentence on the slide.)*

**▶** *(the dollar sign and "per year" are struck out; the table appears)*

Here is where the number came from. It is a table of student enrolment. Twelve
hundred and fifty is a count of students. The model added a dollar sign and
"per year".

**▶** *(the conclusion appears)*

And my automatic check passed it, because 1,250 really is in the source. That
is the lesson I would take to any system like this: a number that appears in a
source is not the same as a sentence the source supports.

**▶** *(to slide 10)*

## 10 · Close (0:55)

So what does this give an archive? A finding aid, not an oracle.

One: a searchable archive without training anything. About six hours of
laptop time, free models, and no document sent anywhere.

**▶**

Two: the right page in about ten seconds, 37 times out of 39. The citation is
the product. The sentence above it still has to be read.

**▶**

Three, what is next: a second pass that checks every claim against the passage
it cites. And then other archives, because nothing here is specific to Penn.
Any city or university with a shelf of scanned plans could do the same.

**▶** *(Thank you)*

Thank you. I'm happy to take questions.

---

## Questions likely to come up

| Question | Short answer |
|---|---|
| Why not use a large cloud model for OCR or answers? | Scope and reproducibility: the aim was an open, local pipeline whose limits are measured. Retrieval would be unchanged with a larger model; a 12B to 14B model fits the same laptop and is the obvious next test. |
| Is 92 paragraphs enough? | Enough to show the two models are tied (one character in 12,203, against 0.7 % human disagreement). Not enough to rank documents: three scans have clearly lower confidence. |
| How do you know the themes are right? | Five random passages per theme were read: 46 of 60 right. Four themes failed and are shown but not interpreted. A finding is stated only when the themes and the unsupervised clusters agree. |
| Does OCR error affect the analysis? | Typed and OCR versions of the 92 paragraphs have a mean cosine of 0.996, and each OCR paragraph's nearest neighbour is its own typed version in 92 of 92. The exception is a lost line. |
| What about maps and tables? | Maps and drawings are not searchable. Fifty tables are indexed as OCR rows without column structure, which is where the invented figures come from. |
| Why are there gaps in the timeline? | The archive holds no plans for 1949 to 1960 or 1967 to 1976. A question about the 1950s can only be answered from later plans looking back. |
| Why did fine-tuning fail at first? | PP-OCRv6 pools to 40 columns in training mode, too few for a 70-character line: 24 % similarity before any update. With inference pooling and frozen BatchNorm it is 100 %. |
| How long does an answer take? | 10.8 seconds on average, on a laptop CPU and GPU with `llama3.1:8b`. |
