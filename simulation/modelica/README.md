# barAngel Modelica teaching models

These are original, small educational models intended for OpenModelica / Modelica experimentation. They are not copied from upstream repositories and are not yet validated against a physical engine or generator.

## Models

- `BarAngel/Mechanics/CrankSliderKinematics.mo`: ideal slider-crank geometry and derived piston velocity/acceleration.
- `BarAngel/ElectricalMachines/GeneratorSynchronousFrequency.mo`: synchronous electrical frequency as a function of pole count and shaft speed.
- `BarAngel/package.mo` and subpackage files define a loadable Modelica package hierarchy.

## Suggested workflow

1. Install or open the official OpenModelica environment.
2. Load the `simulation/modelica/BarAngel` package directory in OMEdit or add it to the Modelica library path.
3. Open `BarAngel.Mechanics.CrankSliderKinematics` or `BarAngel.ElectricalMachines.GeneratorSynchronousFrequency`.
4. Simulate a short interval and plot crank angle, piston displacement, velocity and acceleration, or generator frequency.
5. Compare model behaviour with hand calculations and a trusted reference.
6. Record solver, version, assumptions and any warnings in the project notebook.

## Assumptions and limits

The crank-slider model is rigid, planar and frictionless. It excludes combustion pressure, gas forces, bearing clearance, rod elasticity, vibration, heat transfer, lubrication and manufacturing tolerances. The generator model computes frequency only; it does not calculate voltage, power, winding temperature, magnetic saturation or efficiency.

Do not use these educational models as service specifications or safety evidence. The numerical results need verification before use in design decisions.
