use embassy_net::{Stack, tcp::TcpSocket};
use embassy_time::Duration;
use picoserve::{
    AppBuilder, Timeouts,
    routing::{get, post},
};

use crate::relay::Relay;

struct AppProps {
    relay: &'static Relay,
}

impl AppBuilder for AppProps {
    type PathRouter = impl picoserve::routing::PathRouter;

    fn build_app(self) -> picoserve::Router<Self::PathRouter> {
        picoserve::Router::new()
            .route(
                "/",
                get(async || {
                    let state = if self.relay.state() { "ON" } else { "OFF" };
                    state
                }),
            )
            .route(
                "/on",
                post(async || {
                    self.relay.signal(true);
                }),
            )
            .route(
                "/off",
                post(async || {
                    self.relay.signal(false);
                }),
            )
    }
}

#[embassy_executor::task]
pub async fn task(stack: Stack<'static>, relay: &'static Relay) -> ! {
    let mut rx_buffer = [0; 1024];
    let mut tx_buffer = [0; 1024];
    let mut http_buffer = [0; 2048];

    loop {
        let mut socket = TcpSocket::new(stack, &mut rx_buffer, &mut tx_buffer);

        if let Err(e) = socket.accept(80).await {
            defmt::error!("Failed to accept connection: {:?}", e);
            continue;
        }

        static CONFIG: picoserve::Config<Duration> = picoserve::Config::new(Timeouts {
            start_read_request: None,
            persistent_start_read_request: None,
            read_request: None,
            write: None,
        });

        let app = AppProps { relay };
        let app = app.build_app();
        let server = picoserve::Server::new(&app, &CONFIG, &mut http_buffer);
        if let Err(e) = server.serve(socket).await {
            defmt::error!("Failed to serve HTTP request: {:?}", e);
        }
    }
}
