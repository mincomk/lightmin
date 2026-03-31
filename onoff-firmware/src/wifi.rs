use embassy_executor::Spawner;
use embassy_net::Stack;
use esp_hal::peripherals::WIFI;
use esp_radio::{
    Controller,
    wifi::{ClientConfig, ModeConfig, WifiController, WifiDevice, WifiMode},
};
use static_cell::StaticCell;

pub async fn init_wifi(
    device: WIFI<'static>,
    spawner: Spawner,
    ssid: &str,
    password: &str,
) -> (WifiController<'static>, Stack<'static>) {
    static RADIO_INIT: StaticCell<Controller<'static>> = StaticCell::new();

    let radio_init =
        RADIO_INIT.init(esp_radio::init().expect("Failed to initialize Wi-Fi/BLE controller"));

    let (mut wifi_controller, interfaces) =
        esp_radio::wifi::new(radio_init, device, Default::default())
            .expect("Failed to initialize Wi-Fi controller");

    wifi_controller.set_mode(WifiMode::Sta).unwrap();

    wifi_controller
        .set_config(&ModeConfig::Client(
            ClientConfig::default()
                .with_ssid(ssid.into())
                .with_password(password.into()),
        ))
        .expect("Failed to set Wi-Fi configuration");

    wifi_controller
        .start_async()
        .await
        .expect("Failed to start Wi-Fi controller");

    defmt::info!("Connecting to Wi-Fi...");

    wifi_controller.connect().unwrap();

    defmt::info!("Connected to Wi-Fi!");

    let net_config = embassy_net::Config::dhcpv4(Default::default());
    static RESOURCES: static_cell::StaticCell<embassy_net::StackResources<10>> =
        static_cell::StaticCell::new();

    let (stack, runner) = embassy_net::new(
        interfaces.sta,
        net_config,
        RESOURCES.init(embassy_net::StackResources::new()),
        1234, // should be random
    );

    defmt::info!("Wi-Fi set.");

    spawner.must_spawn(net_task(runner));
    stack.wait_config_up().await;

    defmt::info!("Network is up!");

    (wifi_controller, stack)
}

#[embassy_executor::task]
async fn net_task(mut runner: embassy_net::Runner<'static, WifiDevice<'static>>) -> ! {
    runner.run().await
}
