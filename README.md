# BriefRank

![Engine](https://img.shields.io/badge/JavaScript-Browser-126459) · [Run from a terminal](#run-from-a-terminal) · [Animated walkthrough](#local-walkthrough)

Build a short extractive summary and see how sentence importance competes with repeated information.

![BriefRank retaining sentences 1, 4 and 6 from an eight-sentence campus notice, with 38.7% of the text kept and ranked score bars.](./preview.png)

**[Download app ZIP](https://github.com/bini804/BriefRank/archive/refs/heads/main.zip)** · [Full-size preview](./preview.png) · [Tests](./test.cjs)

Extract the ZIP and open `index.html` in a modern browser. The example runs offline. Choose **Export JSON** to save results and **Load example** to reset.

## Try it

1. The sample keeps three sentences about library hours, group study and the late bus. Select sentence 1 to inspect its closest match.
2. Lower **Overlap penalty** from 85% to 0%. Sentence 2 now replaces sentence 4, repeating the change in opening hours.
3. Paste your own paragraph, choose the number of sentences to keep and select **Generate summary**. The filled numbers show which sentences made the cut.

## Method

The tokenizer extracts Unicode letters, marks and numbers and drops a short list of common English words. Each sentence gets a normalized TF-IDF vector. Pairwise cosine similarities define the edges of an undirected graph. A PageRank iteration with 0.85 damping estimates sentence importance. Isolated sentences distribute their weight uniformly.

The selector divides each score by the highest score and subtracts the penalty times the greatest cosine similarity to any previous choice. It takes the highest remaining result, breaking ties by input order. Output follows source order. Text kept compares lengths after joining sentences with single spaces. JSON includes scores, similarities and zero-based selection indices.

The tool supports up to 100 sentences and 15,000 UTF-16 code units. It splits at line breaks or whitespace following a period, exclamation mark or question mark. Abbreviations can cause extra splits. Shared words do not guarantee shared meaning, and synonyms may go undetected. The summary uses only the original sentences.

## Test and extend

Run `node --test test.cjs` in this folder with Node.js 20 or newer. No packages are required. The eight tests exercise [engine.js](./engine.js) independently of the interface. See [app.js](./app.js) for rendering and interaction and [style.css](./style.css) for layout.

## Local walkthrough

![Animated walkthrough of BriefRank showing extracted summary with synthetic data](./tour.gif)

[Open the second screenshot](./example.png)

### Run from a terminal

Use Git and Python 3.10 or newer. Python serves the static files on your computer. The calculations run in your browser. On Windows you can replace `python` with `py`.

```sh
git clone https://github.com/bini804/BriefRank.git
cd BriefRank
python -m http.server 8180 --bind 127.0.0.1
```

Visit [localhost on port 8180](http://127.0.0.1:8180/). Stop the server with Ctrl+C. With Node.js 20 or newer, run the tests from the same folder.

```sh
node --test test.cjs
```

### Architecture

```mermaid
flowchart LR
    A["Sentences"] --> B["Relevance and redundancy"]
    B --> C["Extracted summary"]
```

