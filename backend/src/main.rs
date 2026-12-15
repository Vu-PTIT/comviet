use std::net::SocketAddr;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let address: SocketAddr = std::env::var("BIND_ADDR")
        .unwrap_or_else(|_| "127.0.0.1:3000".to_owned())
        .parse()?;
    let database =
        std::env::var("DATABASE_URL").unwrap_or_else(|_| "sqlite://comviet.db".to_owned());
    let app = comviet::app(&database).await?;
    let listener = tokio::net::TcpListener::bind(address).await?;
    println!("Mâm Cơm Việt http://{}", listener.local_addr()?);
    axum::serve(listener, app).await?;
    Ok(())
}
