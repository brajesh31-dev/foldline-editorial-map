# Foldline Editorial Map

![Original double-face editorial illustration](site/art/cover.svg)

A fictional editorial design catalogue and genuine symbolic double-faced panel mapping workbench. Four original imagined editions, paired physical positions, independent logical reading direction and mirrored symbolic hinge annotations. It is an abstract map of editorial arrangement, not a printable template, physical folding sequence, manufacturing plan or real production service.

## Edition index

| Edition | Positions per face | Opening logical direction | Opening first annotation |
| --- | --- | --- | --- |
| Letter | 4 | Left to right | V |
| Specimen | 6 | Right to left | M |
| Almanac | 3 | Left to right | M |
| Folio | 5 | Right to left | V |

[Home](site/index.html), [Editions](site/work.html), [Panel map](site/bench.html), [Method](site/method.html), [Studio](site/studio.html) and [Privacy / limits](site/privacy.html). [Model](docs/MODEL.md), [Design](docs/DESIGN.md), [Accessibility](docs/ACCESSIBILITY.md), [Testing](docs/TESTING.md), [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), [Support](SUPPORT.md).

## Actual panel convention

Choose n=3–6 paired physical positions. The front view shows P1 through Pn from left to right. The back view shows the same paired physical positions Pn through P1 from left to right. Logical order is independent: front contains pages 1 through n and back n+1 through 2n. With LTR they ascend visually on both faces, with RTL descend. Each physical boundary between adjacent panel positions has a symbolic V/M annotation, alternating from the chosen first front-side kind. Back view reverses boundary order and inverts its kind at each corresponding physical boundary. The applied diagram provides two actual SVG strips with computed panel identifiers, numbers, position, width and hinge annotations; the separate reading list always sorts 1 to 2n by logical page number, showing label, face, visual slot, paired physical position.

```text
edition + paired positions + logical direction + first symbolic annotation
                               ↓ Apply
                    two independent view permutations
           ↙                                      ↘
  front physical P1…Pn                  back physical Pn…P1
       logical 1…n                         logical n+1…2n
       alternate V/M                   mirror and invert V/M
           ↘                                      ↙
                 exact logical reading order list
```

Opening Letter: four positions, LTR, first V. Front logical 1·2·3·4, back 5·6·7·8. Front physical P1·P2·P3·P4, back P4·P3·P2·P1. Front hinges V·M·V, back M·V·M. Applying Specimen six positions RTL first M shows front6·5·4·3·2·1 and back12·11·10·9·8·7; physical pairing unchanged, hinge arrays M·V·M·V·M / V·M·V·M·V. The logical list still begins 1 Entry front slot6 P6 and ends 12 Close back slot1 P6. Changing direction alone does not change the physical or hinge labels. Draft does not change applied state until Apply; bounded history 32, Undo restores prior full state, Reset restores opening preset.

## Run and verification

Serve site/ with ES module MIME types. Node24 npm test checks every curated edition × physical positions3–6 × direction2 × annotation2 = 64 cases. Independent map construction verifies actual face permutations, physical mirror pairing, logical bijection, boundary annotation inversion and exact label list. Candidate in-memory tests passed. Hosted native browser fixture checks actual SVG rect dimensions/computed fills, position IDs, exact hinge geometry/strokes/dash pattern, all logical receipts, keyboard and touch Apply, draft isolation, independent direction change, Undo/Reset, archive preset and artwork across four widths × two motion preferences. Actual hosted and independent public verification is recorded below.

No real publication or client, external runtime, audio, account, transaction or mechanical instructions. No license, release, package or registry grant asserted.

## Verified results · 29 December 2026

- [Pages run 52495610346](https://github.com/brajesh31-dev/foldline-editorial-map/actions/runs/52495610346): both Node suites passed; all 64 symbolic panel configurations, actual native Chromium matrix across four widths and two motion settings, artifact and deployment passed. Separate in-memory verification of the exact published model checked 1,410 assertions, including direction/permutation, physical pair, hinge inversion and bounded history.
- [CodeQL run 52495610439](https://github.com/brajesh31-dev/foldline-editorial-map/actions/runs/52495610439): JavaScript/TypeScript and Actions uploaded successfully; actual scan logs reported 4/4 JavaScript and 2/2 Actions, with the Actions invocation separately reporting 2/2.
- [Live bench](https://brajesh31-dev.github.io/foldline-editorial-map/bench.html): default Letter front 1·2·3·4/back 5·6·7·8; changing draft controls preserved the applied map; Specimen six RTL M applied front 6·5·4·3·2·1/back 12·11·10·9·8·7, opposite paired physical positions and actual alternating hinge dash arrays. First reading entry 1 Entry front slot6 P6 and last 12 Close back slot1 P6. Six SVG rectangles were 560/6 units wide with genuine computed positions. Switching direction alone preserved hinge patterns, Undo restored RTL, Reset restored Letter; the archive Almanac preset opened 3 paired positions, front 1·2·3/back 4·5·6, last Interval back slot3 P1. Public home artwork and desktop bench rendered without observed horizontal document overflow.
- Main only, zero open PRs/issues; actual four security alert lists (Malware, Dependabot, Code scanning and Secret scanning) had zero open findings at inspection. This is point-in-time evidence, not a guarantee of perfect security. No license or registry release is asserted.
