use serde_json::{json, Value as V};
use std::cell::RefCell;
thread_local! {static BUF:RefCell<Vec<u8>>=RefCell::new(Vec::new());}
#[no_mangle]
pub extern "C" fn reserve(n: usize) -> *mut u8 {
    BUF.with(|b| {
        let mut v = b.borrow_mut();
        v.resize(n, 0);
        v.as_mut_ptr()
    })
}
#[no_mangle]
pub extern "C" fn forecast(f: bool) -> usize {
    BUF.with(|b| {
        let mut v = b.borrow_mut();
        let data = serde_json::from_slice(&v)
            .ok()
            .and_then(|x: V| model(&x, f));
        *v = serde_json::to_vec(&data).unwrap();
        v.len()
    })
}
fn sky(code: &V, day: bool, chance: &V) -> V {
    let (label, icon) = match code.as_i64() {
        Some(0) => {
            if day {
                ("Sunny", "sun")
            } else {
                ("Clear night", "moon")
            }
        }
        Some(1 | 2) => ("Partly cloudy", if day { "part" } else { "night" }),
        Some(3) => ("Cloudy", "cloud"),
        Some(45 | 48) => ("Fog", "fog"),
        Some(56 | 57) => ("Freezing drizzle", "rain"),
        Some(66 | 67) => ("Freezing rain", "rain"),
        Some(51..=55) => ("Drizzle", "rain"),
        Some(61..=65) => ("Rain", "rain"),
        Some(68 | 69) => ("Sleet", "snow"),
        Some(71..=77 | 85 | 86) => ("Snow", "snow"),
        Some(80..=82) => ("Showers", "rain"),
        Some(95..=99) => ("Thunderstorms", "storm"),
        _ => ("Unavailable", "unknown"),
    };
    // WMO intensity, independent of the probability of precipitation.
    let amount = match code.as_i64() {
        Some(51 | 56 | 61 | 66 | 68 | 71 | 77 | 80 | 85) => 1,
        Some(55 | 57 | 65 | 67 | 75 | 82 | 86) => 3,
        _ => 2,
    };
    // Keep intensity for color and animation. Only the rain glyph count uses probability.
    let marks = match (icon, chance.as_f64()) {
        ("rain", Some(p)) if p >= 80. => 3,
        ("rain", Some(p)) if p >= 50. => amount.max(2),
        _ => amount,
    };
    json!([label, icon, amount, marks])
}
fn model(x: &V, f: bool) -> Option<V> {
    let c = &x["current"];
    let h = &x["hourly"];
    let d = &x["daily"];
    let now = c["time"].as_str()?;
    let temp = |v: &V| {
        v.as_f64()
            .map(|n| if f { n * 1.8 + 32. } else { n })
            .map(|n| n.round() as i32)
    };
    // Open-Meteo's default wind unit is km/h, including older cached forecasts.
    let mps = |value: &V| value.as_f64().map(|speed| speed / 3.6);
    let mut days = vec![];
    let mut hours = vec![];
    for (i, t) in h["time"].as_array()?.iter().enumerate() {
        let t = t.as_str()?;
        hours.push(json!({
            "precipMm":h["precipitation"][i].as_f64().filter(|mm| *mm >= 0.),
            "direction":h["wind_direction_10m"][i],"gusts":mps(&h["wind_gusts_10m"][i]),
            "pressure":h["pressure_msl"][i],"clouds":h["cloud_cover"][i],
            "humidity":h["relative_humidity_2m"][i],"time":t,"feels":temp(&h["apparent_temperature"][i]),"daylight":h["is_day"][i],"wind":mps(&h["wind_speed_10m"][i]),"temp":temp(&h["temperature_2m"][i]),"sky":sky(&h["weather_code"][i],h["is_day"][i]==1,&h["precipitation_probability"][i]),"rain":h["precipitation_probability"][i]}));
    }
    let start = hours
        .iter()
        .rposition(|v| v["time"].as_str().unwrap() <= now)?;
    for (i, t) in d["time"].as_array()?.iter().enumerate() {
        let t = t.as_str()?;
        days.push(json!({"date":t,"max":temp(&d["temperature_2m_max"][i])?,"min":temp(&d["temperature_2m_min"][i])?,"rain":d["precipitation_probability_max"][i],"sky":sky(&d["weather_code"][i],true,&d["precipitation_probability_max"][i]),"rise":d["sunrise"][i],"set":d["sunset"][i],"uv":d["uv_index_max"][i]}));
    }
    if x["provider"] == "accu" {
        if days.len() != 5 || hours.len() < start + 12 {
            return None;
        }
    } else if days.len() != 7 || hours.len() < start + 24 {
        return None;
    }
    Some(json!({
        "time":now, "day":c["is_day"]==1, "temp":temp(&c["temperature_2m"])?,
        "feels":temp(&c["apparent_temperature"]), "sky":sky(&c["weather_code"],c["is_day"]==1,&h["precipitation_probability"][start]),
        "humidity":c["relative_humidity_2m"], "wind":mps(&c["wind_speed_10m"]),
        "gusts":mps(&c["wind_gusts_10m"]), "direction":c["wind_direction_10m"],
        "pressure":c["pressure_msl"], "clouds":c["cloud_cover"],
        "days":days, "hours":hours, "start":start
    }))
}
