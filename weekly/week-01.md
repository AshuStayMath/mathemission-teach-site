---
type: "weekly-note"
series: "Note of the Week"
week: 1
published: 2026-11-09
from: "The Mathematical Lab · Part 1 · Sets, Relations & Functions"
chapter:
  - "[[1201B-Types of Functions]]"
tags:
  - "ch/functions"
  - "jee/advanced"
  - "idea/floor-function"
---

# Hermite's Identity

**The identity.** For every real $x$ and every positive integer $n$,

$$\sum_{k=0}^{n-1} \left\lfloor x + \frac{k}{n} \right\rfloor = \lfloor nx \rfloor$$

**Key idea:** split $x$ into its integer part and its [[Fractional Part]]. The integer part passes straight through the [[Floor Function]], so only the fractional part needs thought.

## Proof in three steps

**1. Remove the integer part.** Write $x = \lfloor x \rfloor + f$, where $0 \le f < 1$. An integer comes out of a floor unchanged, so both sides gain the same $n\lfloor x \rfloor$. It is enough to prove
$$\sum_{k=0}^{n-1} \left\lfloor f + \frac{k}{n} \right\rfloor = \lfloor nf \rfloor.$$

**2. Locate $f$.** Choose the integer $j$ with $\dfrac{j}{n} \le f < \dfrac{j+1}{n}$. Then $\lfloor nf \rfloor = j$.

**3. Count the 1s.** Each term $\left\lfloor f + \frac{k}{n} \right\rfloor$ is $0$ or $1$, because $f + \frac{k}{n} < 2$.
- For $k \le n-j-1$: $f + \frac{k}{n} < \frac{j+1}{n} + \frac{n-j-1}{n} = 1$, so the term is $0$.
- For $k \ge n-j$: $f + \frac{k}{n} \ge \frac{j}{n} + \frac{n-j}{n} = 1$, so the term is $1$.

That leaves exactly $j$ terms equal to $1$, so the sum is $j = \lfloor nf \rfloor$. $\blacksquare$

```fig
view -0.12 2.05 -1 1.2
height 0.42
slider f 0 0.99 0.01 = 0.5 : Slide $f$
seg muted 0 0 2 0
seg muted 0 -0.12 0 0.12
seg gold 1 -0.45 1 0.45
seg muted 2 -0.12 2 0.12
text muted 0 -0.1 below : $0$
text gold 1 -0.4 below : $1$
text muted 2 -0.1 below : $2$
if 5f+0 < 5 : dots cyan f+0/5 0
if 5f+0 >= 5 : dots green f+0/5 0
if 5f+1 < 5 : dots cyan f+1/5 0
if 5f+1 >= 5 : dots green f+1/5 0
if 5f+2 < 5 : dots cyan f+2/5 0
if 5f+2 >= 5 : dots green f+2/5 0
if 5f+3 < 5 : dots cyan f+3/5 0
if 5f+3 >= 5 : dots green f+3/5 0
if 5f+4 < 5 : dots cyan f+4/5 0
if 5f+4 >= 5 : dots green f+4/5 0
text cyan 0.5 0.8 centre : floor 0: {{5-floor(5f)}} points
text green 1.5 0.8 centre : floor 1: {{floor(5f)}} points
printed The five points $f, f+\frac15, \dots, f+\frac45$ for $f=0.5$. Two of them have reached $1$, and $\lfloor 5f \rfloor = 2$.
caption The five points $f, f+\frac15, \dots, f+\frac45$ (so $n=5$). Each one that reaches $1$ adds $1$ to the sum, and the number that do is always $\lfloor 5f \rfloor$.
```

## Check it with numbers
- $x = 1.7,\ n = 3$: $\lfloor 1.7 \rfloor + \lfloor 2.03 \rfloor + \lfloor 2.37 \rfloor = 1 + 2 + 2 = 5 = \lfloor 5.1 \rfloor$.
- $n = 2$ gives a favourite: $\lfloor x \rfloor + \left\lfloor x + \tfrac12 \right\rfloor = \lfloor 2x \rfloor$.

```fig
view -0.25 2.35 -0.75 3.5
height 0.8
axes
text muted 0.5 -0.1 below : $\frac12$
text muted 1 -0.1 below : $1$
text muted 1.5 -0.1 below : $\frac32$
text muted 2 -0.1 below : $2$

stage $\lfloor x \rfloor$ jumps at the whole numbers.
seg blue 0 0 1 0
seg blue 1 1 2 1
dots blue 0 0
open blue 1 0
dots blue 1 1
open blue 2 1

stage $\lfloor x+\frac12 \rfloor$ jumps halfway between them.
seg gold 0 0 0.5 0
seg gold 0.5 1 1.5 1
seg gold 1.5 2 2 2
dots gold 0 0
open gold 0.5 0
dots gold 0.5 1
open gold 1.5 1
dots gold 1.5 2
open gold 2 2

stage Add them: a jump at every half. That is $\lfloor 2x \rfloor$.
seg green 0 0 0.5 0
seg green 0.5 1 1 1
seg green 1 2 1.5 2
seg green 1.5 3 2 3
dots green 0 0
open green 0.5 0
dots green 0.5 1
open green 1 1
dots green 1 2
open green 1.5 2
dots green 1.5 3
open green 2 3

caption The case $n=2$ on $[0,2)$. A filled dot is included, a hollow one is not.
```
- $\displaystyle\sum_{k=0}^{9} \left\lfloor \pi + \frac{k}{10} \right\rfloor = \lfloor 10\pi \rfloor = 31$. Nine terms are $3$ and one is $4$.

<!-- teach -->
## In class
- **Where it appears:** sums of floors with equally spaced shifts, often disguised as $\displaystyle\sum_{k=0}^{n-1}\left\lfloor \frac{m+k}{n}\right\rfloor$ with $x = \frac{m}{n}$.
- **The trap:** students try to evaluate each floor separately. Show them the "split off the fractional part" move first. It is the whole proof.
- **Try:** $\displaystyle\sum_{k=0}^{99} \left\lfloor \frac13 + \frac{k}{100} \right\rfloor$. *(Answer: $\lfloor 100/3 \rfloor = 33$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Fractional Part]] and [[Floor Function]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where floors appear (a question, a lecture, a trick).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** sums of floors with equally spaced shifts, such as $\lfloor x \rfloor + \left\lfloor x + \tfrac13 \right\rfloor + \left\lfloor x + \tfrac23 \right\rfloor$, inside an equation to solve or a sum to evaluate. Spot the shifts $0, \tfrac1n, \dots, \tfrac{n-1}{n}$ and the whole sum becomes one floor, $\lfloor nx \rfloor$.
- **The usual slip:** working out each floor on its own and miscounting the terms that jump to the next integer. Split off the fractional part first; then you only count.
- **Try:** find all real $x$ with $\lfloor x \rfloor + \left\lfloor x + \tfrac12 \right\rfloor = 7$. *(Answer: by the $n = 2$ case this is $\lfloor 2x \rfloor = 7$, so $7 \le 2x < 8$, that is $3.5 \le x < 4$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Fractional Part]] and [[Floor Function]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where floors appear (a PYQ you solved, a chapter note, a question from your Mistake Book).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
