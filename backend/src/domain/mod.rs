use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

#[derive(Debug, Serialize, Deserialize)]
pub struct Dish {
    pub id: u32,
    pub pickable: bool,
    #[serde(flatten)]
    pub details: Map<String, Value>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Preset {
    pub id: u32,
    pub name: String,
    pub dishes: Vec<u32>,
}

pub struct Catalog {
    pub dishes: Vec<Dish>,
    pub presets: Vec<Preset>,
}

impl Catalog {
    pub fn dish(&self, id: u32) -> Option<&Dish> {
        self.dishes.iter().find(|dish| dish.id == id)
    }
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Tray {
    Metal,
    Bamboo,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Seasoning {
    Oil,
    Onion,
    Chili,
}

#[derive(Serialize, Deserialize)]
pub struct Topping {
    pub kind: Seasoning,
    pub x: f64,
    pub z: f64,
}

#[derive(Serialize, Deserialize)]
pub struct Plate {
    pub key: String,
    pub dish: u32,
    pub x: f64,
    pub z: f64,
    pub radius: f64,
    pub rotation: f64,
    pub toppings: Vec<Topping>,
}

#[derive(Serialize, Deserialize)]
pub struct Meal {
    pub id: String,
    pub schema: u32,
    pub tray: Tray,
    pub seats: Vec<Option<u32>>,
    pub plates: Vec<Plate>,
    pub title: String,
    pub message: String,
    pub date: String,
}

#[derive(Serialize, Deserialize)]
pub struct Draft {
    pub version: i64,
    pub meal: Option<Meal>,
}
