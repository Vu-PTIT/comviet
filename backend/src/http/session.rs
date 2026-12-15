use super::error::ApiError;
use crate::{AppState, db};
use axum::{
    extract::{Request, State},
    http::{HeaderValue, header},
    middleware::Next,
    response::Response,
};

#[derive(Clone)]
pub struct Session(pub String);

pub async fn attach(
    State(state): State<AppState>,
    mut request: Request,
    next: Next,
) -> Result<Response, ApiError> {
    let cookie = request
        .headers()
        .get(header::COOKIE)
        .and_then(|h| h.to_str().ok())
        .and_then(|all| {
            all.split(';')
                .find_map(|part| part.trim().strip_prefix("comviet_session="))
        });
    let existing = match cookie {
        Some(id) => db::find_session(&state.db, id).await?,
        None => None,
    };
    let mut new_cookie = None;
    let id = match existing {
        Some(id) => id,
        None => {
            let id = db::new_session(&state.db).await?;
            new_cookie = Some(
                HeaderValue::from_str(&format!(
                    "comviet_session={id}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=31536000"
                ))
                .expect("valid session UUID"),
            );
            id
        }
    };
    request.extensions_mut().insert(Session(id));
    let mut response = next.run(request).await;
    response.headers_mut().insert(
        header::CACHE_CONTROL,
        HeaderValue::from_static("private, no-store"),
    );
    if let Some(cookie) = new_cookie {
        response.headers_mut().insert(header::SET_COOKIE, cookie);
    }
    Ok(response)
}
