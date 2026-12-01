# Reading seventy years of Penn's campus plans

**OCR, semantic analysis and a local, source-citing assistant for a historical planning archive**

Zhanchao Yang

<https://github.com/zyang91/ai-sustainbility-final>

## Summary

The University of Pennsylvania's campus plans from 1948 to 2018 record seventy
years of decisions about land, parking, walking, open space and the
neighbourhood around the campus, but every plan before 2006 survives only as a
scan that cannot be searched. This project builds one traceable pipeline from
the scanned page to a cited answer, using open-source models on one laptop,
and measures each stage before the next one depends on it. Three results:

1. **Off-the-shelf OCR is already as accurate as a second human typist.**
   Pretrained PP-OCRv6 has a character error rate of 0.63 % on 33 held-out
   paragraphs; two people typing the same paragraph disagree at about 0.7 %.
   Fine-tuning on 209 hand-typed lines gains one character in 12,203, so it was
   not used. The error that matters is a line the detector never sees.
2. **Parking stays, walking grows.** Parking and traffic take 3 to 7 % of
   every period's passages for seventy years, while pedestrian circulation
   roughly doubles after 1977. The embeddings also show which plans are
   revisions of others.
3. **A local assistant finds the page but not always the truth.** An 8-billion
   parameter model had the source page in front of it in 37 of 39 runs and
   gave the right fact in 34, but invented tuition figures in 3 of 3 runs when
   the question assumed something the plan does not say.

## 1. Introduction

A campus plan is a statement of what an institution intends to do with its
land. Read in sequence, the plans show when a university stopped planning for
cars and started planning for people on foot, when landscape became a subject
of its own, and when energy and sustainability first appear. These are the
questions planners and historians of urban sustainability ask. Answering them
for Penn today means reading about 1,800 pages by hand, because the documents
before 2006 are images.

Large language models promise to shorten that reading, but a historical
archive is a hard case for them: the text must first be recovered from scans,
the corpus is small and uneven, and an answer is only useful if a reader can
check it against the page. The project therefore treats each stage as a
measurement problem and asks three questions, one per stage:

| | Question | How it is answered |
|---|---|---|
| 1 | Can open-source OCR read the archive reliably, and does fine-tuning on the archive help? | A benchmark against text typed by a person |
| 2 | How did the plans' concerns change from 1948 to 2018? | Transformer embeddings of every passage |
| 3 | Can a local language model answer questions with page citations, and where does it fail? | A retrieval-augmented assistant tested on 18 questions |

## 2. Data and methods

### 2.1 The archive

The archive is 33 PDFs and 1,787 pages. 1,503 pages are scans of plans from
1948 to 1998; Penn Connects (2006) and its updates (2012, 2018) are
born-digital and counted as one plan. The archive holds two scans each of the
1961, 1963 and 1966 Development Plans; the second copies are used for the OCR
benchmark but left out of the analysis, which leaves 17 plans, six of them
drafts. There are no plans for 1949 to 1960 or 1967 to 1976.

![Figure 1. The pipeline. Blue boxes are processing stages, brown boxes are the two evaluations.](figures/pipeline.svg)

### 2.2 Ground truth and OCR

A small Streamlit application shows one cropped paragraph and an empty box,
with no OCR text, so the typist is not led by the model. Ten pages per scanned
document were sampled, with blocks spread over three levels of scan quality.
92 paragraphs were typed (about five hours) and split by page into train (39),
validation (20) and a held-out test set (33); the near-identical 1960s editions
are split by document so the same text does not sit on both sides. Fourteen
paragraphs were typed twice, blind, which gives the 0.7 % floor below which a
difference between two models cannot be measured.

The engine is PaddleOCR 3.7.0 with `PP-OCRv6_medium` detection and
recognition, on CPU. Only recognition was fine-tuned: 209 line images, 20
epochs on a Colab T4, checkpoint chosen on 101 validation lines. The first
runs failed because the backbone, in training mode, pools each line to 40
columns, too few to spell a 70-character line; training with the inference
pooling and frozen BatchNorm statistics fixed it.

### 2.3 From pages to a corpus

The chosen model read all 1,503 scanned pages in 6.3 hours on a laptop CPU.
471 pages with a doubtful result were reviewed by hand and 447 removed (maps,
covers, handwriting). A prose filter keeps running sentences and drops titles,
running headers, map labels and low-confidence fragments. Neighbouring blocks
are joined into passages of about 1,000 characters, each carrying its plan,
year, draft or published status, section heading and page range. The result is
1,754 passages: 1,704 of prose and 50 tables, kept for search only.

### 2.4 Semantic analysis

Every prose passage is embedded with `BAAI/bge-base-en-v1.5`. Four analyses
check one another: each passage is assigned to one of 12 planning **themes**
by similarity to a short description; passages are **clustered** with k-means
(k = 12) and no theme list; **plan similarity** is the cosine between plans'
mean vectors; and **carried-over text** is each passage's most similar
passage in an earlier plan. The themes were checked by reading five random
passages each: 46 of 60 were right, and four themes with three or fewer right
are shown but not interpreted. A finding is stated only when a reliable theme
and the clusters agree.

### 2.5 The assistant and its evaluation

The passages are indexed in ChromaDB with year and status filters. A question
is answered by `llama3.1:8b` running locally in Ollama, which sees only
numbered passages, must cite them as `[n]`, and must say so when they do not
answer the question. In agent mode it chooses its own searches and year range;
a separate search takes the best two passages from every plan so that
questions about change over time are not answered from the longest reports.

Eighteen questions were written: 13 facts from one named plan (one in a
table), 2 about change across decades and 3 the archive cannot answer. The
source page for each was found by keyword search, not by the retriever under
test. Each question was asked three times (54 runs). Retrieval, the presence of
the expected fact and the citation are checked by code; the comparison answers
and refusals were read by hand.

## 3. Results

### 3.1 OCR: the pretrained model is enough

| Partition | Characters | Pretrained CER / WER | Fine-tuned CER / WER |
|---|---|---|---|
| Test (held out) | 12,203 | 0.63 % / 1.21 % | 0.62 % / 1.11 % |
| Validation | 5,711 | 1.24 % / 2.14 % | 1.21 % / 1.81 % |
| Train | 11,587 | 0.24 % / 0.91 % | 0.16 % / 0.59 % |
| Two people typing the same paragraph | | about 0.7 % | |

On held-out text the two models are tied (77 against 76 errors), and both are
inside the margin of human disagreement; the gain on the training set is the
model fitting lines it has seen. Of 173 dates, numbers and names, 168 were read
exactly, all 43 numbers were exact, and no number was read as a different
number. Of 31 word-level differences, 29 leave the sense intact. The other two
are text silently lost because the detector found no line, and lost lines
account for about 62 of the 77 test errors. Nothing in the transcription shows
that they are missing.

### 3.2 What the plans say, 1948 to 2018

**Parking stays, walking grows.** Parking and traffic take 3 to 7 % of every
period's passages: a standing concern, not the subject of one era. Pedestrian
circulation rises from 4 to 7 % before 1977 to 8 to 13 % after. The 1961 plan
already proposes closing Locust Street to cars, so the idea is older than its
prominence. Sustainability appears as a subject only in Penn Connects (about
2.5 % of passages).

![Figure 2. Share of each period's passages assigned to two themes. Shares measure how much the plans discuss a subject, not what they propose.](figures/parking_walking.svg)

**The subject matter shifts by period.** The 1960s plans are statements of
the plan and its institutional actors, with parking and commuting at their
highest. The late 1970s are dominated by trees, planting and landscape (22 %),
the 1980s by studies of one system at a time, the 1990s by the character of
the campus and land-use principles, and Penn Connects by the land east of
campus along the Schuylkill (36 %).

**The plans form lineages.** The 1961, 1963 and 1966 Development Plans are one
text revised twice: their mean vectors are 0.88 to 0.93 alike, and 27 % of the
1966 passages repeat an earlier edition. After 1966 no plan repeats more than
2 % of its passages; later plans paraphrase. The 1992 Master Land Use Plan is
the earlier plan closest to Penn Connects.

![Figure 3. Cosine similarity between plans' mean passage vectors, after subtracting the corpus mean. Dark blue blocks are plans that revise one another.](semantic/plan_similarity.png)

**OCR errors do not change these results.** For the 92 benchmark paragraphs,
the OCR and typed versions have a mean cosine similarity of 0.996 (two
different paragraphs: 0.543), and 90 of 92 get the same theme.

### 3.3 The assistant

| Measure | Result |
|---|---|
| Source page among the passages given to the model (13 single-plan questions, 39 runs) | 37 of 39 |
| Answer contains the right fact | 34 of 39 (87 %) |
| Answer cites the passage that holds the fact | 30 of 39 (77 %) |
| Unanswerable questions correctly declined (9 runs) | 6 of 9 |
| Change across decades, acceptable: pedestrians / parking (3 runs each) | 3 of 3 partly / 0 of 3 |
| Mean time per answer | 10.8 seconds |

Asked what tuition the 1961 plan proposed, the model answered "$1,250 per year
for graduate students" in 3 of 3 runs. The plan proposes no tuition: 1,250 is
an enrolment count from a table, given a dollar sign. The model did decline
questions whose subject is absent altogether (a campus in Singapore,
COVID-19); it failed when the premise was false and the passages held
plausible numbers. An automatic check that every figure in an answer occurs in
a retrieved passage passed, because the number is there. On parking from the
1960s to the 1970s, every run drew its conclusion from a passage on housing,
and the search never returned the relevant 1970s pages. Similarity scores do
not separate answerable from unanswerable questions: "a campus in Singapore"
scores 0.63, the same as "bicycle lanes", which the plans do discuss.

## 4. Discussion, conclusion and limitations

**Measure before training.** The most useful number in the OCR work is not a
model's score but the 0.7 % at which two careful people disagree. Once the
pretrained model was inside that margin, no fine-tuning result could be told
apart from noise, and attention moved to the error the benchmark weighs too
lightly: lines that vanish. Five hours of typing settled the question.

**What the plans show about sustainability.** The archive does not support a
story in which parking gives way to walking. Penn did not replace the car with
the pedestrian; it added walking, then landscape and then sustainability
beside a steady concern with parking. Because shares measure attention rather
than position, whether the plans' stance on parking changed remains a question
for close reading, which the assistant can now direct to the right pages.

**Citations make checking possible; they do not replace it.** The assistant
puts the right page in front of the reader in 37 of 39 runs, but the sentence
written on top of that page is sometimes wrong in a way that reads exactly
like a right one. A number that appears in a source is not a sentence the
source supports. A system like this should be presented as a finding aid whose
answers are provisional, and the project's interface shows the scanned page
beside every answer for that reason.

**Conclusion.** An open, local pipeline can make a seventy-year scanned
archive searchable and analysable on one laptop, with no paid service and no
text leaving the machine: 6.3 CPU hours of OCR, two minutes of embedding and
about 11 seconds per answer. Its weak point is not recognition or retrieval
but the 8B model's answers, which is the part a larger model could improve
without changing the rest.

**Limitations.**

- **Periods are documents.** The late 1970s are mostly one landscape plan, the
  1980s mostly three annual reports and 1948 a single report of 25 passages,
  so a change between periods can be a change between kinds of document.
- **Tables, maps and drawings** are a large part of every plan. The benchmark
  sampled only prose, tables are kept as OCR rows without columns, and maps
  are not searchable.
- **One annotator.** The ground truth, page review, theme check and the
  evaluation's source pages are all the author's, and the theme check is five
  passages per theme.
- **Small tests.** 33 test paragraphs and 18 questions show which kinds of
  error occur, not how often; OCR quality is visibly lower in three documents.
- **One model of each kind.** One embedding model, one k and one 8B language
  model were tested.
