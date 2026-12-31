import { expect, it } from "vitest";

import { quipFor } from "./quip";

it.each([
  [0, "Squeaky clean"],
  [10, "May contain slop"],
  [30, "May contain slop"],
  [40, "Getting sloppy"],
  [60, "Getting sloppy"],
  [70, "Pure slop"],
  [100, "Pure slop"],
])("%i%% is %j", (percent, quip) => {
  expect(quipFor(percent)).toBe(quip);
});
