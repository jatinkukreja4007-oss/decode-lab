# Explaining Decode Lab in an internship interview

## A short introduction

“I wanted beginners to see what happens between two lines of Java. Decode Lab separates the algorithm from the animation. A bounded input becomes a sequence of snapshots. The homepage and the full studio both play those snapshots. A learner can stop, step backward, answer a question and return to the topic later.”

Explain your own role honestly. The creator supplied the learning goal, references and product requirements. The implementation was AI-assisted. Describe the parts you reviewed, ran or changed yourself. Demonstrate those changes instead of claiming work or public impact you cannot substantiate.

## Two-minute demo

1. Search for binary search. Show the inclusive window and explain why a miss must move past mid.
2. Apply `1,2,3,7,10;7`. Probe index 2, discard through it, then find 7 at index 3. Step back and show how the earlier bounds reappear.
3. Try unsorted input. Explain that validation is linear even though the search itself takes logarithmic time.
4. Submit a question, retry, then reload My Progress. Explain why accuracy counts attempts while mastery counts unique questions solved.

## Engineering discussion

- **Why snapshots?** They make seeking and replay deterministic. They also cost memory, so small teaching inputs are enforced. For large graphs, investigate checkpoints or event logs.
- **Why a static site?** No user identity is needed to trace code. Local storage makes the site portable but can be cleared and has no cross-device sync. JSON backups support manual transfer.
- **How is it checked?** Unit tests compare expected results, inspect invariants, enumerate small arrays and recalculate predictions. A Java harness builds class wrappers and compares representative outputs. Browser tests exercise routes and state. Be precise about pending CI checks.
- **How would you extend it?** Write a maximum-scan trace as in ENGINE.md, test all-negative and one-item cases, add a JSON lesson using the generator, then verify its Java code, line mapping, notes, mobile layout and practice links.
- **Why no unrestricted judge?** Running arbitrary learner code requires a different isolation and resource model. The browser plays reviewed algorithms and grades selected answers locally.
