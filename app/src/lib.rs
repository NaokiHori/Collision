mod myvec;
mod random;
mod simulator;

use std::cell::{Ref, RefCell};
use std::rc::Rc;

pub struct Collision {
    simulator: crate::simulator::Simulator,
    positions: Vec<f32>,
    temperatures: Vec<f32>,
}

impl Collision {
    pub fn new(width: f64, height: f64, nitems: usize, rate: f64, seed: f64) -> Collision {
        let lengths: [f64; crate::simulator::NDIMS] = [width, height];
        let simulator = crate::simulator::Simulator::new(rate, lengths, nitems, seed);
        let positions = vec![0f32; nitems * crate::simulator::NDIMS];
        let temperatures = vec![0f32; nitems];
        Collision {
            simulator,
            positions,
            temperatures,
        }
    }

    pub fn get_positions(&self) -> *const f32 {
        self.positions.as_ptr()
    }

    pub fn get_temperatures(&self) -> *const f32 {
        self.temperatures.as_ptr()
    }

    pub fn get_radius() -> f64 {
        simulator::get_radius()
    }

    pub fn update(&mut self) {
        use crate::simulator::Particle;
        self.simulator.integrate();
        let particles: &[Rc<RefCell<Particle>>] = self.simulator.get_particles();
        let positions: &mut [f32] = &mut self.positions;
        let temperatures: &mut [f32] = &mut self.temperatures;
        for (index, particle) in particles.iter().enumerate() {
            let particle: Ref<Particle> = particle.borrow();
            positions[2 * index] = particle.pos[0] as f32;
            positions[2 * index + 1] = particle.pos[1] as f32;
            temperatures[index] = particle.val as f32;
        }
    }
}

#[unsafe(no_mangle)]
pub extern "C" fn collision_new(
    width: f64,
    height: f64,
    nitems: usize,
    rate: f64,
    seed: f64,
) -> *mut Collision {
    let collision = Collision::new(width, height, nitems, rate, seed);
    Box::into_raw(Box::new(collision))
}

#[unsafe(no_mangle)]
/// # Safety
///
/// `collision` must be a valid, non-null pointer to a properly initialized `Collision` instance,
/// and must satisfy Rust's aliasing rules.
pub unsafe extern "C" fn collision_get_positions(collision: *mut Collision) -> *const f32 {
    let collision = unsafe { &mut *collision };
    collision.get_positions()
}

#[unsafe(no_mangle)]
/// # Safety
///
/// `collision` must be a valid, non-null pointer to a properly initialized `Collision` instance,
/// and must satisfy Rust's aliasing rules.
pub unsafe extern "C" fn collision_get_temperatures(collision: *mut Collision) -> *const f32 {
    let collision = unsafe { &mut *collision };
    collision.get_temperatures()
}

#[unsafe(no_mangle)]
pub extern "C" fn collision_get_radius() -> f64 {
    Collision::get_radius()
}

#[unsafe(no_mangle)]
/// # Safety
///
/// `collision` must be a valid, non-null pointer to a properly initialized `Collision` instance,
/// and must satisfy Rust's aliasing rules.
pub unsafe extern "C" fn collision_update(collision: *mut Collision) {
    let collision = unsafe { &mut *collision };
    collision.update()
}

#[unsafe(no_mangle)]
/// # Safety
///
/// `collision` must be either null or a valid pointer previously obtained via `collision_new`
/// for a `Collision` instance.
///
/// This function takes ownership of the pointer and frees its memory. The caller must ensure
/// that the pointer is never used again after this call.
pub unsafe extern "C" fn collision_destroy(collision: *mut Collision) {
    if !collision.is_null() {
        drop(unsafe { Box::from_raw(collision) });
    }
}
