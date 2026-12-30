# Blood language — first runtime

Blood is the barAngel experimental general-purpose language. This first version is a safe interpreter implemented in Python and exposed inside Wonder Forge at POST /api/forge/blood/run.

## Current syntax

- Variables: let energy = 12;
- Assignment: energy = energy + 3;
- Output: print energy;
- Booleans and null: true, false, null
- Arithmetic: + - * / %
- Comparisons: == != < <= > >=
- Logic: && ||
- Conditions: if (energy > 10) { ... } else { ... }
- Loops: while (energy > 0) { ... }
- Functions: fn square(x) { return x * x; }

## Example

    fn efficiency(input, output) {
      return output / input;
    }

    let ratio = efficiency(100, 82);
    print "barAngel engineering efficiency";
    print ratio;

## Safety and limits

The interpreter has no import statement, Python evaluation, shell, filesystem, network, subprocess, reflection or dynamic host-language calls. Source is limited to 20 KB, execution to 20,000 steps, output to 8 KB and function recursion to 40 levels.

## Roadmap

1. Stable lexer/parser and source locations.
2. Static type checker and typed modules.
3. Bytecode compiler and virtual machine.
4. Standard library for mathematics, geometry, physics, materials and engineering.
5. Native backends (LLVM/Rust toolchain integration) after compiler tests.
6. AI, robotics and simulation packages with permissioned tool calls.
7. Package manager, formatter, debugger and language server.

This release is an interpreter prototype, not a native compiler. Keep the runtime API versioned while syntax evolves.
