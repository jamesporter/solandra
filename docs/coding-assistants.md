# Using Solandra with a coding assistant

[llm.md](../llm.md) is a reference for drawing sketches with Solandra. Add it to your project or include it in a custom command.

The example below is for a daily sketch project with a local React `Canvas` component, `App.tsx` and `Directory.tsx`. Adjust the paths for your project. For example, create a `new-sketch` command in `.claude/commands/new-sketch.md`.

````md
---
description: Create a new sketch
---

- Identify the largest numbered sketch like src/sketches/sketch-N.tsx
- Create a new file src/sketches/sketch-N+1.tsx by incrementing N (but do pad with up to 2 zeros)

Should look like this initially, but replace the {NUMBER_PADDED} and {DO_SKETCH_HERE} parts:

```tsx
import { Circle, type SCanvas } from "solandra"
import { Canvas } from "../components/Canvas"

const sketch = (s: SCanvas) => {
  s.background(20, 20, 30)

  {DO_SKETCH_HERE}
}

const Sketch{NUMBER_PADDED} = () => <Canvas sketch={sketch} />

export default Sketch{NUMBER_PADDED}
```

- do some kind of generative art sketch in the sketch function using the Solandra library
- Add to src/App.tsx
- Add to src/Directory.tsx
- Do not run any checks or formatting, do not run the server; just generated and update files

# Guide on how to use Solandra
````

Add the full contents of [llm.md](../llm.md) to the end.
