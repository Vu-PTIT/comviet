use super::{
    error::ApiError,
    session::{self, Session},
};
use crate::{
    AppState, db,
    domain::{Draft, Meal},
    services,
};
use axum::{
    Extension, Json, Router,
    extract::{Path, State, rejection::JsonRejection},
    http::StatusCode,
    middleware,
    response::{IntoResponse, Response},
    routing::get,
};

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/api/draft", get(get_draft).put(put_draft))
        .route("/api/meals", get(list_meals).post(save_meal))
        .route("/api/meals/{id}", get(meal))
        .route_layer(middleware::from_fn_with_state(
            state.clone(),
            session::attach,
        ))
        .route(
            "/api/catalog",
            get(|State(s): State<AppState>| async move { Json(&s.catalog.dishes).into_response() }),
        )
        .route(
            "/api/presets",
            get(
                |State(s): State<AppState>| async move { Json(&s.catalog.presets).into_response() },
            ),
        )
        .route(
            "/health",
            get(|| async { Json(serde_json::json!({"status": "ok"})) }),
        )
        .with_state(state)
}

fn malformed(_: JsonRejection) -> ApiError {
    ApiError(
        StatusCode::UNPROCESSABLE_ENTITY,
        "Dữ liệu mâm không hợp lệ.",
    )
}

fn validated_json(state: &AppState, meal: &Meal) -> Result<String, ApiError> {
    services::validate(meal, &state.catalog)
        .map_err(|msg| ApiError(StatusCode::UNPROCESSABLE_ENTITY, msg))?;
    Ok(serde_json::to_string(meal)?)
}

async fn get_draft(
    State(state): State<AppState>,
    Extension(Session(sid)): Extension<Session>,
) -> Result<Json<Draft>, ApiError> {
    Ok(Json(db::get_draft(&state.db, &sid).await?))
}

async fn put_draft(
    State(state): State<AppState>,
    Extension(Session(sid)): Extension<Session>,
    body: Result<Json<Draft>, JsonRejection>,
) -> Result<Response, ApiError> {
    let Json(mut draft) = body.map_err(malformed)?;
    let meal = draft.meal.as_ref().ok_or(ApiError(
        StatusCode::UNPROCESSABLE_ENTITY,
        "Thiếu bản nháp.",
    ))?;
    let json = validated_json(&state, meal)?;
    match db::save_draft(&state.db, &sid, draft.version, json).await? {
        Some(version) => {
            draft.version = version;
            Ok(Json(draft).into_response())
        }
        None => {
            let latest = db::get_draft(&state.db, &sid).await?;
            Ok((StatusCode::CONFLICT, Json(latest)).into_response())
        }
    }
}

async fn list_meals(
    State(state): State<AppState>,
    Extension(Session(sid)): Extension<Session>,
) -> Result<Json<Vec<Meal>>, ApiError> {
    Ok(Json(db::meals(&state.db, &sid).await?))
}

async fn save_meal(
    State(state): State<AppState>,
    session: Extension<Session>,
    body: Result<Json<Meal>, JsonRejection>,
) -> Result<Json<Meal>, ApiError> {
    let Json(data) = body.map_err(malformed)?;
    let json = validated_json(&state, &data)?;
    db::save_meal(&state.db, &session.0.0, &data.id, json).await?;
    meal(State(state), session, Path(data.id)).await
}

async fn meal(
    State(state): State<AppState>,
    Extension(Session(sid)): Extension<Session>,
    Path(id): Path<String>,
) -> Result<Json<Meal>, ApiError> {
    let data = db::get_meal(&state.db, &sid, &id)
        .await?
        .ok_or(ApiError(StatusCode::NOT_FOUND, "Không tìm thấy mâm."))?;
    Ok(Json(data))
}
