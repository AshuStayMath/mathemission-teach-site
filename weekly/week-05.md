---
type: "weekly-note"
series: "Note of the Week"
week: 5
published: 2026-12-07
from: "The Mathematical Lab · Part 7 · Integral Calculus"
---

# Odd Periodic Functions

**The result.** If $f$ is odd and periodic with period $T$, its integral over *any* full period is zero, wherever the period starts:

$$\int_a^{a+T} f(x)\,dx = 0 \quad \text{for every } a$$

So $F(x) = \int_0^x f(t)\,dt$ is itself periodic with period $T$, and it is even.

**Key idea:** two symmetries working together. [[Periodic Functions]] let you slide a window of length $T$ anywhere; [[Odd Functions]] cancel on a window centred at $0$.

## The archetype in three steps
Find $\displaystyle\int_1^{1+2\pi} \sin^3 x\,dx$.

**1. Slide the window.** For a periodic $f$, $\int_a^{a+T} f$ is the same for every $a$: the piece cut off at one end comes back at the other. So the integral equals $\int_{-\pi}^{\pi} \sin^3 x\,dx$.

**2. Use oddness.** $\sin^3(-x) = -\sin^3 x$, so the halves on $[-\pi, 0]$ and $[0, \pi]$ cancel. The answer is $0$.

```fig
view -3.6 9.7 -1.7 1.7
height 0.55
slider a -3 3 0.1 = 1 : Slide the start
seg muted -3.6 0 9.7 0
fill green from a to a+2pi : max(0, sin(x)^3) ; 0
fill red from a to a+2pi : min(0, sin(x)^3) ; 0
plot cyan from -3.6 to 9.7 : sin(x)^3
vline gold dash a
vline gold dash a+2pi
text gold a -1.45 right : $a$
text gold a+2pi -1.45 left : $a+2\pi$
printed One full period of $\sin^3x$, starting at $a=1$. The green area and the red area are both $\frac43$, so the integral is $0$.
caption The window is one full period wide. Wherever it starts, the green area above and the red area below are both $\frac43$, so they cancel.
```

**3. The bonus.** $F(x+T) - F(x) = \int_x^{x+T} f = 0$, so $F$ has period $T$. And $F(-x) = F(x)$ because $f$ is odd. $\blacksquare$

```fig
view -4 10 -1.6 2.1
height 0.55
slider t 0.1 3 0.1 = 1 : Move $x$
seg muted -4 0 10 0
seg muted 0 -1.2 0 1.8
plot blue dash from -4 to 10 : sin(x)^3
plot cyan from -4 to 10 : 2/3-cos(x)+cos(x)^3/3
seg gold -t 2/3-cos(t)+cos(t)^3/3 t+2pi 2/3-cos(t)+cos(t)^3/3
dots gold -t 2/3-cos(t)+cos(t)^3/3 t 2/3-cos(t)+cos(t)^3/3 t+2pi 2/3-cos(t)+cos(t)^3/3
text gold -t 0 below : $-x$
text gold t 0 below : $x$
text gold t+2pi 0 below : $x+2\pi$
text cyan 5 1.75 centre : $F$
text blue -3.2 -1.3 centre : $f$
printed $F(x)=\int_0^x \sin^3t\,dt$ (solid) and $f=\sin^3x$ (dashed). $F$ has the same height at $-x$, $x$ and $x+2\pi$.
caption $F(x)=\int_0^x \sin^3t\,dt$ is the solid curve. The three gold points always sit at the same height: $F$ is even, and it repeats every $2\pi$.
```

## Check it with numbers
- Numerically, $\int_1^{1+2\pi} \sin^3 x\,dx = 0$ to 15 decimal places. But $\int_0^{\pi} \sin^3 x\,dx = \frac43$, so the zero really needs the full period.
- No trig needed: the sawtooth $f(x) = x$ on $(-1, 1)$, repeated every $2$ (that is, $f(x) = x - 2\left\lfloor \frac{x+1}{2} \right\rfloor$), is odd and periodic, and $\int_{0.3}^{4.3} f(x)\,dx = 0$ (two full periods).
- With $F(x) = \int_0^x \sin^3 t\,dt$: $F(1) \approx 0.17894$, $F(1 + 2\pi) \approx 0.17894$, $F(-1) \approx 0.17894$.

<!-- teach -->
## In class
- **Where it appears:** definite integrals with shifted or long limits like $\int_a^{a+T}$, $\int_0^{nT}$, $\int_0^{5\pi/2}$, and questions asking whether $g(x) = \int_0^x f(t)\,dt$ is periodic.
- **The trap:** periodic alone is not enough. $\cos^2 x$ has period $\pi$, but $\int_0^{\pi} \cos^2 x\,dx = \frac{\pi}{2}$, so $\int_0^x \cos^2 t\,dt$ keeps growing and is not periodic. And it must be a *full* period: half a period of an odd function need not give $0$ ($\int_0^{\pi} \sin^3 x\,dx = \frac43$).
- **Try:** $\displaystyle\int_0^{5\pi/2} \sin^3 x\,dx$. *(Answer: $[0, 2\pi]$ is one full period and gives $0$, so it equals $\int_{2\pi}^{5\pi/2} \sin^3 x\,dx = \int_0^{\pi/2} \sin^3 x\,dx = \frac23$.)*

---

## Your turn: link it into your brain
This note is **your copy**. Change anything. The original stays in AK's Lab.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Periodic Functions]] and [[Odd Functions]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where a long-range integral shrank to one small piece (a question, a lecture, a trick).
4. **Modify:** add your own example or classroom story below.
<!-- /teach -->
<!-- study -->
## In the exam
- **Where it appears in JEE:** JEE Main definite integrals with long or shifted limits, and JEE Advanced statements like "$f$ is odd and periodic with period $T$ and $g(x) = \int_0^x f(t)\,dt$; which of these are true?"
- **The usual slip:** splitting a long range into full periods and then getting the leftover piece wrong, or assuming every periodic function has a periodic integral.
- **Try:** for the sawtooth $f(x) = x - 2\left\lfloor \frac{x+1}{2} \right\rfloor$, find $\displaystyle\int_0^{7.5} f(x)\,dx$. *(Answer: $[0, 6]$ is three full periods, so $0$. The leftover $\int_6^{7.5} f = \int_0^{1.5} f = \int_{-0.5}^{1.5} f - \int_{-0.5}^{0} x\,dx = 0 - \left(-\frac18\right) = \frac18$.)*

---

## Your turn: link it into your notes
This note is **your copy** in My Notes. Change anything. The original stays with AK.
1. **Read** it once with a pen in hand.
2. **Link:** tap [[Periodic Functions]] and [[Odd Functions]]. If that note is not in your notebook yet, the tap opens a new blank note with that title. In each, write 3 lines in your own words: what the idea says and where you would use it.
3. **Connect:** add one link to a note of yours where a definite integral had a long or shifted range (a PYQ you solved, a chapter note, a question from your Mistake Book).
4. **Try it:** solve the Try question above before you read its answer, and write your working below.
<!-- /study -->

### My notes
-

---
*Note of the Week · from The Mathematical Lab · AK · Stay Mathactive · mathemission.in*
