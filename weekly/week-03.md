---
type: "weekly-note"
series: "Note of the Week"
week: 3
published: 2026-11-23
from: "The Mathematical Lab · Part 3 · Algebra I"
chapter:
  - "[[1108-Sequence and Series]]"
tags:
  - "ch/sequences-series"
  - "jee/advanced"
  - "idea/telescoping"
---

# Telescoping Series

**The result.** If the general term can be written as $T_n = V(n) - V(n+1)$ for some function $V$, then

$$\sum_{n=1}^{N} T_n = V(1) - V(N+1)$$

Every middle term cancels, like a telescope folding shut.

```fig
view 0 5 0.3 4.6
height 0.62
stage Write each term as a difference.
text muted 0.75 4 centre : $T_1=$
text cyan 2.1 4 centre : $V(1)$
text cyan 3.7 4 centre : $-\,V(2)$
text muted 0.75 3 centre : $T_2=$
text cyan 2.1 3 centre : $V(2)$
text cyan 3.7 3 centre : $-\,V(3)$
text muted 0.75 2 centre : $T_3=$
text cyan 2.1 2 centre : $V(3)$
text cyan 3.7 2 centre : $-\,V(4)$
text muted 0.75 1 centre : $T_4=$
text cyan 2.1 1 centre : $V(4)$
text cyan 3.7 1 centre : $-\,V(5)$

stage $-V(2)$ in the first row meets $+V(2)$ in the second. They cancel.
text muted 0.75 4 centre : $T_1=$
text cyan 2.1 4 centre : $V(1)$
text muted 3.7 4 centre : $-\,V(2)$
seg red 3.2 3.78 4.35 4.22
text muted 0.75 3 centre : $T_2=$
text muted 2.1 3 centre : $V(2)$
text cyan 3.7 3 centre : $-\,V(3)$
seg red 1.65 2.78 2.55 3.22
text muted 0.75 2 centre : $T_3=$
text cyan 2.1 2 centre : $V(3)$
text cyan 3.7 2 centre : $-\,V(4)$
text muted 0.75 1 centre : $T_4=$
text cyan 2.1 1 centre : $V(4)$
text cyan 3.7 1 centre : $-\,V(5)$

stage The same happens at every step.
text muted 0.75 4 centre : $T_1=$
text cyan 2.1 4 centre : $V(1)$
text muted 3.7 4 centre : $-\,V(2)$
seg red 3.2 3.78 4.35 4.22
text muted 0.75 3 centre : $T_2=$
text muted 2.1 3 centre : $V(2)$
text muted 3.7 3 centre : $-\,V(3)$
seg red 1.65 2.78 2.55 3.22
seg red 3.2 2.78 4.35 3.22
text muted 0.75 2 centre : $T_3=$
text muted 2.1 2 centre : $V(3)$
text muted 3.7 2 centre : $-\,V(4)$
seg red 1.65 1.78 2.55 2.22
seg red 3.2 1.78 4.35 2.22
text muted 0.75 1 centre : $T_4=$
text muted 2.1 1 centre : $V(4)$
text cyan 3.7 1 centre : $-\,V(5)$
seg red 1.65 0.78 2.55 1.22

stage Only the two ends are left: $V(1)-V(5)$.
text muted 0.75 4 centre : $T_1=$
text green 2.1 4 centre : $V(1)$
text muted 3.7 4 centre : $-\,V(2)$
seg red 3.2 3.78 4.35 4.22
text muted 0.75 3 centre : $T_2=$
text muted 2.1 3 centre : $V(2)$
text muted 3.7 3 centre : $-\,V(3)$
seg red 1.65 2.78 2.55 3.22
seg red 3.2 2.78 4.35 3.22
text muted 0.75 2 centre : $T_3=$
text muted 2.1 2 centre : $V(3)$
text muted 3.7 2 centre : $-\,V(4)$
seg red 1.65 1.78 2.55 2.22
seg red 3.2 1.78 4.35 2.22
text muted 0.75 1 centre : $T_4=$
text muted 2.1 1 centre : $V(4)$
text green 3.7 1 centre : $-\,V(5)$
seg red 1.65 0.78 2.55 1.22

printed Four terms: everything cancels except $V(1)$ and $V(5)$.
caption Four terms, so $N=4$. Tap Next to fold the telescope.
```

**Key idea:** there is no formula to memorise. The skill is to *see* $T_n$ as a difference of the same function at two neighbouring places. Most often that difference comes from [[Partial Fractions]] or a clever factorisation like the one in [[The Sophie Germain to Abel's Summation]].

## The archetype in three steps
Find $S_{10} = \dfrac{1}{1 - 3\cdot1^2 + 1^4} + \dfrac{2}{1 - 3\cdot2^2 + 2^4} + \dfrac{3}{1 - 3\cdot3^2 + 3^4} + \dots$ (10 terms).

**1. Factor the denominator.** Here $T_n = \dfrac{n}{n^4 - 3n^2 + 1}$. Complete the square:
$$n^4 - 3n^2 + 1 = (n^2 - 1)^2 - n^2 = (n^2 - n - 1)(n^2 + n - 1).$$

**2. Make the numerator the difference of the factors.** $(n^2 + n - 1) - (n^2 - n - 1) = 2n$, so
$$T_n = \frac12\left[\frac{1}{n^2 - n - 1} - \frac{1}{n^2 + n - 1}\right].$$

**3. Spot $V$ and collapse.** With $V(n) = \dfrac{1}{n^2 - n - 1}$, we get $V(n+1) = \dfrac{1}{n^2 + n - 1}$. So $T_n = \frac12[V(n) - V(n+1)]$ and
$$S_{10} = \tfrac12\,[V(1) - V(11)] = \tfrac12\left[-1 - \tfrac{1}{109}\right] = -\frac{55}{109}. \quad \blacksquare$$

## Check it with numbers
- $\displaystyle\sum_{n=1}^{99} \frac{1}{n(n+1)} = \sum \left(\frac1n - \frac1{n+1}\right) = 1 - \frac{1}{100} = \frac{99}{100}$.

```fig
view -0.7 8.6 -0.14 1.16
height 0.7
slider N 1 7 1 = 4 : Number of terms
seg muted 0 0 8.5 0
if N >= 1 : seg gold 2 1/1 2 1/2
if N >= 1 : seg muted dash 1 1/1 2 1/1
if N >= 2 : seg gold 3 1/2 3 1/3
if N >= 2 : seg muted dash 2 1/2 3 1/2
if N >= 3 : seg gold 4 1/3 4 1/4
if N >= 3 : seg muted dash 3 1/3 4 1/3
if N >= 4 : seg gold 5 1/4 5 1/5
if N >= 4 : seg muted dash 4 1/4 5 1/4
if N >= 5 : seg gold 6 1/5 6 1/6
if N >= 5 : seg muted dash 5 1/5 6 1/5
if N >= 6 : seg gold 7 1/6 7 1/7
if N >= 6 : seg muted dash 6 1/6 7 1/6
if N >= 7 : seg gold 8 1/7 8 1/8
if N >= 7 : seg muted dash 7 1/7 8 1/7
plot cyan dash from 0.95 to 8.4 : 1/x
dots cyan 1 1/1 2 1/2 3 1/3 4 1/4 5 1/5 6 1/6 7 1/7 8 1/8
seg green 0 1/(N+1) 0 1
seg muted dash 0 1/(N+1) N+1 1/(N+1)
seg muted dash 0 1 1 1
text cyan 2.25 1 right : $V(n)=\frac1n$
text green 5.6 0.8 centre : sum = 1 − 1/{{N+1}}
text muted 1 -0.01 below : $1$
text muted 8 -0.01 below : $8$
printed Each gold drop is one term $\frac1n-\frac1{n+1}$. Together they make the green drop, $V(1)-V(N+1)$; here $N=4$.
caption Each gold drop is one term $\frac1n-\frac1{n+1}$. Stacked up, they always make the green drop from $V(1)$ to $V(N+1)$.
```
- Factorials: $\dfrac{n}{(n+1)!} = \dfrac{1}{n!} - \dfrac{1}{(n+1)!}$. For 3 terms: $\frac12 + \frac26 + \frac3{24} = \frac{23}{24} = 1 - \frac{1}{4!}$.
- Adding the archetype's 10 terms one by one also gives $-\frac{55}{109}$ (the first term alone is $-1$).

<!-- teach -->
## In class
- **Where it appears:** rational terms whose denominator factors into "neighbours", $\tan^{-1}$ sums written as $\tan^{-1}x - \tan^{-1}y$, trig sums like $\dfrac{1}{\cos n\theta\,\cos(n+1)\theta}$, and $n$ mixed with $n!$.
- **The trap:** the cancellation is not always with the very next term. If $T_n = V(n) - V(n+2)$, *two* terms survive at each end. Write out the first few and last few terms before you cancel.
- **Try:** $\displaystyle\sum_{n=1}^{\infty} \frac{n}{n^4 + 4}$. *(Answer: $n^4 + 4 = (n^2 - 2n + 2)(n^2 + 2n + 2)$, and the factors differ by $4n$. With $g(n) = \frac{1}{(n-1)^2 + 1}$, $T_n = \frac14[g(n) - g(n+2)]$. Two terms survive: $\frac14[g(1) + g(2)] = \frac14\left(1 + \frac12\right) = \frac38$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Partial Fractions]] and [[The Sophie Germain to Abel's Summation]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where a sum collapsed (a question, a lecture, a trick).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** sums to $n$ terms or to infinity whose terms have a denominator that factors into "neighbours", $\tan^{-1}$ sums, and terms that mix $n$ with $n!$. If no standard formula fits, try writing $T_n$ as $V(n) - V(n+1)$.
- **The usual slip:** assuming only the first and the last term survive. If $T_n = V(n) - V(n+2)$, *two* terms survive at each end. Write out the first few and last few terms before you cancel.
- **Try:** $\displaystyle\sum_{n=1}^{\infty} \tan^{-1}\frac{1}{n^2 + n + 1}$. *(Answer: $\frac{1}{1 + n(n+1)}$ is $\tan\big(\tan^{-1}(n+1) - \tan^{-1}n\big)$, so the sum to $N$ terms is $\tan^{-1}(N+1) - \frac{\pi}{4}$, which tends to $\frac{\pi}{2} - \frac{\pi}{4} = \frac{\pi}{4}$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Partial Fractions]] and [[The Sophie Germain to Abel's Summation]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where a sum collapsed (a PYQ you solved, a chapter note, a trick).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
