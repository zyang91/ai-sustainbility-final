# Reading seventy years of Penn's campus plans
Zhanchao Yang

Code and data: https://github.com/zyang91/ai-sustainbility-final·

**OCR, semantic analysis and a local, source-citing assistant for a historical planning archive**

## Summary

The University of Pennsylvania's campus plans from 1948 to 2018 record seventy
years of decisions about land, parking, walking, open space and the
neighbourhood around the campus. Most of them survive only as scanned PDFs
that cannot be searched. This project builds one traceable pipeline from the
scanned page to a cited answer, and measures each stage before the next one
depends on it.

Three results:

1. **Open-source OCR is good enough, and fine-tuning does not improve it.**
   On 33 held-out paragraphs typed by hand, pretrained PP-OCRv6 has a
   character error rate of 0.63 %. Two people typing the same paragraph
   disagree at about 0.7 %. A model fine-tuned on 209 hand-typed lines scores
   0.62 %: one character out of 12,203. The pretrained model was used for the
   whole archive. The error that matters is not a misread letter but a line
   the detector misses, which leaves no trace in the text.
2. **The plans' attention shifts by period, and some plans are revisions of
   others.** Embeddings of 1,704 passages show that the 1961, 1963 and 1966
   plans are one text revised twice, and that the 1992 Land Use Plan is the
   nearest earlier plan to Penn Connects (2006). Parking takes 3 to 7 % of
   every period's passages. Pedestrian circulation rises from 4 to 7 % of a
   plan before 1977 to 10 to 17 % in most plans after.
3. **A local assistant finds the facts but cannot be trusted without its
   sources.** On questions about one named plan, an 8-billion-parameter model
   running on a laptop gave the right fact in 34 of 39 runs and had the source
   page in front of it in 37 of 39. It cited the passage that holds the fact
   in only 30 of 39, invented tuition figures in 3 of 3 runs when the question
   assumed something the plan does not contain, and answered a question about
   parking across two decades wrongly in 3 of 3.

Everything runs on one laptop with open-source models, and no text leaves the
machine.

## 1. Why this archive, and what was asked

A campus plan is a statement of what an institution intends to do with its
land. Read in sequence, the plans show when a university stopped planning for
cars and started planning for people on foot, when landscape became a subject
of its own, and when energy and sustainability first appear. Those are
questions that planners and historians of urban sustainability ask, and
answering them today means reading about 1,800 pages by hand, because the
documents before 2006 are images.

The project asks three questions, one per stage:

| | Question | How it is answered |
|---|---|---|
| 1 | Can open-source OCR read the archive reliably, and does fine-tuning on the archive help? | A benchmark against text typed by a person |
| 2 | How did the plans' concerns change from 1948 to 2018? | Transformer embeddings of every passage |
| 3 | Can a local language model answer questions about the plans with page citations, and where does it fail? | A retrieval-augmented assistant, tested on 18 questions |

The project plan is in [VISION.md](../VISION.md). Section 8 compares what was
planned with what was done.

## 2. The archive

| | |
|---|---|
| Source files | 33 PDFs, 1,787 pages |
| Scanned documents (1948 to 1998) | 17 scans, 1,503 pages |
| Born-digital documents (2006 to 2018) | Penn Connects, Penn Connects 2.0 and Penn Connects 3.0 (14 short PDFs, counted as one plan) |
| Plans after removing second scans | 17 |
| Draft or preliminary documents | 6 of the 17 scans |
| Years with no plan | 1949 to 1960 and 1967 to 1976 |

The archive holds two scans each of the 1961, 1963 and 1966 Development Plans.
The second copies (93 to 99 % of their text is in the copy that is kept) are
used for the OCR benchmark but left out of the analysis and the search index,
so those years do not count double. Each document carries its title, year,
draft or published status and source in
[annotation/documents.csv](../annotation/documents.csv).

## 3. Methods

```
scanned PDFs ──► page images ──► PP-OCRv6 (layout, orientation, detection, recognition)
                     │                          │
                     ▼                          ▼
        sampled paragraphs ──► typed by hand ──► OCR benchmark ──► choice of model
                                                                        │
     full archive, 1,787 pages ──► page review by hand ──► prose filter ─┘
                     │
                     ▼
        1,754 passages with plan, year, status and pages
              │                                   │
              ▼                                   ▼
   bge-base embeddings                 ChromaDB index ──► llama3.1:8b ──► answer with [n] citations
   themes, clusters, similarity                                           │
                                                                          ▼
                                                               18 questions × 3 runs
```

### 3.1 Ground truth typed by a person

A small Streamlit application ([app/validator.py](../app/validator.py)) shows
one cropped paragraph and an empty box. No OCR text is shown, so the typist is
not led by the model. The sample was drawn to cover every scanned document:
ten pages per document, body-text blocks of 3 to 12 lines, six blocks per
document spread across three levels of scan quality.

- 94 paragraphs were typed, 92 are usable (about 5 hours of typing).
- 14 were typed a second time, blind. The two typings disagree at about 0.7 %
  of characters. This is the floor below which a difference between two OCR
  models cannot be measured.
- Lines where the typing differed from the second typing or from the OCR were
  then checked against the image. This is the one place where model output was
  shown to the annotator, and it tilts the ground truth slightly towards the
  pretrained model.
- Partitions are assigned by page (39 train, 20 validation, 33 test
  paragraphs). The 1961, 1963 and 1966 editions are split by document, so that
  near-identical text does not sit on both sides.

### 3.2 OCR and the fine-tuning experiment

The engine is PaddleOCR 3.7.0 with `PP-OCRv6_medium` detection and recognition
(Apache-2.0), on CPU. Only the recognition model was fine-tuned: 209 line
images from the training paragraphs, 20 epochs, learning rate 2e-5, on a Colab
T4, with the checkpoint chosen on 101 validation lines.

The first training runs failed. With pretrained weights and no update, the
model scored 24 % character similarity in training mode and over 99 % in
evaluation. The cause was in the PP-OCRv6 backbone, which in training mode
pools its feature map to a fixed 40 columns: enough for a cropped word, too
few to spell a 70-character line. Training with the inference pooling and
frozen BatchNorm statistics restored 100 % before any update
([finetune/train_lines.py](../finetune/train_lines.py)). The settings are in
[ocr_models.md](ocr_models.md).

### 3.3 From pages to a corpus

The selected model read all 1,503 scanned pages (6.3 hours on a laptop CPU,
15 seconds per page). The born-digital plans were read from their text layer.
Three steps turn pages into text that can be analysed:

1. **Page review by hand.** 471 pages where the automatic result was doubtful
   (text filed under a figure, little or no text, low confidence) were looked
   at one by one: 447 removed (maps, covers, handwriting), 11 restored, 13
   left as they were.
2. **A prose filter.** Running sentences are kept. Titles, running headers,
   map labels, page numbers and low-confidence fragments are flagged and not
   analysed.
3. **Passages.** Neighbouring prose blocks are joined to about 1,000
   characters. Each passage keeps its plan, year, draft or published status,
   section heading and page range. Fifty tables were added as passages of
   their own after the first test question (a parking figure) turned out to be
   in a table.

The result is 1,754 passages: 1,704 of prose, used for the semantic analysis,
and 50 tables, used only for search.

### 3.4 Semantic analysis

Every prose passage is embedded with `BAAI/bge-base-en-v1.5` (768 dimensions).
Four analyses were run so that each could check the others:

- **Themes.** Each passage is scored against a short description of 12
  planning themes and assigned to the best one above a floor of 0.60.
- **Clusters.** k-means with k = 12, with no theme list, each cluster named
  from its most distinctive words and central passages.
- **Plan similarity.** Cosine between the mean vectors of two plans, after
  subtracting the corpus mean.
- **Carried-over text.** For each passage, the most similar passage in any
  earlier plan: 0.95 or more is a repeat, below 0.80 has no close precedent.

The themes were then checked by reading five random passages per theme. Eight
themes had four or five right and are interpreted. Four had three or fewer
right, including the largest ("campus design and character", 1 of 5), and are
shown but not interpreted. Overall 46 of 60 were right (77 %). A finding is
stated only when a reliable theme and the clusters agree.

### 3.5 The assistant

The passages are indexed in ChromaDB with the same embeddings, with filters
for year and for draft or published status. A question is answered by
`llama3.1:8b` running in Ollama. The model sees only numbered passages, must
cite them as `[n]`, and is told to say so when the passages do not answer the
question. In agent mode it chooses its own searches and year range. A separate
search takes the two best passages from every plan, so that a question about
change over time is not answered from the two longest reports. The Streamlit
application ([app/chatbot.py](../app/chatbot.py)) lists cited and uncited
sources and can open the scanned page beside the answer.

Six failures seen in testing were fixed in code rather than in the prompt
alone, for example: the model can narrow the year range but not widen it, the
period named in a question is read by code, and a name in the question that
occurs in no retrieved passage is reported to the model as a fact
([rag_report.md](rag_report.md), section 2.5).

### 3.6 Evaluating the assistant

Eighteen questions were written: 12 facts from one named plan, 1 figure from a
table, 2 about change across decades, and 3 the archive cannot answer. For
each answerable question the page that holds the evidence was found by keyword
search, not with the retriever under test. Every question was asked three
times (54 runs). Whether the source page was retrieved, whether the answer
contains the expected fact, and whether it cites the right passage are checked
by code. The comparison answers and the refusals were read by the author.

## 4. Results

### 4.1 OCR

Full pipeline (detection and recognition), scored against the typed text:

| Partition | Paragraphs | Characters | Pretrained CER / WER | Fine-tuned CER / WER | Character errors |
|---|---|---|---|---|---|
| Test (held out) | 33 | 12,203 | 0.63 % / 1.21 % | 0.62 % / 1.11 % | 77 vs 76 |
| Validation | 20 | 5,711 | 1.24 % / 2.14 % | 1.21 % / 1.81 % | 71 vs 69 |
| Train | 39 | 11,587 | 0.24 % / 0.91 % | 0.16 % / 0.59 % | 28 vs 18 |

On held-out text the two models are tied. One character in 12,203 is far below
the 0.7 % disagreement between two human typings. The gain on the training
partition is the model fitting lines it has seen. Fine-tuning also costs a GPU
run and a checkpoint that must be archived with the corpus, so the pretrained
model was kept.

**Dates, numbers and names.** Of 173 dates, numbers, institutional names and
place names in the 92 paragraphs, the pretrained model read 168 exactly
(97.1 %). All 43 numbers were exact. No date or number was read as a different
valid date or number. The five misses are "3lst" for "31st" (three times), a
date with wrong case and spacing, and "Law Sohcol".

**Errors that change the meaning.** All 31 word-level differences were read.
Twenty-nine leave the sense intact (misread letters, spacing, punctuation).
Two are text silently lost because the detector found no line: a clause in the
1966 plan ("be carried out at a lower density") and a sentence in the 1977
Landscape Development Plan. Lost lines account for about 62 of the 77 test
errors, and nothing in the transcription shows that they are missing.

### 4.2 What the plans say, 1948 to 2018

**The plans form lineages.**

![Plan similarity](semantic/plan_similarity.png)

- The 1961, 1963 and 1966 Development Plans are one plan revised twice. Their
  mean vectors are 0.88 to 0.93 alike, far above any other pair. 18 % of the
  1963 passages are near repeats of 1961, and 27 % of 1966 repeats an earlier
  edition.
- After 1966 no plan repeats more than 2 % of its passages. Later plans
  paraphrase: 53 to 71 % of the passages in five later plans have a close
  precedent.
- The 1992 Master Land Use Plan is the earlier plan closest to Penn Connects
  (2006). Penn Connects 2.0 and 3.0 are close to each other (0.80).
- The 1977 Landscape Development Plan and the 1983-84 Reports stand apart:
  92 % and 87 % of their passages have no close precedent. Both are
  specialised studies.

**The subject matter shifts by period.**

![Themes by era](semantic/theme_share_by_era.png)

| Period | What dominates |
|---|---|
| 1948 | Committees, agencies and where to site buildings |
| 1960s | Statements of the plan and its institutional actors; parking and commuting at their highest (14 % of passages in the cluster) |
| Late 1970s | Trees, planting and landscape (22 %), almost all from the 1977 Landscape Development Plan |
| 1980s | Studies of one system at a time: building edges and paths, classroom and laboratory space, athletics, parking |
| 1990s | The character of the campus and land-use principles (30 %) |
| 2006 to 2018 | The land east of campus along the Schuylkill (36 %) and building projects (33 %); sustainability appears for the first time (2 %) |

Read as a sequence, the archive moves from plans as statements of
institutional intent, through studies of single systems, to plans about the
campus as a place, and then to a plan for new territory.

**Parking and walking.** Parking and traffic take between 3 and 7 % of every
period's passages. It was a standing concern, not the subject of one era.
Pedestrian circulation takes 4 to 7 % of a plan in 1948 and the 1960s, and 10
to 17 % in most plans from 1977 on. The 1960s plans already propose closing
Locust Street to cars, so the idea is older than its prominence: what changes
is how much of each plan is given to it.

**OCR errors do not change these results.** For the 92 benchmark paragraphs,
the embedding of the OCR text and of the typed text have a mean cosine of
0.996 (two different paragraphs: 0.543). The OCR version's nearest typed
paragraph is its own in 92 of 92 cases, and 90 of 92 get the same theme. One
of the two that change is the 1977 paragraph that lost a sentence.

### 4.3 The assistant

Thirteen questions about one named plan, 39 runs:

| Measure | Result |
|---|---|
| Source page in the top six, retrieval alone | 10 of 13 questions |
| Source page among the passages the model was given (agent, with its own year filter) | 37 of 39 runs |
| Answer contains the right fact | 34 of 39 runs (87 %) |
| Answer cites the passage that holds the fact | 30 of 39 runs (77 %) |

Three questions the archive cannot answer, 9 runs: 6 declined correctly, 3
invented an answer. Two questions about change across decades, 6 runs, read by
hand: 0 of 3 acceptable for parking, 3 of 3 partly supported for pedestrian
circulation. The mean time per answer was 10.8 seconds.

**The failure worth remembering.** Asked what tuition the 1961 plan proposed,
the model answered "$1,250 per year for graduate students" on all three runs.
The plan proposes no tuition. The numbers are enrolment counts from a table on
page 25, given a dollar sign. The model did decline the two questions whose
subject is absent altogether (a campus in Singapore, COVID-19). It failed when
the premise was false and the passages held plausible numbers. The automatic
check that every figure in an answer occurs in a retrieved passage passed,
because 1,250 does occur. A number that appears in a source is not a sentence
that the source supports.

**Other failures.** On parking from the 1960s to the 1970s, every run drew a
conclusion about parking from a passage on housing for undergraduate men, and
the search did not return the three 1970s pages identified as evidence.
Correct answers were sometimes attributed to the wrong passage or the wrong
document. Similarity scores do not separate answerable from unanswerable
questions: "a campus in Singapore" scores 0.63, the same as "bicycle lanes",
which the plans do discuss.

The evaluation also found a defect in the project's own code (a rewrite
instruction that the model treated as a search request), which was fixed
before the results above were recorded.

## 5. Discussion

**For a small archive, measure before training.** The most useful number in
the OCR work is not a model's score but the 0.7 % at which two careful people
disagree. Once the pretrained model was inside that margin, no fine-tuning
result could be distinguished from noise, and the work moved to the errors
that the benchmark does not weigh properly: missed lines. A hand-typed sample
of 92 paragraphs cost about five hours and settled the question.

**What the plans show about sustainability.** The archive does not support a
story in which parking gives way to walking. Parking keeps a steady share of
every plan for seventy years, while walking, landscape and finally
sustainability are added beside it. The pedestrian campus is proposed in 1961
and becomes prominent after 1977. Sustainability as a named subject appears
only in Penn Connects, at 2 % of passages. The shares measure how much a plan
discusses a subject, not what it proposes, so whether the plans' position on
parking changed remains a question for close reading.

**Citations make checking possible; they do not replace it.** The assistant
is useful in the way a good index is useful: it puts the right page in front
of the reader in 37 of 39 runs. The answer written on top of that page is
right most of the time, and wrong in ways that read exactly like the right
ones. A source-grounded system built on a small local model should therefore
be designed and presented as a finding aid whose answers are provisional, and
the project's interface and its recorded demo (which keeps one wrong answer on
purpose) are built that way.

**Local and open has a cost and a benefit.** Nothing in this pipeline needs a
paid service or sends archival text elsewhere: OCR took 6.3 CPU hours, the
embeddings two minutes, and an answer about 11 seconds. The cost is answer
quality from an 8B model. The retrieval side would not change with a larger
one.

## 6. Limitations

- **Periods are documents.** The late 1970s are mostly one landscape plan, the
  1980s mostly three annual reports, and 1948 is one report of 25 passages. A
  change between periods can be a change between kinds of document. There are
  no plans for 1949 to 1960 or 1967 to 1976.
- **The benchmark samples prose.** Tables, where most of the plans' figures
  are, were not sampled, and a table in the corpus is OCR rows without column
  structure. Maps and drawings, a large part of every plan, are not
  searchable.
- **One annotator and one reader.** The ground truth, the page review, the
  theme check and the evaluation's source pages are the author's. The theme
  check is five passages per theme. Four themes failed it.
- **OCR quality varies by document.** The 0.63 % comes from 33 paragraphs.
  Three documents have clearly lower recognition confidence (the 1998 draft,
  the 1978 Framework, the 1992 Land Use Plan). The corpus is kept as the OCR
  read it, including about 80 cases such as "196l" and "Pennsy1vania" that an
  exact search will miss.
- **Eighteen questions** show which kinds of question fail. They do not
  estimate a failure rate with any precision.
- **One embedding model, one k, one language model.** None of the semantic
  results was repeated with a second sentence model, and the assistant was
  tested with one 8B model.

