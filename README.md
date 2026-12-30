# Reverse Lines

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/lnwll8888/reverse-lines-llw/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/leaderboard)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/lnwll8888/reverse-lines-llw/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Reverse the order of LF-separated lines, preserving every byte of each line exactly (CR inside a line is content). A final LF ends the last line; empty input gives empty output; each output line is followed by LF.

`main.ts` (plain JavaScript, Node 22) reads the only file in `/input` (`<id>.in`) and writes `/output/<id>.out`; `INPUT_PATH`/`OUTPUT_PATH` environment variables override this for local testing. It collects line offsets in typed arrays and copies slices into a preallocated output buffer in reverse, so it stays fast at a million lines.
