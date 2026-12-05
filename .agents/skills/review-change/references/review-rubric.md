# Review rubric

## Finding threshold

Report only an issue that is introduced or exposed by the reviewed diff, has a concrete impact, and has a defensible fix direction. Do not report personal preference, hypothetical future flexibility, or a formatter/linter concern.

## Severity

- **P0 - Critical:** immediate security, data-loss, or system-wide correctness failure; blocks release.
- **P1 - High:** likely user-visible failure, exploitable weakness, corrupt state, or major requirement missing.
- **P2 - Medium:** real defect or maintainability problem that can cause incorrect behavior in a bounded path.
- **P3 - Low:** small but actionable issue with limited impact; omit pure polish.

## Evidence checklist

Each finding includes:

1. Axis: `Standards` or `Spec`.
2. Severity and concise title.
3. Changed file and smallest useful line range.
4. Trigger or scenario that demonstrates impact.
5. Repository rule or specification text when applicable.
6. Smallest safe fix direction, without implementing it.

## Standards axis

Check documented repository rules first. Then assess:

- incorrect state transitions, error paths, boundary conditions, and concurrency;
- security, authorization, secret handling, and data exposure;
- compatibility and migration safety;
- duplication or indirection that causes divergent change, shotgun surgery, or hidden coupling;
- tests missing at the public seam, tautological expected values, or tests coupled to internals;
- verification commands omitted for changed behavior.

Label design smells as judgment calls, not hard violations, unless a repository rule makes them mandatory.

## Spec axis

Check only established intent:

- every acceptance scenario is present and correctly implemented;
- explicit non-goals remain out of scope;
- data, security, failure, and compatibility constraints are honored;
- the implementation uses the agreed public seam or documents a justified change;
- no extra behavior silently changes product decisions.

When no intent source exists, do not grade this axis.
