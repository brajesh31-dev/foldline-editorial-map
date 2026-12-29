# Symbolic editorial mapping

## Domain

Four immutable fictional label arrays, each 12 labels. n∈{3,4,5,6} physical positions, each with front and back. Logical reading direction LTR or RTL, first front annotation V or M. Labels are original arbitrary editorial words. Physical means only paired identifiers in an abstract diagram; no dimensioned printable layout, geometry of actual creases, material thickness or instructions.

## Exact mapping

Use visual slots i=1..n on each face. Front physical index p=i; back p=n+1−i. If direction is LTR, logical front=i and back=n+i. If RTL, logical front=n+1−i and back=2n+1−i. Therefore paired physical p has front and back logical numbers summing 2n+1 and visual slots summing n+1. The complete reading sequence is sorted by logical page number, independent of visual positioning and physical pairing, with edition label at index logical−1.

For visual boundary slot j=1..n−1, front physical hinge j; back physical hinge n−j. On the front, odd hinge IDs use the chosen first kind and even IDs use its opposite. The back inverts the kind of the same physical hinge. Thus reversing logical direction changes neither the physical partner identifiers nor hinge annotations. V and M are symbolic opposite-side markers, not a physical folding process.

The render uses toy SVG viewbox 600×200, with a 560-unit strip divided into equal display widths. Panel x=20+(i−1)·560/n, width560/n; H boundary x=20+j·560/n. Labels, connectors, rect fills and dashed line attrs correspond to actual model values. Logical list and textual face/hinge arrays give alternatives to graphic reading. No physical measurements, allowances, printing or manufacturing instructions.

## Independent oracle

Construct physical list [1..n]. Build front logical sequence by visiting it in selected direction and back sequence by reversing that physical visitation order. Assign logical indices to a two-face map, then project into front/back visual orders from actual paired physical IDs. Compare whole permutations, reading bijection, label values, pair sums, exact adjacent boundary physical identities and inverted annotation kinds. A separate front annotation array is constructed by repeating alternate labels, reversed and inverted for back. Exhaust all four editions, 4 panel counts, 2 directions, 2 first annotation kinds =64 combinations. Candidate V8 oracle passed.

## State

Known own edition keys only; positions rounded/clamped, direction and first kind validated. Apply saves a changed complete state to history cap32, Undo restores previous, Reset restores the opening preset. No storage, data uploads or real publications.
