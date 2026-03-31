use embassy_executor::Spawner;
use embassy_net::{Stack, tcp::TcpSocket};
use embassy_sync::{blocking_mutex::raw::CriticalSectionRawMutex, semaphore::{GreedySemaphore, Semaphore, SemaphoreReleaser}};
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
                    if self.relay.state() { "ON" } else { "OFF" }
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

static CONNECTION_SEMAPHORE: GreedySemaphore<CriticalSectionRawMutex> = GreedySemaphore::new(8);

#[embassy_executor::task]
pub async fn task(stack: Stack<'static>, spawner: Spawner, relay: &'static Relay) -> ! {
    loop {
        let permit = CONNECTION_SEMAPHORE.acquire(1).await.unwrap();
        
        if spawner.spawn(accept_connection(stack, relay, permit)).is_err() {
            defmt::error!("Failed to spawn connection acceptor");
        }
    }
}

#[embassy_executor::task(pool_size = 8)]
async fn accept_connection(
    stack: Stack<'static>,
    relay: &'static Relay,
    _permit: SemaphoreReleaser<'static, GreedySemaphore<CriticalSectionRawMutex>>,
) {
    let mut rx_buffer = [0; 1024];
    let mut tx_buffer = [0; 1024];
    let mut socket = TcpSocket::new(stack, &mut rx_buffer, &mut tx_buffer);

    if let Err(e) = socket.accept(80).await {
        defmt::error!("Failed to accept connection: {:?}", e);
        return;
    }

    defmt::info!("Accepted new HTTP connection");

    let mut http_buffer = [0; 2048];

    static CONFIG: picoserve::Config<Duration> = picoserve::Config::new(Timeouts {
        start_read_request: Some(Duration::from_secs(5)),
        persistent_start_read_request: Some(Duration::from_secs(5)),
        read_request: Some(Duration::from_secs(10)),
        write: Some(Duration::from_secs(5)),
    });

    let app = AppProps { relay };
    let app = app.build_app();
    let server = picoserve::Server::new(&app, &CONFIG, &mut http_buffer);
    
    if let Err(e) = server.serve(socket).await {
        defmt::error!("Failed to serve HTTP request: {:?}", e);
    }

    defmt::info!("HTTP connection closed");
}
