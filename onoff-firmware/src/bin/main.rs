#![no_std]
#![no_main]
#![deny(
    clippy::mem_forget,
    reason = "mem::forget is generally not safe to do with esp_hal types, especially those \
    holding buffers for the duration of a data transfer."
)]
#![deny(clippy::large_stack_frames)]

use esp_backtrace as _;
use esp_println as _;

use esp_hal::gpio::{Level, OutputConfig};

use embassy_executor::Spawner;
use embassy_time::{Duration, Timer};
use esp_hal::timer::timg::TimerGroup;
use esp_hal::{clock::CpuClock, gpio::Output};
use onoff_firmware::relay::new_relay;
use onoff_firmware::{http, relay};

extern crate alloc;

// This creates a default app-descriptor required by the esp-idf bootloader.
// For more information see: <https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/app_image_format.html#application-description>
esp_bootloader_esp_idf::esp_app_desc!();

#[allow(
    clippy::large_stack_frames,
    reason = "it's not unusual to allocate larger buffers etc. in main"
)]
#[esp_rtos::main]
async fn main(spawner: Spawner) -> ! {
    let config = esp_hal::Config::default().with_cpu_clock(CpuClock::max());
    let peripherals = esp_hal::init(config);

    esp_alloc::heap_allocator!(#[esp_hal::ram(reclaimed)] size: 98768);

    let timg0 = TimerGroup::new(peripherals.TIMG0);
    esp_rtos::start(timg0.timer0);

    let relay_output = Output::new(peripherals.GPIO0, Level::Low, OutputConfig::default());

    defmt::info!("Hello, world!");

    let (_controller, stack) =
        onoff_firmware::wifi::init_wifi(peripherals.WIFI, spawner, "wlo1", "haskell1234").await;

    defmt::info!("Wi-Fi initialized, starting tasks...");

    let relay_signal = relay::new_relay_signal();
    let relay = new_relay(relay_signal);

    spawner.must_spawn(relay::relay_task(relay_signal, relay_output));
    spawner.must_spawn(http::task(stack, spawner, &relay));

    loop {
        Timer::after(Duration::from_secs(1)).await;
    }
}
