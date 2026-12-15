use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, header},
};
use serde_json::{Value, json};
use tower::ServiceExt;

fn meal() -> Value {
    json!({
        "schema":1, "id":"mam-1", "tray":"metal", "date":"2026-12-14T00:00:00Z",
        "seats":[1,null,null,null], "title":"Cơm nhà", "message":"Mời cả nhà!",
        "plates":[{"key":"plate-1","dish":1,"radius":0.275,"rotation":0.1,"x":0.0,"z":0.0,
            "toppings":[{"kind":"chili","x":0.1,"z":-0.1}]}]
    })
}

async fn call(
    app: &Router,
    method: &str,
    url: &str,
    cookie: &str,
    json: Value,
    expected: u16,
) -> (String, Value) {
    let request = Request::builder()
        .method(method)
        .uri(url)
        .header(header::COOKIE, cookie)
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(json.to_string()))
        .unwrap();
    let response = app.clone().oneshot(request).await.unwrap();
    let status = response.status();
    let session = response
        .headers()
        .get(header::SET_COOKIE)
        .map(|h| h.to_str().unwrap().split(';').next().unwrap().to_owned())
        .unwrap_or_default();
    let body = to_bytes(response.into_body(), 1 << 20).await.unwrap();
    assert_eq!(status, expected, "{method} {url} returned {body:?}");
    (session, serde_json::from_slice(&body).unwrap())
}

#[tokio::test]
async fn seeds_and_public_endpoints() {
    let app = comviet::app("sqlite::memory:").await.unwrap();
    let (cookie, catalog) = call(&app, "GET", "/api/catalog", "", Value::Null, 200).await;
    assert_eq!(catalog.as_array().unwrap().len(), 40);
    assert!(cookie.is_empty());
    let (_, presets) = call(&app, "GET", "/api/presets", "", Value::Null, 200).await;
    assert_eq!(presets.as_array().unwrap().len(), 9);
    call(&app, "GET", "/health", "", Value::Null, 200).await;
}

#[tokio::test]
async fn draft_is_versioned_and_scoped() {
    let app = comviet::app("sqlite::memory:").await.unwrap();
    let (cookie, empty) = call(&app, "GET", "/api/draft", "", Value::Null, 200).await;
    assert_eq!(empty, json!({"meal":null,"version":0}));
    let draft = json!({"meal":meal(),"version":0});
    let (_, saved) = call(&app, "PUT", "/api/draft", &cookie, draft.clone(), 200).await;
    assert_eq!(saved["version"], 1);
    let (_, current) = call(&app, "PUT", "/api/draft", &cookie, draft, 409).await;
    assert_eq!(current, saved);
    let (_, other) = call(&app, "GET", "/api/draft", "", Value::Null, 200).await;
    assert_eq!(other, empty);
}

#[tokio::test]
async fn completed_meals_survive_restart_and_retry() {
    let path = format!("target/{}.sqlite", uuid::Uuid::new_v4());
    let url = format!("sqlite://{path}");
    let app = comviet::app(&url).await.unwrap();
    let (cookie, saved) = call(&app, "POST", "/api/meals", "", meal(), 200).await;
    assert_eq!(saved, meal());
    drop(app);

    let restarted = comviet::app(&url).await.unwrap();
    let mut retry = meal();
    retry["title"] = json!("Edited");
    let (_, duplicate) = call(&restarted, "POST", "/api/meals", &cookie, retry, 200).await;
    assert_eq!(duplicate, saved);
    let (_, list) = call(&restarted, "GET", "/api/meals", &cookie, Value::Null, 200).await;
    assert_eq!(list, json!([saved]));
    call(
        &restarted,
        "GET",
        "/api/meals/mam-1",
        &cookie,
        Value::Null,
        200,
    )
    .await;
    call(&restarted, "GET", "/api/meals/mam-1", "", Value::Null, 404).await;
    drop(restarted);
    let _ = std::fs::remove_file(path);
}

#[tokio::test]
async fn invalid_state_rejected_before_writing() {
    let app = comviet::app("sqlite::memory:").await.unwrap();
    let (cookie, _) = call(&app, "GET", "/api/draft", "", Value::Null, 200).await;
    for (path, bad) in [
        ("/seats", json!([null])),
        ("/plates/0/dish", json!(9999)),
        ("/plates/0/x", json!(1.0)),
        ("/plates/0/toppings/0/x", json!(1.2)),
        ("/message", json!("á".repeat(81))),
    ] {
        let mut data = meal();
        *data.pointer_mut(path).unwrap() = bad;
        call(&app, "POST", "/api/meals", &cookie, data, 422).await;
    }
    let (_, list) = call(&app, "GET", "/api/meals", &cookie, Value::Null, 200).await;
    assert_eq!(list, json!([]));
}
