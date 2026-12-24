//! barAngel engineering simulation primitives.
//! Gear and crank-slider equations are original Wonder Core code.
//! The rigid-body drop experiment uses the Rapier 3D physics engine (Apache-2.0).
use serde::Serialize;

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct GearPairInput {
    pub driver_teeth: u32,
    pub driven_teeth: u32,
    pub input_rpm: f64,
    pub input_torque_nm: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct GearPairResult {
    pub ratio: f64,
    pub output_rpm: f64,
    pub ideal_output_torque_nm: f64,
    pub output_direction: &'static str,
    pub ideal_input_power_w: f64,
    pub ideal_output_power_w: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SimulationInputError { InvalidToothCount, InvalidSpeed, InvalidTorque, InvalidGeometry }

impl GearPairInput {
    /// Ideal external spur-gear pair; ignores friction, losses, backlash and tooth deformation.
    pub fn calculate(self) -> Result<GearPairResult, SimulationInputError> {
        if !(8..=200).contains(&self.driver_teeth) || !(8..=300).contains(&self.driven_teeth) {
            return Err(SimulationInputError::InvalidToothCount);
        }
        if !self.input_rpm.is_finite() || self.input_rpm < 0.0 {
            return Err(SimulationInputError::InvalidSpeed);
        }
        if !self.input_torque_nm.is_finite() || self.input_torque_nm < 0.0 {
            return Err(SimulationInputError::InvalidTorque);
        }
        let ratio = self.driven_teeth as f64 / self.driver_teeth as f64;
        let output_rpm = self.input_rpm / ratio;
        let ideal_output_torque_nm = self.input_torque_nm * ratio;
        let omega = self.input_rpm * std::f64::consts::TAU / 60.0;
        let input_power = self.input_torque_nm * omega;
        Ok(GearPairResult {
            ratio,
            output_rpm,
            ideal_output_torque_nm,
            output_direction: "opposite",
            ideal_input_power_w: input_power,
            ideal_output_power_w: ideal_output_torque_nm * (output_rpm * std::f64::consts::TAU / 60.0),
        })
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CrankSliderInput {
    pub crank_radius_m: f64,
    pub connecting_rod_m: f64,
    pub crank_angle_rad: f64,
    pub angular_speed_rad_s: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct CrankSliderState {
    pub piston_position_m: f64,
    pub piston_velocity_m_s: f64,
    pub piston_acceleration_m_s2: f64,
}

impl CrankSliderInput {
    /// Inline slider-crank kinematics with constant crank angular speed.
    /// Position is measured from the crankshaft centre along the cylinder axis.
    pub fn calculate(self) -> Result<CrankSliderState, SimulationInputError> {
        let r = self.crank_radius_m;
        let l = self.connecting_rod_m;
        let theta = self.crank_angle_rad;
        let omega = self.angular_speed_rad_s;
        if ![r, l, theta, omega].iter().all(|v| v.is_finite())
            || r <= 0.0 || l <= r || omega < 0.0 {
            return Err(SimulationInputError::InvalidGeometry);
        }
        let s2 = l*l - r*r*theta.sin().powi(2);
        if s2 <= 0.0 { return Err(SimulationInputError::InvalidGeometry); }
        let s = s2.sqrt();
        let sin = theta.sin();
        let cos = theta.cos();
        let x = r*cos + s;
        let dx_dtheta = -r*sin - (r*r*sin*cos)/s;
        let d2x_dtheta2 = -r*cos
            - (r*r*(cos*cos - sin*sin))/s
            - (r.powi(4)*sin*sin*cos*cos)/s.powi(3);
        Ok(CrankSliderState {
            piston_position_m: x,
            piston_velocity_m_s: dx_dtheta * omega,
            piston_acceleration_m_s2: d2x_dtheta2 * omega*omega,
        })
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub struct DropTestResult {
    pub simulated_time_s: f32,
    pub impact_speed_m_s: f32,
    pub final_height_m: f32,
    pub steps: u32,
}

/// Run a small 3D rigid-body drop experiment using Rapier.
/// This is a teaching simulation, not a certified impact or material-strength solver.
pub fn simulate_rigid_body_drop(height_m: f32, max_steps: u32) -> Result<DropTestResult, SimulationInputError> {
    use rapier3d::prelude::*;
    if !height_m.is_finite() || !(0.5..=20.0).contains(&height_m) {
        return Err(SimulationInputError::InvalidGeometry);
    }
    let mut bodies = RigidBodySet::new();
    let mut colliders = ColliderSet::new();
    colliders.insert(ColliderBuilder::cuboid(5.0, 0.1, 5.0)
        .translation(vector![0.0, -0.1, 0.0]).build());
    let body = RigidBodyBuilder::dynamic()
        .translation(vector![0.0, height_m, 0.0])
        .can_sleep(false)
        .build();
    let handle = bodies.insert(body);
    colliders.insert_with_parent(ColliderBuilder::ball(0.25).restitution(0.05).build(), handle, &mut bodies);

    let gravity = vector![0.0, -9.81, 0.0];
    let mut parameters = IntegrationParameters::default();
    parameters.dt = 1.0 / 120.0;
    let mut pipeline = PhysicsPipeline::new();
    let mut islands = IslandManager::new();
    let mut broad_phase = DefaultBroadPhase::new();
    let mut narrow_phase = NarrowPhase::new();
    let mut impulse_joints = ImpulseJointSet::new();
    let mut multibody_joints = MultibodyJointSet::new();
    let mut ccd = CCDSolver::new();
    let mut elapsed = 0.0;
    let mut steps = 0;
    let mut impact_speed = 0.0;
    for step in 0..max_steps.min(2400) {
        pipeline.step(
            &gravity, &parameters, &mut islands, &mut broad_phase, &mut narrow_phase,
            &mut bodies, &mut colliders, &mut impulse_joints, &mut multibody_joints,
            &mut ccd, None, &(), &(),
        );
        elapsed += parameters.dt;
        steps = step + 1;
        let ball = &bodies[handle];
        let y = ball.translation().y;
        if y <= 0.252 && ball.linvel().y < 0.0 {
            impact_speed = -ball.linvel().y;
            break;
        }
    }
    Ok(DropTestResult {
        simulated_time_s: elapsed,
        impact_speed_m_s: impact_speed,
        final_height_m: bodies[handle].translation().y,
        steps,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn gear_pair_preserves_ideal_power_and_reverses_direction() {
        let result = GearPairInput { driver_teeth: 20, driven_teeth: 40, input_rpm: 1200.0, input_torque_nm: 20.0 }.calculate().unwrap();
        assert!((result.ratio - 2.0).abs() < 1e-9);
        assert!((result.output_rpm - 600.0).abs() < 1e-9);
        assert!((result.ideal_output_torque_nm - 40.0).abs() < 1e-9);
        assert!((result.ideal_input_power_w - result.ideal_output_power_w).abs() < 1e-8);
        assert_eq!(result.output_direction, "opposite");
    }

    #[test]
    fn crank_slider_top_dead_centre_has_expected_position() {
        let state = CrankSliderInput { crank_radius_m: 0.05, connecting_rod_m: 0.20, crank_angle_rad: 0.0, angular_speed_rad_s: 10.0 }.calculate().unwrap();
        assert!((state.piston_position_m - 0.25).abs() < 1e-9);
        assert!(state.piston_velocity_m_s.abs() < 1e-9);
    }

    #[test]
    fn rapier_drop_test_reaches_ground() {
        let result = simulate_rigid_body_drop(3.0, 1000).unwrap();
        assert!(result.steps > 0);
        assert!(result.impact_speed_m_s > 0.0);
        assert!(result.final_height_m <= 0.3);
    }

    #[test]
    fn invalid_gear_and_crank_inputs_are_rejected() {
        assert!(GearPairInput { driver_teeth: 3, driven_teeth: 40, input_rpm: 100.0, input_torque_nm: 2.0 }.calculate().is_err());
        assert!(CrankSliderInput { crank_radius_m: 0.2, connecting_rod_m: 0.1, crank_angle_rad: 0.0, angular_speed_rad_s: 1.0 }.calculate().is_err());
    }
}
