---
type: "weekly-note"
series: "Note of the Week"
week: 2
published: 2026-11-16
from: "The Mathematical Lab · Part 1 · Sets, Relations & Functions"
chapter:
  - "[[1201B-Types of Functions]]"
tags:
  - "ch/functions"
  - "jee/main"
  - "idea/absolute-value"
---

# The Maximum of Two Functions

**The formula.** For any two real numbers (or functions) $f$ and $g$,

$$\max(f, g) = \frac{f + g + |f - g|}{2}, \qquad \min(f, g) = \frac{f + g - |f - g|}{2}$$

**Key idea:** every pair of numbers is "the midpoint, plus or minus half the gap". The gap is $|f - g|$, the [[Absolute Value]] of the difference. So the larger one is the midpoint plus half the gap, and the smaller one is the midpoint minus half the gap.

## Why it works, in three steps

**1. Start at the middle.** On a number line, the midpoint of $f$ and $g$ is $\dfrac{f+g}{2}$.

**2. Measure the gap.** The distance between them is $|f - g|$, so each one sits $\dfrac{|f-g|}{2}$ away from the midpoint.

**3. Step right for the max.** Adding half the gap lands on the larger number. Check both cases:
- If $f \ge g$: $|f-g| = f-g$, so $\dfrac{f+g}{2} + \dfrac{f-g}{2} = f$.
- If $g > f$: $|f-g| = g-f$, so $\dfrac{f+g}{2} + \dfrac{g-f}{2} = g$.

Either way we get the larger number. Stepping left instead gives the min. $\blacksquare$

```fig
view -0.7 10.7 -1.6 1.9
height 0.42
slider f 0 10 1 = 3 : Move $f$
slider g 0 10 1 = 7 : Move $g$
seg muted 0 0 10 0
text muted 0 -0.1 below : $0$
text muted 10 -0.1 below : $10$
if f != g : arrow green (f+g)/2 0.55 max(f,g) 0.55
if f != g : arrow blue (f+g)/2 0.55 min(f,g) 0.55
dots blue min(f,g) 0
dots green max(f,g) 0
dots gold (f+g)/2 0
text gold (f+g)/2 -1.2 centre : midpoint {{(f+g)/2}}
text blue 1.6 1.4 centre : min = {{(f+g)/2}} − {{abs(f-g)/2}} = {{min(f,g)}}
text green 8.4 1.4 centre : max = {{(f+g)/2}} + {{abs(f-g)/2}} = {{max(f,g)}}
printed For $f=3$ and $g=7$: start at the midpoint $5$ and step half the gap, $2$, to each side.
caption Start at the midpoint and step half the gap to each side. Cross $f$ over $g$: the formula still picks the larger one.
```

## Check it with numbers
- $\max(3, 7) = \dfrac{10 + 4}{2} = 7$ and $\min(3, 7) = \dfrac{10 - 4}{2} = 3$.
- $\max(-2, -5) = \dfrac{-7 + 3}{2} = -2$. Works for negatives too.
- $\max(x, -x) = \dfrac{0 + |2x|}{2} = |x|$. So the modulus function is itself a maximum.
- Adding the two formulas: $\max(f,g) + \min(f,g) = f + g$.

```fig
view -1.6 2.1 -1.7 4.1
height 0.9
axes
stage Two curves, $f=x$ and $g=x^2$. They meet where $f=g$: at $0$ and $1$.
plot blue from -1.6 to 2.1 : x
plot gold from -1.6 to 2.02 : x^2
ring muted 0 0 1 1
text blue 2 1.55 left : $x$
text gold 1.75 3.3 left : $x^2$
stage The max takes the upper curve on each piece.
plot blue dash from -1.6 to 2.1 : x
plot gold dash from -1.6 to 2.02 : x^2
plot green from -1.6 to 2.02 : max(x, x^2)
ring muted 0 0 1 1
text green 1.6 3.3 left : max
stage The min takes the lower curve on each piece.
plot blue dash from -1.6 to 2.1 : x
plot gold dash from -1.6 to 2.02 : x^2
plot red from -1.6 to 2.1 : min(x, x^2)
ring muted 0 0 1 1
text red 2 1.4 left : min
caption The corners sit exactly where the two curves meet, so that is where you split an integral.
```

<!-- teach -->
## In class
- **Where it appears:** graphs and integrals of $\max\{f(x), g(x)\}$ or $\min\{f(x), g(x)\}$. The formula turns a "piecewise" function into one expression, and it shows exactly where the corner is: where $f = g$, because that is where $|f-g|$ has its kink.
- **The trap:** students try to integrate $\max\{f, g\}$ as one curve. First find where $f = g$, then split the interval and take the upper curve on each piece.
- **Try:** $\displaystyle\int_0^2 \max\{x, x^2\}\,dx$. *(Answer: on $[0,1]$, $x \ge x^2$; on $[1,2]$, $x^2 \ge x$. So $\frac12 + \frac73 = \frac{17}{6}$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Absolute Value]] and [[Graph Transformations]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where max or min of two functions appears (a graph, an integral, a question).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** the area or integral of $\max\{f(x), g(x)\}$ or $\min\{f(x), g(x)\}$, and questions on where such a function is not differentiable. The corners sit where $f = g$, because that is where $|f-g|$ has its kink.
- **The usual slip:** integrating $\max\{f, g\}$ as one curve. First find where $f = g$, then split the interval and take the right curve on each piece.
- **Try:** $\displaystyle\int_{-1}^{1} \min\{x, x^2\}\,dx$. *(Answer: on $[-1, 0]$, $x \le x^2$; on $[0, 1]$, $x^2 \le x$. So $-\frac12 + \frac13 = -\frac16$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Absolute Value]] and [[Graph Transformations]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where max or min of two functions appears (a graph, an integral, a PYQ you solved).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
