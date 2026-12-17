# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Tienne0809/nested-json-flattener-dec17/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Tienne0809/nested-json-flattener-dec17/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the [make.fun](https://make.fun) bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).

`main.ts` (Node 22, no dependencies) reads a JSON array of objects from
stdin and writes a CSV table to stdout:

- Nested plain objects flatten into dotted column names (`a.b.c`).
- Arrays stay as compact JSON strings; `null` and missing fields are empty.
- Columns are the sorted union of every flattened key; rows keep input order.
- Fields containing commas, quotes, or newlines are quoted per RFC 4180.

The flattener walks each row with an explicit frame stack instead of
recursion, so arbitrarily deep nesting cannot overflow the call stack,
and leaves are visited in document order — when a literal `"a.b"` key and
a nested `a.b` collide in one row, the later value wins. Escaped cell
text is computed once during flattening; output rows are assembled by
column index and joined in a single write.

## Run

```sh
node main.ts < input.json > output.csv
```

## License

MIT — see [LICENSE](LICENSE).
