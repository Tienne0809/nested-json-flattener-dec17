# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Tienne0809/nested-json-flattener-dec17/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Tienne0809/nested-json-flattener-dec17/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty
`u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`.

`main.ts` (Node 22, standard library only) reads the single
`/input/<id>.in` file — a JSON array of objects — and writes
`/output/<id>.out`:

- Nested plain objects flatten into dotted column names (`a.b.c`).
- Arrays stay compact JSON strings; `null` and missing fields are
  empty cells, and a null field still names its column.
- Columns are the sorted union of every flattened key (default
  string sort, UTF-16 code units); rows keep input order.
- A field is quoted exactly when it contains a comma, a double
  quote, LF or CR, with inner quotes doubled; every line ends LF.

Local run mirroring the grader layout:

```sh
mkdir -p in out && cp sample.json in/case.in
MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/case.out
```

## License

MIT — see [LICENSE](LICENSE).
