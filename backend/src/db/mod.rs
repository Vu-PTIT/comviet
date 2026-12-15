use crate::domain::{Catalog, Draft, Meal};
use serde_json::Value;
use sqlx::{
    SqlitePool,
    migrate::Migrator,
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
};
use std::{path::Path, str::FromStr, time::Duration};

type InitResult<T> = Result<T, Box<dyn std::error::Error>>;

pub async fn connect(url: &str) -> InitResult<SqlitePool> {
    let options = SqliteConnectOptions::from_str(url)?
        .create_if_missing(true)
        .foreign_keys(true)
        .busy_timeout(Duration::from_secs(5));
    let pool = SqlitePoolOptions::new()
        .max_connections(if url.contains(":memory:") { 1 } else { 4 })
        .connect_with(options)
        .await?;
    Migrator::new(Path::new("migrations"))
        .await?
        .run(&pool)
        .await?;
    Ok(pool)
}

pub async fn load_catalog(pool: &SqlitePool) -> InitResult<Catalog> {
    let mut tx = pool.begin().await?;
    // Replace both tables' worth of seed data in a single transaction.
    // User-created meals and drafts never enter this table.
    sqlx::query("DELETE FROM catalog").execute(&mut *tx).await?;
    for (kind, path) in [
        ("dish", "seeds/dishes.json"),
        ("preset", "seeds/presets.json"),
    ] {
        let items: Vec<Value> = serde_json::from_slice(&std::fs::read(path)?)?;
        for item in items {
            let id = item["id"].as_i64().ok_or("Missing catalog id")?;
            sqlx::query("INSERT INTO catalog (kind, id, body) VALUES (?, ?, ?)")
                .bind(kind)
                .bind(id)
                .bind(item.to_string())
                .execute(&mut *tx)
                .await?;
        }
    }
    let mut catalog = Catalog {
        dishes: vec![],
        presets: vec![],
    };
    let rows =
        sqlx::query_as::<_, (String, String)>("SELECT kind,body FROM catalog ORDER BY kind,id")
            .fetch_all(&mut *tx)
            .await?;
    for (kind, body) in rows {
        if kind == "dish" {
            catalog.dishes.push(serde_json::from_str(&body)?);
        } else {
            catalog.presets.push(serde_json::from_str(&body)?);
        }
    }
    for preset in &catalog.presets {
        for dish in &preset.dishes {
            if catalog.dish(*dish).is_none() {
                return Err(format!("Unknown dish {dish} in {}", preset.name).into());
            }
        }
    }
    tx.commit().await?;
    Ok(catalog)
}

pub async fn find_session(pool: &SqlitePool, id: &str) -> sqlx::Result<Option<String>> {
    sqlx::query_scalar("SELECT id FROM sessions WHERE id=?")
        .bind(id)
        .fetch_optional(pool)
        .await
}

pub async fn new_session(pool: &SqlitePool) -> sqlx::Result<String> {
    let id = uuid::Uuid::new_v4().to_string();
    sqlx::query("INSERT INTO sessions (id) VALUES (?)")
        .bind(&id)
        .execute(pool)
        .await?;
    Ok(id)
}

fn parse_meal(json: &str) -> sqlx::Result<Meal> {
    serde_json::from_str(json).map_err(|e| sqlx::Error::Decode(Box::new(e)))
}

pub async fn get_draft(pool: &SqlitePool, session: &str) -> sqlx::Result<Draft> {
    let (version, json) = sqlx::query_as::<_, (i64, Option<String>)>(
        "SELECT version, draft FROM sessions WHERE id=?",
    )
    .bind(session)
    .fetch_one(pool)
    .await?;
    Ok(Draft {
        version,
        meal: json.as_deref().map(parse_meal).transpose()?,
    })
}

pub async fn save_draft(
    pool: &SqlitePool,
    session: &str,
    version: i64,
    body: String,
) -> sqlx::Result<Option<i64>> {
    sqlx::query_scalar(
        "UPDATE sessions SET version=version+1, draft=? WHERE id=? AND version=? RETURNING version",
    )
    .bind(body)
    .bind(session)
    .bind(version)
    .fetch_optional(pool)
    .await
}

pub async fn meals(pool: &SqlitePool, session: &str) -> sqlx::Result<Vec<Meal>> {
    sqlx::query_scalar::<_, String>("SELECT body FROM meals WHERE session_id=? ORDER BY rowid DESC")
        .bind(session)
        .fetch_all(pool)
        .await?
        .iter()
        .map(|json| parse_meal(json))
        .collect()
}

pub async fn get_meal(pool: &SqlitePool, session: &str, id: &str) -> sqlx::Result<Option<Meal>> {
    sqlx::query_scalar::<_, String>("SELECT body FROM meals WHERE session_id=? AND meal_id=?")
        .bind(session)
        .bind(id)
        .fetch_optional(pool)
        .await?
        .as_deref()
        .map(parse_meal)
        .transpose()
}

pub async fn save_meal(
    pool: &SqlitePool,
    session: &str,
    id: &str,
    body: String,
) -> sqlx::Result<()> {
    sqlx::query("INSERT INTO meals (session_id, meal_id, body) VALUES (?, ?, ?) ON CONFLICT (session_id, meal_id) DO NOTHING")
        .bind(session).bind(id).bind(body).execute(pool).await?;
    Ok(())
}
