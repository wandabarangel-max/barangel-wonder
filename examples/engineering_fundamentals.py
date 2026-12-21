"""barAngel Engineering Lab — starter calculations.
Run inside the lab environment: python examples/engineering_fundamentals.py
All examples are educational calculations; verify units and assumptions for real designs.
"""
from math import pi


def torque(force_newton: float, radius_m: float) -> float:
    """Torque for a perpendicular force, N·m."""
    return force_newton * radius_m


def kinetic_energy(mass_kg: float, speed_m_s: float) -> float:
    """Translational kinetic energy, joules."""
    return 0.5 * mass_kg * speed_m_s**2


def electrical_power(voltage_v: float, current_a: float) -> float:
    """DC electrical power, watts."""
    return voltage_v * current_a


def hydraulic_power(pressure_pa: float, flow_m3_s: float) -> float:
    """Ideal hydraulic power before efficiency losses, watts."""
    return pressure_pa * flow_m3_s


def circular_area(diameter_m: float) -> float:
    """Cross-sectional area of a circle, square metres."""
    return pi * diameter_m**2 / 4


if __name__ == "__main__":
    print("barAngel Engineering Lab · Starter Calculations")
    print(f"Torque: {torque(120, 0.25):.2f} N·m")
    print(f"Kinetic energy: {kinetic_energy(900, 20):.2f} J")
    print(f"Electrical power: {electrical_power(12, 8):.2f} W")
    print(f"Ideal hydraulic power: {hydraulic_power(150000, 0.0002):.2f} W")
    print(f"Area of 20 mm diameter circle: {circular_area(0.02):.6f} m²")
