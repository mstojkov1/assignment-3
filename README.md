# Title: Real-world implications of different selection systems in voting

An interactive explainer built from 189,114 real ranked-choice ballot in Alaska's 2022 special election for the U.S. House. The same ballots are counted in 5 different ways: plurality, top-two runoff, instant runoff, Borda count, and head-to-head Condorcet. The winner changes depending on which rule is used. 

The point was to show what ranked-choice voting does and does not change.

**Live demo:** https://mstojkov1.github.io/assignment-3/

**Team (Canvas Group 19):** Milenko Stojkovic, Boubacar Dime

# What you can do on the page

    - See first-choice results and why no candidate reaches a majority
    - Step through the instant-runoff rounds and see where each eliminated candidates
      ballots go
    - Explore every head-to-head matchup in a matrix
    - Compare the winner under the five voting rules.
    - select "Remove a candidate" to recount all the charts as if they did not run.

# Further Code Documentation (comments are in most files)

##  How to run locally

in a bash terminal:

    py -m http.server 8000 (then open http://localhost:8000)

    No install is needed since D3 is loaded from a cdn.

## Rebuild the data (not needed)

"data/processed/ballots.json" is committed, so you only need this to recreate it.
the raw export was over githubs max filesize limit so it is not included in the repo.

    1. Download the 2022 Special Election vote record from the https://www.elections.alaska.gov/election-results/e/?id=22sspg.

    2. Put "CvrExport.json" and "CandidateManifest.json" in "data/raw".

    3. run in bash "py scripts/prepare_data.py" from repo root

## Testing the voting rules

    - in bash run: "node test/voting.test.mjs" from repo root


# Acknowledgements

    - Data: Alaska Division of ELections, 2022 Special General Election (https://www.elections.alaska.gov/election-results/e/?id=22sspg.)

    - Topic Inspiration: I followed the local midterm election closely especially the election within alaska due to the strange rules about ranked choice ballots. With this I decided to take a more in-depth glance at how the process works. 

    - Visual Inspiration: No specific visualization really led to this. The layout mainly followed standard chart types from the D3 gallery such as the heat-map matrix and also course lecture examples. 


    - Libraries: [D3.js](https://d3js.org/) (ISC license).
