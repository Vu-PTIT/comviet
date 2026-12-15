mod db;
mod domain;
mod http;
mod services;

use axum::Router;
use sqlx::SqlitePool;
use std::sync::Arc;
use tower_http::services::ServeDir;

#[derive(Clone)]
struct AppState {
    db: SqlitePool,
    catalog: Arc<domain::Catalog>,
}

/// Run the backend with backend/ as its working directory.
pub async fn app(database: &str) -> Result<Router, Box<dyn std::error::Error>> {
    let db = db::connect(database).await?;
    let catalog = Arc::new(db::load_catalog(&db).await?);
    let state = AppState { db, catalog };
    Ok(http::routes::router(state).fallback_service(ServeDir::new("../frontend/dist")))
}
