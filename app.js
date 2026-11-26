import React, { useEffect, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  ActivityIndicator, StyleSheet, StatusBar, Platform,
} from "react-native";
import {
  collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp,
} from "firebase/firestore";
import { db } from "./src/firebase";
import { searchCity, getWeather, describeWeather } from "./src/api";

export default function App() {
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selected, setSelected] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Firebase: listen to saved cities in real time
  useEffect(() => {
    const q = query(collection(db, "favorites"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snap) => setFavorites(snap.docs.map((d) => ({ docId: d.id, ...d.data() }))),
      (e) => setError("Firebase error: " + e.message)
    );
    return unsubscribe;
  }, []);

  // REST API: search cities
  const handleSearch = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");
    try {
      const found = await searchCity(text.trim());
      setResults(found);
      if (found.length === 0) setError("No cities found.");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // REST API: load weather for a city
  const showWeather = async (city) => {
    setSelected(city);
    setWeather(null);
    setLoading(true);
    setError("");
    try {
      setWeather(await getWeather(city.latitude, city.longitude));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Firebase: save a city
  const saveCity = async (city) => {
    if (favorites.some((f) => f.cityId === city.id)) {
      setError("City already saved.");
      return;
    }
    try {
      await addDoc(collection(db, "favorites"), {
        cityId: city.id, name: city.name, region: city.region,
        country: city.country, latitude: city.latitude, longitude: city.longitude,
        createdAt: serverTimestamp(),
      });
      setError("");
    } catch (e) {
      setError("Could not save: " + e.message);
    }
  };

  // Firebase: remove a saved city
  const removeCity = async (docId) => {
    try {
      await deleteDoc(doc(db, "favorites", docId));
    } catch (e) {
      setError("Could not delete: " + e.message);
    }
  };

  const label = (c) => [c.name, c.region, c.country].filter(Boolean).join(", ");

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.title}>Weather Tracker</Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Search a city"
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.button} onPress={handleSearch}>
          <Text style={styles.buttonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator style={{ marginVertical: 8 }} />}
      {!!error && <Text style={styles.error}>{error}</Text>}

      {selected && weather && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{label(selected)}</Text>
          <Text style={styles.temp}>{Math.round(weather.temperature_2m)}°C</Text>
          <Text>{describeWeather(weather.weather_code)}</Text>
          <Text>Humidity: {weather.relative_humidity_2m}%  |  Wind: {weather.wind_speed_10m} km/h</Text>
        </View>
      )}

      {results.length > 0 && (
        <>
          <Text style={styles.section}>Search results</Text>
          <FlatList
            data={results}
            keyExtractor={(i) => i.id}
            style={styles.list}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => showWeather(item)}>
                  <Text>{label(item)}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => saveCity(item)}>
                  <Text style={styles.link}>Save</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </>
      )}

      <Text style={styles.section}>Saved cities</Text>
      <FlatList
        data={favorites}
        keyExtractor={(i) => i.docId}
        style={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No saved cities yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => showWeather({ ...item, id: item.cityId })}
            >
              <Text>{label(item)}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeCity(item.docId)}>
              <Text style={[styles.link, { color: "#c0392b" }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: "#f5f7fa", paddingHorizontal: 16,
    paddingTop: Platform.OS === "android" ? (StatusBar.currentHeight || 24) + 8 : 56,
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 12 },
  row: { flexDirection: "row", marginBottom: 8 },
  input: {
    flex: 1, backgroundColor: "#fff", borderWidth: 1, borderColor: "#d0d7de",
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
  },
  button: {
    backgroundColor: "#1a73e8", borderRadius: 8, marginLeft: 8,
    paddingHorizontal: 16, justifyContent: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  error: { color: "#c0392b", marginVertical: 6 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginVertical: 8 },
  cardTitle: { fontSize: 16, fontWeight: "600" },
  temp: { fontSize: 36, fontWeight: "700", marginVertical: 4 },
  section: { fontSize: 16, fontWeight: "600", marginTop: 12, marginBottom: 4 },
  list: { flexGrow: 0, maxHeight: 200 },
  item: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff",
    padding: 12, borderRadius: 8, marginBottom: 6,
  },
  link: { color: "#1a73e8", fontWeight: "600", marginLeft: 12 },
  empty: { color: "#888", marginTop: 4 },
});
