---
type: "weekly-note"
series: "Note of the Week"
week: 6
published: 2026-12-14
from: "The Mathematical Lab · Part 4 · Algebra II"
---

# Finite Differences of Polynomials

**The result.** If $P$ is a polynomial of degree $d$ with leading coefficient $A$, then

$$\sum_{r=0}^{n} (-1)^r \binom{n}{r} P(r) = \begin{cases} 0 & \text{if } d < n \\ (-1)^n\, n!\, A & \text{if } d = n \end{cases}$$

The alternating binomial sum is really the $n$-th difference of $P$, and differences kill polynomials one degree at a time.

**Key idea:** the difference $\Delta P(x) = P(x+1) - P(x)$ acts on polynomials like a derivative: it lowers the degree by one. Written with the shift $E P(x) = P(x+1)$, it is $\Delta = E - 1$, so the [[Binomial Theorem]] expands $\Delta^n$ and the [[Finite Differences]] of $P$ give the answer.

## The archetype in three steps
Find $\displaystyle\sum_{r=0}^{n} (-1)^r \binom{n}{r} r^n$.

**1. One difference lowers the degree by one.** $\Delta x^k = (x+1)^k - x^k = k x^{k-1} + (\text{lower terms})$. So each $\Delta$ multiplies the leading coefficient by the current degree. After $n$ steps, $\Delta^n P$ is the constant $n!\,A$, and one more step gives $0$.

```fig
view -2.4 3.1 -4 21
height 0.85
axes
stage Start with a cubic: $P(x)=x^3$.
plot cyan from -1.58 to 2.75 : x^3
text cyan 2.4 17 left : degree 3
stage First difference: $3x^2+3x+1$, a parabola.
plot muted dash from -1.58 to 2.75 : x^3
plot blue from -2.4 to 2.14 : 3x^2+3x+1
text blue 1.7 17 left : degree 2
stage Second difference: $6x+6$, a straight line.
plot muted dash from -2.4 to 2.14 : 3x^2+3x+1
plot gold from -1.65 to 2.5 : 6x+6
text gold 1.4 17 left : degree 1
stage Third difference: the constant $6=3!$. One more gives $0$.
plot muted dash from -1.65 to 2.5 : 6x+6
plot green from -2.4 to 3.1 : 6
text green 2.2 6 below : degree 0
caption Every difference lowers the degree by one. The two axes have different scales.
```

**2. Expand $\Delta^n = (E - 1)^n$.** By the binomial theorem, $\Delta^n P(0) = \sum_{r=0}^{n} (-1)^{n-r} \binom{n}{r} P(r)$.

**3. Match the signs.** Our sum has $(-1)^r$ instead of $(-1)^{n-r}$, so it is $(-1)^n \Delta^n P(0)$. With $P(r) = r^n$ ($A = 1$) the answer is $(-1)^n\, n!$. $\blacksquare$

## Check it with numbers
- $n = 3$: $0 - 3 \cdot 1 + 3 \cdot 8 - 27 = -6 = (-1)^3\, 3!$.
- The values of $x^3$ at $x = 0, 1, 2, 3, 4$ are $0, 1, 8, 27, 64$. Differences: $1, 7, 19, 37$, then $6, 12, 18$, then $6, 6$. The third difference is the constant $3! = 6$.

```fig
view -0.6 4.6 -0.5 4.5
height 0.62
stage The values of $x^3$ at $0,1,2,3,4$.
text cyan 0.0 4 centre : $0$
text cyan 1.0 4 centre : $1$
text cyan 2.0 4 centre : $8$
text cyan 3.0 4 centre : $27$
text cyan 4.0 4 centre : $64$
stage Subtract neighbours: first differences.
text cyan 0.0 4 centre : $0$
text cyan 1.0 4 centre : $1$
text cyan 2.0 4 centre : $8$
text cyan 3.0 4 centre : $27$
text cyan 4.0 4 centre : $64$
text blue 0.5 3 centre : $1$
seg muted 0.12 3.76 0.36 3.2800000000000002
seg muted 0.88 3.76 0.64 3.2800000000000002
text blue 1.5 3 centre : $7$
seg muted 1.12 3.76 1.3599999999999999 3.2800000000000002
seg muted 1.88 3.76 1.6400000000000001 3.2800000000000002
text blue 2.5 3 centre : $19$
seg muted 2.12 3.76 2.36 3.2800000000000002
seg muted 2.88 3.76 2.64 3.2800000000000002
text blue 3.5 3 centre : $37$
seg muted 3.12 3.76 3.36 3.2800000000000002
seg muted 3.88 3.76 3.64 3.2800000000000002
stage Again: second differences.
text cyan 0.0 4 centre : $0$
text cyan 1.0 4 centre : $1$
text cyan 2.0 4 centre : $8$
text cyan 3.0 4 centre : $27$
text cyan 4.0 4 centre : $64$
text blue 0.5 3 centre : $1$
seg muted 0.12 3.76 0.36 3.2800000000000002
seg muted 0.88 3.76 0.64 3.2800000000000002
text blue 1.5 3 centre : $7$
seg muted 1.12 3.76 1.3599999999999999 3.2800000000000002
seg muted 1.88 3.76 1.6400000000000001 3.2800000000000002
text blue 2.5 3 centre : $19$
seg muted 2.12 3.76 2.36 3.2800000000000002
seg muted 2.88 3.76 2.64 3.2800000000000002
text blue 3.5 3 centre : $37$
seg muted 3.12 3.76 3.36 3.2800000000000002
seg muted 3.88 3.76 3.64 3.2800000000000002
text gold 1.0 2 centre : $6$
seg muted 0.62 2.76 0.86 2.2800000000000002
seg muted 1.38 2.76 1.1400000000000001 2.2800000000000002
text gold 2.0 2 centre : $12$
seg muted 1.62 2.76 1.8599999999999999 2.2800000000000002
seg muted 2.38 2.76 2.14 2.2800000000000002
text gold 3.0 2 centre : $18$
seg muted 2.62 2.76 2.86 2.2800000000000002
seg muted 3.38 2.76 3.14 2.2800000000000002
stage Again: all equal to $3!=6$.
text cyan 0.0 4 centre : $0$
text cyan 1.0 4 centre : $1$
text cyan 2.0 4 centre : $8$
text cyan 3.0 4 centre : $27$
text cyan 4.0 4 centre : $64$
text blue 0.5 3 centre : $1$
seg muted 0.12 3.76 0.36 3.2800000000000002
seg muted 0.88 3.76 0.64 3.2800000000000002
text blue 1.5 3 centre : $7$
seg muted 1.12 3.76 1.3599999999999999 3.2800000000000002
seg muted 1.88 3.76 1.6400000000000001 3.2800000000000002
text blue 2.5 3 centre : $19$
seg muted 2.12 3.76 2.36 3.2800000000000002
seg muted 2.88 3.76 2.64 3.2800000000000002
text blue 3.5 3 centre : $37$
seg muted 3.12 3.76 3.36 3.2800000000000002
seg muted 3.88 3.76 3.64 3.2800000000000002
text gold 1.0 2 centre : $6$
seg muted 0.62 2.76 0.86 2.2800000000000002
seg muted 1.38 2.76 1.1400000000000001 2.2800000000000002
text gold 2.0 2 centre : $12$
seg muted 1.62 2.76 1.8599999999999999 2.2800000000000002
seg muted 2.38 2.76 2.14 2.2800000000000002
text gold 3.0 2 centre : $18$
seg muted 2.62 2.76 2.86 2.2800000000000002
seg muted 3.38 2.76 3.14 2.2800000000000002
text green 1.5 1 centre : $6$
seg muted 1.12 1.76 1.3599999999999999 1.28
seg muted 1.88 1.76 1.6400000000000001 1.28
text green 2.5 1 centre : $6$
seg muted 2.12 1.76 2.36 1.28
seg muted 2.88 1.76 2.64 1.28
stage Once more: $0$. The cubic is finished.
text cyan 0.0 4 centre : $0$
text cyan 1.0 4 centre : $1$
text cyan 2.0 4 centre : $8$
text cyan 3.0 4 centre : $27$
text cyan 4.0 4 centre : $64$
text blue 0.5 3 centre : $1$
seg muted 0.12 3.76 0.36 3.2800000000000002
seg muted 0.88 3.76 0.64 3.2800000000000002
text blue 1.5 3 centre : $7$
seg muted 1.12 3.76 1.3599999999999999 3.2800000000000002
seg muted 1.88 3.76 1.6400000000000001 3.2800000000000002
text blue 2.5 3 centre : $19$
seg muted 2.12 3.76 2.36 3.2800000000000002
seg muted 2.88 3.76 2.64 3.2800000000000002
text blue 3.5 3 centre : $37$
seg muted 3.12 3.76 3.36 3.2800000000000002
seg muted 3.88 3.76 3.64 3.2800000000000002
text gold 1.0 2 centre : $6$
seg muted 0.62 2.76 0.86 2.2800000000000002
seg muted 1.38 2.76 1.1400000000000001 2.2800000000000002
text gold 2.0 2 centre : $12$
seg muted 1.62 2.76 1.8599999999999999 2.2800000000000002
seg muted 2.38 2.76 2.14 2.2800000000000002
text gold 3.0 2 centre : $18$
seg muted 2.62 2.76 2.86 2.2800000000000002
seg muted 3.38 2.76 3.14 2.2800000000000002
text green 1.5 1 centre : $6$
seg muted 1.12 1.76 1.3599999999999999 1.28
seg muted 1.88 1.76 1.6400000000000001 1.28
text green 2.5 1 centre : $6$
seg muted 2.12 1.76 2.36 1.28
seg muted 2.88 1.76 2.64 1.28
text muted 2.0 0 centre : $0$
seg muted 1.62 0.76 1.8599999999999999 0.28
seg muted 2.38 0.76 2.14 0.28

printed Each number is the right neighbour above it minus the left one.
caption Each number is the right neighbour above it minus the left one. Tap Next for the next row.
```
- $n = 5$ with $P(r) = r^4 + 7r$ (degree $4 < 5$): the sum is $0$, as the result says.

<!-- teach -->
## In class
- **Where it appears:** sums of the form $\sum (-1)^r \binom{n}{r} \times (\text{polynomial in } r)$, also in disguise as $C_0 - 2^2 C_1 + 3^2 C_2 - \dots$, and in "a polynomial of degree $n$ takes these $n+1$ values; find the next one" questions.
- **The trap:** the sign. The formula $\Delta^n P = n!\,A$ belongs to the sum with $(-1)^{n-r}$. With $(-1)^r$ there is an extra factor $(-1)^n$, so for odd $n$ the answer is negative. Check with $n = 1$: $P(0) - P(1) = -A$.
- **Try:** $\displaystyle\sum_{r=0}^{4} (-1)^r \binom{4}{r} (2r+1)^4$. *(Answer: degree $4 = n$, leading coefficient $2^4 = 16$, so $(-1)^4 \cdot 4! \cdot 16 = 384$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Binomial Theorem]] and [[Finite Differences]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where an alternating binomial sum appeared (a question, a lecture, a trick).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** binomial-coefficient sums like $\sum_{r=0}^{n} (-1)^r \binom{n}{r} r^2$ in JEE Main, and harder JEE Advanced versions where the polynomial is hidden inside the term.
- **The usual slip:** expanding a long sum term by term instead of first checking the degree. If the degree is less than $n$, the answer is $0$ straight away. If it equals $n$, only the leading coefficient matters.
- **Try:** $\displaystyle\sum_{r=0}^{5} (-1)^r \binom{5}{r} (r^5 + 3r^2)$. *(Answer: the $3r^2$ part has degree $2 < 5$ and gives $0$. The $r^5$ part gives $(-1)^5 \cdot 5! = -120$. Total $-120$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Binomial Theorem]] and [[Finite Differences]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where an alternating binomial sum appeared (a PYQ you solved, a chapter note, a question from your Mistake Book).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
