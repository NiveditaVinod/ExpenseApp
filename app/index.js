import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { calculateShare } from "../utils/calculateShare";

export default function HomeScreen() {
  const [items, setItems] = useState([]);
  const [food, setFood] = useState("");
  const [price, setPrice] = useState("");
  const [people, setPeople] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const saved = await AsyncStorage.getItem("expenses");
        if (saved) setItems(JSON.parse(saved));
      } catch (error) {
        console.log("Error loading data:", error);
      }
    };
    loadData();
  }, []);

  const addItem = async () => {
    if (!food || !price || !people) return;

    const newItem = {
      name: food,
      price: parseFloat(price),
      people: people.split(",").map((p) => p.trim()),
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);
    setFood("");
    setPrice("");
    setPeople("");

    try {
      await AsyncStorage.setItem("expenses", JSON.stringify(updatedItems));
    } catch (error) {
      console.log("Error saving expenses:", error);
    }
  };

  const calculate = () => {
    const totals = calculateShare(items);
    setResult(totals);
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price, 0);

  const clearAll = async () => {
    try {
      await AsyncStorage.removeItem("expenses");
      setItems([]);
      setResult(null);
    } catch (error) {
      console.log("Error clearing data:", error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>🍽️ Expense Splitter</Text>

      <TextInput
        style={styles.input}
        placeholder="Food name"
        value={food}
        onChangeText={setFood}
      />
      <TextInput
        style={styles.input}
        placeholder="Price (₹)"
        keyboardType="numeric"
        value={price}
        onChangeText={setPrice}
      />
      <TextInput
        style={styles.input}
        placeholder="People (comma separated)"
        value={people}
        onChangeText={setPeople}
      />

      <Button title="Add Item" onPress={addItem} />

      {items.length > 0 && (
        <>
          <Text style={styles.subheader}>Items:</Text>
          {items.map((item, index) => (
            <Text key={index}>
              {item.name} - ₹{item.price} ({item.people.join(", ")})
            </Text>
          ))}
        </>
      )}

      <View style={{ marginVertical: 10 }}>
        <Button title="Calculate Split" onPress={calculate} />
      </View>

      {result && (
        <>
          <Text style={styles.subheader}>Final Split:</Text>
          {Object.entries(result).map(([person, amount]) => (
            <Text key={person}>
              {person}: ₹{amount.toFixed(2)}
            </Text>
          ))}
          <Text style={styles.subheader}>Summary:</Text>
          <Text>Total Amount: ₹{totalAmount.toFixed(2)}</Text>
          <Text>Total Items: {items.length}</Text>
        </>
      )}

      <View style={{ marginTop: 20 }}>
        <Button color="red" title="Clear All Data" onPress={clearAll} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, marginTop: 40 },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  subheader: { fontSize: 18, marginTop: 20, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
});
