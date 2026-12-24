within BarAngel.ElectricalMachines;
model GeneratorSynchronousFrequency
  "Synchronous frequency relation for a rotating electrical machine"
  parameter Integer poleCount(min=2) = 4
    "Even number of magnetic poles";
  parameter Real shaftSpeedRPM(unit="rev/min") = 1500;
  Real electricalFrequency(unit="Hz");
equation
  assert(mod(poleCount, 2) == 0,
    "A conventional alternating-pole synchronous machine has an even pole count");
  electricalFrequency = poleCount*shaftSpeedRPM/120;
end GeneratorSynchronousFrequency;
