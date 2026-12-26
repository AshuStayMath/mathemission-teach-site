---
type: "weekly-note"
series: "Note of the Week"
week: 7
published: 2026-12-21
from: "The Mathematical Lab · Part 5 · Coordinate Geometry"
---

# Integer Points and Integer Areas

**The formula.** If a triangle has two vertices $(a, y_1)$, $(a, y_2)$ on the line $x = a$ and the third vertex anywhere on the line $x = b$, then

$$\text{Area} = \tfrac12\,|y_1 - y_2|\,|b - a|$$

It is just half of base times height: the base lies on one vertical line, and the height is the gap between the two lines. The third point's $y$ does not matter at all.

```fig
view -0.6 3.2 -4.7 3.6
height 0.85
slider t -3 3 1 = 2 : Move the third corner
vline muted dash 0
vline muted dash 2
poly cyan 0 -1 0 2 2 t
seg gold 0 -1 0 2
dots cyan 0 -1 0 2 2 t
text gold 0 0.5 left : $3$
text muted 0 -4.35 left : $x=a$
text muted 2 -4.35 right : $x=b$
seg muted 0 -3.6 2 -3.6
text muted 1 -3.6 below : $|b-a|=2$
text cyan 2 3.3 right : $\text{Area}=3$
printed The third corner may sit anywhere on its line. The base ($3$) and the width ($2$) stay the same, so the area stays $\frac12\cdot3\cdot2=3$.
caption Slide the third corner up and down its line. The base ($3$) and the width ($2$) stay the same, so the area stays $\frac12\cdot3\cdot2=3$.
```

**Key idea:** every triangle with integer vertices has area $\frac{k}{2}$ for a whole number $k$, from the [[Shoelace Formula]] (and also from [[Pick's Theorem]], $A = I + \frac{B}{2} - 1$). So "is the area an integer?" becomes "is $k$ even?", and the formula above lets you see the answer at a glance.

## The archetype in three steps
(From a JEE Advanced question.) $X$ is the set of integer points $(x, y)$ with $\frac{x^2}{8} + \frac{y^2}{20} < 1$ and $y^2 < 5x$. Three distinct points of $X$ are chosen at random. Find the probability that they form a triangle whose area is a positive integer.

**1. List the points.** $y^2 < 5x$ forces $x > 0$, and $x = 3$ already breaks the ellipse ($\frac98 > 1$). For $x = 1$: $y^2 < 5$, so $y = 0, \pm1, \pm2$ (5 points). For $x = 2$: $y^2 < 10$, so $y = 0, \pm1, \pm2, \pm3$ (7 points). That is 12 points and $\binom{12}{3} = 220$ choices.

```fig
view -1 4 -5.4 5.4
height 1.1
axes
fill cyan from 0 to 2.8284 : min(sqrt(5x), sqrt(max(0, 20(1-x^2/8)))) ; -min(sqrt(5x), sqrt(max(0, 20(1-x^2/8))))
plot blue from 0 to 2.8284 : sqrt(max(0, 20(1-x^2/8)))
plot blue from 0 to 2.8284 : -sqrt(max(0, 20(1-x^2/8)))
plot gold from 0 to 4 : sqrt(5x)
plot gold from 0 to 4 : -sqrt(5x)
vline muted dash 3
dots cyan 1 -2 1 -1 1 0 1 1 1 2
dots green 2 -3 2 -2 2 -1 2 0 2 1 2 2 2 3
text gold 3.55 3.1 centre : $y^2=5x$
text blue 0.75 4.95 centre : ellipse
text cyan 0.9 -5 centre : 5 points
text green 2.1 -5 centre : 7 points
text muted 3 -0.6 right : $x=3$
caption The shaded region is inside both curves. Only the lines $x=1$ and $x=2$ carry integer points; $x=3$ is already outside the ellipse.
```

**2. Remove the bad choices.** Three points on one line are collinear: $\binom53 + \binom73 = 45$. Otherwise two points share a line, and since $|b - a| = 1$ the area is $\frac12|y_1 - y_2|$, which is not an integer when $y_1 - y_2$ is odd. On $x = 1$ there are 6 odd pairs, each with 7 partners: $42$. On $x = 2$ there are 12 odd pairs, each with 5 partners: $60$.

**3. Count.** $220 - 45 - 42 - 60 = 73$, so the probability is $\dfrac{73}{220}$. $\blacksquare$

```fig
view 0 3 -4.3 3.6
height 0.85
text muted 1 -4 left : $x=1$
text muted 2 -4 right : $x=2$
vline muted dash 1
vline muted dash 2
dots muted 1 -2 1 -1 1 0 1 1 1 2 2 -3 2 -2 2 -1 2 0 2 1 2 2 2 3
stage Choose any three of the 12 points: $220$ ways.
dots cyan 1 -2 1 -1 1 0 1 1 1 2 2 -3 2 -2 2 -1 2 0 2 1 2 2 2 3
stage Three on one line: no triangle. Remove $45$, leaving $175$.
seg red 2 -2 2 3
dots red 2 -2 2 1 2 3
stage Odd gap on $x=1$: the area is not whole. Remove $6\times7=42$, leaving $133$.
poly red 1 0 1 1 2 -2
dots red 1 0 1 1 2 -2
text red 1 0.5 left : gap 1
text red 2 -2 right : area $\frac12$
stage Odd gap on $x=2$: the same problem. Remove $12\times5=60$, leaving $73$.
poly red 2 0 2 3 1 -1
dots red 2 0 2 3 1 -1
text red 2 1.5 right : gap 3
text red 1 -1 left : area $\frac32$
stage Even gap: the area is a whole number. These are the $73$ we want.
poly green 1 -1 1 1 2 2
dots green 1 -1 1 1 2 2
text green 1 0 left : gap 2
text green 2 2 right : area $1$
printed One example of each kind, removing the bad choices one by one.
caption One example of each kind. Tap Next to remove the bad choices one by one.
```

## Check it with numbers
- $(1, 0), (1, 2), (2, 3)$: the formula gives $\frac12 \cdot 2 \cdot 1 = 1$. The Shoelace Formula gives $\frac12\,|1(2-3) + 1(3-0) + 2(0-2)| = \frac12 \cdot 2 = 1$.
- $(1, 0), (1, 1), (2, -3)$: the formula gives $\frac12$. The Shoelace Formula gives $\frac12\,|1(1+3) + 1(-3-0) + 2(0-1)| = \frac12$. The third point really does not matter.
- A computer check of all 220 triples of $X$ finds exactly 73 with positive integer area.

```fig
view -1.2 4.6 -0.6 4.5
grid
slider g 1 4 1 = 1 : Gap
slider w 1 3 1 = 1 : Width
if mod(g*w, 2) == 0 : poly green 0 0 0 g w 3
if mod(g*w, 2) != 0 : poly red 0 0 0 g w 3
seg gold 0 0 0 g
dots cyan 0 0 0 g w 3
text gold 0 g/2 left : gap {{g}}
if mod(g*w, 2) == 0 : text green 3.6 0.5 centre : area {{g*w/2}}
if mod(g*w, 2) != 0 : text red 3.6 0.5 centre : area {{g*w/2}}
printed Gap $1$ and width $1$ give area $\frac12$. With width $2$ every gap gives a whole number; with an odd width, only an even gap does.
caption Green means a whole-number area. Try width $2$: every gap works. With an odd width (1 or 3), only an even gap works.
```

<!-- teach -->
## In class
- **Where it appears:** probability and counting questions about triangles made from the integer points of a region, especially when the points sit on just two or three vertical (or horizontal) lines.
- **The trap:** forgetting the width $|b - a|$. When the lines are an **even** distance apart, $\frac12|y_1 - y_2|\,|b - a|$ is always an integer, so every non-collinear triangle wins. Parity of the base only matters when the width is odd.
- **Try:** $X$ is the 6 points $(x, y)$ with $x \in \{1, 2\}$ and $y \in \{-1, 0, 1\}$. Find the probability that three random points of $X$ form a triangle of positive integer area. *(Answer: $\binom63 = 20$ choices. On each line only the pair $y = -1, 1$ has an even gap, and it can take any of the 3 points on the other line: $2 \times 3 = 6$. Probability $\frac{6}{20} = \frac{3}{10}$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Shoelace Formula]] and [[Pick's Theorem]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where you counted integer points in a region (a question, a lecture, a trick).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** JEE Advanced probability questions on integer points inside a conic, and JEE Main area questions with integer coordinates.
- **The usual slip:** missing points when listing (check the strict "$<$" on both curves at every $x$), or forgetting to remove the collinear triples before counting.
- **Try:** $X$ is the 8 points $(x, y)$ with $x \in \{0, 3\}$ and $y \in \{0, 1, 2, 3\}$. Find the probability that three random points of $X$ form a triangle of positive integer area. *(Answer: the width is 3, so the area is $\frac32|y_1 - y_2|$, an integer exactly when the gap is even. On each line the even-gap pairs are $\{0, 2\}$ and $\{1, 3\}$, each with 4 partners: $2 \times 2 \times 4 = 16$. Probability $\frac{16}{\binom83} = \frac{16}{56} = \frac27$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Shoelace Formula]] and [[Pick's Theorem]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where you counted integer points in a region (a PYQ you solved, a chapter note, a question from your Mistake Book).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
