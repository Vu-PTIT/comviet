use crate::domain::{Catalog, Meal};
use std::collections::HashSet;

fn valid_key(value: &str) -> bool {
    (1..=96).contains(&value.len())
        && value
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_'))
}

pub fn validate(meal: &Meal, catalog: &Catalog) -> Result<(), &'static str> {
    if meal.schema != 1 || !valid_key(&meal.id) || meal.date.len() > 64 {
        return Err("Thông tin mâm không hợp lệ.");
    }
    if meal.title.chars().count() > 32 || meal.message.chars().count() > 80 {
        return Err("Tên mâm hoặc lời mời quá dài.");
    }
    if !matches!(meal.seats.len(), 2 | 4 | 6)
        || meal
            .seats
            .iter()
            .flatten()
            .any(|id| !catalog.dish(*id).is_some_and(|dish| dish.pickable))
    {
        return Err("Kiểm tra lại số chỗ ngồi và món gắp mời.");
    }
    if meal.plates.len() > 64 {
        return Err("Mâm có quá nhiều đĩa.");
    }
    let mut keys = HashSet::new();
    for plate in &meal.plates {
        if !valid_key(&plate.key) || !keys.insert(&plate.key) || catalog.dish(plate.dish).is_none()
        {
            return Err("Mã món hoặc mã đĩa không hợp lệ.");
        }
        // Keep round-off at the tray edge from rejecting a plate after rotation.
        if !(0.06..=0.30).contains(&plate.radius)
            || !plate.rotation.is_finite()
            || !plate.x.is_finite()
            || !plate.z.is_finite()
            || plate.x.hypot(plate.z) + plate.radius > 1.00001
        {
            return Err("Đĩa vượt khỏi mâm hoặc có kích thước không hợp lệ.");
        }
        if plate.toppings.len() > 80
            || plate
                .toppings
                .iter()
                .any(|t| !t.x.is_finite() || !t.z.is_finite() || t.x.hypot(t.z) > 1.00001)
        {
            return Err("Lượng hoặc vị trí gia vị không hợp lệ.");
        }
    }
    Ok(())
}
