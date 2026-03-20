use core::sync::atomic::{AtomicBool, Ordering};

use embassy_sync::{blocking_mutex::raw::CriticalSectionRawMutex, signal::Signal};
use esp_hal::gpio::Output;
use static_cell::StaticCell;

pub type RelaySignal = &'static Signal<CriticalSectionRawMutex, bool>;

pub struct Relay {
    signal: RelaySignal,
    state: &'static AtomicBool,
}

impl Relay {
    pub fn new(signal: RelaySignal) -> Self {
        static STATE: AtomicBool = AtomicBool::new(false);
        let state = &STATE;

        Self { signal, state }
    }

    pub fn signal(&self, value: bool) {
        self.state.store(value, Ordering::SeqCst);
        self.signal.signal(value);
    }

    pub fn state(&self) -> bool {
        self.state.load(Ordering::SeqCst)
    }
}

pub fn new_relay_signal() -> RelaySignal {
    static RELAY_SIGNAL: Signal<CriticalSectionRawMutex, bool> = Signal::new();
    &RELAY_SIGNAL
}

pub fn new_relay(relay_signal: RelaySignal) -> &'static Relay {
    static RELAY: StaticCell<Relay> = StaticCell::new();
    RELAY.init(Relay::new(relay_signal))
}

#[embassy_executor::task]
pub async fn relay_task(relay_signal: RelaySignal, mut output: Output<'static>) -> ! {
    loop {
        let value = relay_signal.wait().await;
        defmt::info!("Relay signal received, setting relay to {}", value);

        if value {
            output.set_high();
        } else {
            output.set_low();
        }
    }
}
