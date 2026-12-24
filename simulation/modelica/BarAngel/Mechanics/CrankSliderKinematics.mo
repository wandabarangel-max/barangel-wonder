within BarAngel.Mechanics;
model CrankSliderKinematics
  "Ideal slider-crank geometry for a single-cylinder engine"
  parameter Real crankRadius(unit="m") = 0.04
    "Crank throw; half the piston stroke";
  parameter Real connectingRod(unit="m") = 0.14
    "Centre-to-centre connecting rod length";
  parameter Real speedRPM(unit="rev/min") = 1500
    "Constant crankshaft speed for this kinematic example";
  parameter Real omega(unit="rad/s") = 2*Modelica.Constants.pi*speedRPM/60;
  Real crankAngle(unit="rad");
  Real pistonPosition(unit="m")
    "Piston-pin coordinate measured from crankshaft centre";
  Real pistonDisplacement(unit="m")
    "Zero at top dead centre, positive toward bottom dead centre";
  Real pistonVelocity(unit="m/s");
  Real pistonAcceleration(unit="m/s2");
equation
  assert(connectingRod > crankRadius,
    "Connecting rod must be longer than crank radius");
  crankAngle = omega*time;
  pistonPosition = crankRadius*cos(crankAngle)
    + sqrt(connectingRod^2 - (crankRadius*sin(crankAngle))^2);
  pistonDisplacement = connectingRod + crankRadius - pistonPosition;
  pistonVelocity = der(pistonDisplacement);
  pistonAcceleration = der(pistonVelocity);
end CrankSliderKinematics;
