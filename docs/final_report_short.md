# Reading seventy years of Penn's campus plans

**OCR, semantic analysis and a local, source-citing assistant for a historical planning archive**

Zhanchao Yang 

<https://github.com/zyang91/ai-sustainbility-final>

## Summary

Penn's campus plans from 1948 to 2018 record seventy years of decisions about
land, parking, walking and open space, but every plan before 2006 survives
only as a scan that cannot be searched. This project builds one pipeline from
the scanned page to a cited answer, using open-source models on one laptop,
and measures each stage before the next one depends on it. Three results:
off-the-shelf OCR is already as accurate as a second human typist, so
fine-tuning was not needed; the plans keep a steady share of their text for
parking while the share for walking roughly doubles after 1977; and a small
local language model finds the right page in 37 of 39 runs but still invents
figures, so its answers must be checked against the sources it shows.

## 1. Problem and questions

A planner who asks "when did Penn stop planning for cars and start planning
for people on foot?" has to read about 1,800 pages by hand. The project asks three questions. 
- Can open-source OCR read the archive reliably, and does fine-tuning help?
- How did the plans' concerns change over seventy years? 
- Can a local language model answer questions with page citations, and where does it
fail?

## 2. Data and method

The archive is 33 PDFs and 1,787 pages: 17 plans after second scans of the
same plan are removed. 1,503 pages are scans (1948 to 1998); Penn Connects
(2006, 2012, 2018) is born-digital. There are no plans for 1949 to 1960 or
1967 to 1976.

![Figure 1. The pipeline. Blue boxes are processing stages, brown boxes are the two evaluations.](figures/pipeline.svg)

- **OCR and its benchmark.** PaddleOCR (PP-OCRv6) reads every scanned page.
  To score it, 92 paragraphs sampled from every scanned document were typed by
  hand without seeing the model's output, and split by page into train,
  validation and a held-out test set of 33. Fourteen were typed twice, which
  shows that two careful typists disagree on 0.7 % of characters. The
  recognition model was also fine-tuned on 209 typed lines.
- **Corpus.** 471 doubtful pages were reviewed by hand (447 removed: maps,
  covers, handwriting). A filter keeps running prose and drops headers and map
  labels. The text becomes 1,754 passages of about 1,000 characters, each with
  its plan, year, draft or published status and pages.
- **Semantic analysis.** Each passage is embedded with `bge-base-en-v1.5`,
  then assigned to one of 12 planning themes and, separately, clustered with
  no theme list. Themes were checked by reading five passages each (46 of 60
  right); four themes failed and are not interpreted.
- **Assistant.** The passages are indexed in ChromaDB. `llama3.1:8b`, running
  locally in Ollama, sees only numbered passages and must cite them. It was
  tested on 18 questions whose source pages were found by hand, each asked
  three times.

## 3. Results

**OCR: the pretrained model is enough.** On the held-out test set the two
models are tied, and both are inside the margin of human disagreement. The
pretrained model was used for the whole archive (6.3 hours on a laptop CPU).

| Held-out test, 12,203 characters | Character error rate | Character errors |
|---|---|---|
| Pretrained PP-OCRv6 | 0.63 % | 77 |
| Fine-tuned on 209 lines | 0.62 % | 76 |
| Two people typing the same paragraph | about 0.7 % | |

Of 173 dates, numbers and names, 168 were read exactly, and no number was
read as a different number. The error that matters is a line the detector
never sees: the sentence disappears and nothing in the text shows it. Lost
lines cause about 62 of the 77 test errors.

**Semantic analysis: parking stays, walking grows.** Parking and traffic take
3 to 7 % of every period's passages for seventy years. Pedestrian circulation
rises from 4 to 7 % before 1977 to 8 to 13 % after. The 1961 plan already
proposes closing Locust Street to cars, so the idea is older than its
prominence. Sustainability appears as a subject only in Penn Connects (2 %).
Penn did not replace the car with the pedestrian; it added walking, landscape
and then sustainability beside it. The embeddings also show that the 1961,
1963 and 1966 plans are one text revised twice, and that the 1992 Land Use
Plan is the nearest earlier plan to Penn Connects. OCR errors do not change
these results: the typed and OCR versions of the 92 benchmark paragraphs have
a mean cosine similarity of 0.996.

![Figure 2. Share of each period's passages assigned to two themes. Shares measure how much the plans discuss a subject, not what they propose.](figures/parking_walking.svg)

**Assistant: it finds the page, but not always the truth.**

| Questions about one named plan (39 runs) | Result |
|---|---|
| Source page among the passages given to the model | 37 of 39 |
| Answer contains the right fact | 34 of 39 |
| Answer cites the passage that holds the fact | 30 of 39 |
| Questions the archive cannot answer, correctly declined (9 runs) | 6 of 9 |
| Parking policy across two decades, acceptable (3 runs) | 0 of 3 |

Asked what tuition the 1961 plan proposed, the model answered "$1,250 per year
for graduate students" in 3 of 3 runs. The plan proposes no tuition: 1,250 is
an enrolment count from a table, given a dollar sign. An automatic check that
every figure in an answer occurs in a retrieved passage passed, because the
number is there. A number that appears in a source is not a sentence the
source supports. The assistant is therefore a finding aid: the citation is the
useful output, and the sentence above it still has to be read.

## 4. Limitations

- **Periods are documents.** The late 1970s are mostly one landscape plan and
  the 1980s mostly three annual reports, so a change between periods can be a
  change between kinds of document.
- **Tables, maps and drawings** are a large part of every plan. Tables are
  kept as unstructured OCR rows, and maps are not searchable.
- **One annotator.** The typed text, the theme check and the evaluation's
  source pages are all the author's, and 18 questions show which kinds of
  question fail, not how often.
- **One embedding model and one 8B language model** were tested.
