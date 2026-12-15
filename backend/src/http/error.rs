use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};

pub struct ApiError(pub StatusCode, pub &'static str);

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        (self.0, Json(serde_json::json!({"error": self.1}))).into_response()
    }
}

impl From<sqlx::Error> for ApiError {
    fn from(error: sqlx::Error) -> Self {
        eprintln!("SQLite error: {error}");
        Self(
            StatusCode::INTERNAL_SERVER_ERROR,
            "Không thể truy cập dữ liệu mâm.",
        )
    }
}

impl From<serde_json::Error> for ApiError {
    fn from(_: serde_json::Error) -> Self {
        Self(
            StatusCode::UNPROCESSABLE_ENTITY,
            "Dữ liệu mâm không hợp lệ.",
        )
    }
}
