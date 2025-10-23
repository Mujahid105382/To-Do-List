import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
  LayoutAnimation,
  UIManager,
  Platform,
  Animated,
  Modal,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { Swipeable, GestureHandlerRootView } from "react-native-gesture-handler";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalVisible, setModalVisible] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [editText, setEditText] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      const savedTasks = await AsyncStorage.getItem("tasks");
      if (savedTasks) setTasks(JSON.parse(savedTasks));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [tasks]);

  const addTask = () => {
    if (!text.trim()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const newTask = { id: Date.now().toString(), text, completed: false };
    setTasks([newTask, ...tasks]);
    setText("");
  };

  const toggleTask = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTasks(tasks.filter(t => t.id !== id));
  };

  const startEditTask = (task) => {
    setEditTask(task);
    setEditText(task.text);
    setModalVisible(true);
  };

  const saveEditTask = () => {
    if (!editText.trim()) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTasks(tasks.map(t => t.id === editTask.id ? { ...t, text: editText } : t));
    setModalVisible(false);
    setEditTask(null);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === "all") return true;
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  const renderRightActions = (id) => (
    <TouchableOpacity onPress={() => deleteTask(id)} style={styles.deleteSwipe}>
      <Ionicons name="trash" size={28} color="#fff" />
    </TouchableOpacity>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>My To-Do List</Text>
        </View>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Add new task"
            value={text}
            onChangeText={setText}
            onSubmitEditing={addTask}
          />
          <TouchableOpacity style={styles.addButton} onPress={addTask}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Counters */}
        <View style={styles.counters}>
          <Text style={styles.counterText}>✅ Completed: {completedCount}</Text>
          <Text style={styles.counterText}>🕒 Pending: {pendingCount}</Text>
        </View>

        {/* Filters */}
        <View style={styles.filterContainer}>
          {["all", "completed", "pending"].map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterButton, filter === f && styles.activeFilter]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.activeFilterText]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Task List */}
        <ScrollView style={{ flex: 1 }}>
          {filteredTasks.map((item) => (
            <Swipeable key={item.id} renderRightActions={() => renderRightActions(item.id)}>
              <Animated.View
                style={[
                  styles.taskCard,
                  item.completed ? styles.completedCard : styles.pendingCard,
                  { opacity: fadeAnim, transform: [{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }
                ]}
              >
                <TouchableOpacity
                  onPress={() => toggleTask(item.id)}
                  style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
                >
                  <Ionicons
                    name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                    size={24}
                    color={item.completed ? "#fff" : "#4CAF50"}
                    style={{ marginRight: 10 }}
                  />
                  <Text style={item.completed ? styles.completedText : styles.taskText}>{item.text}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => startEditTask(item)}>
                  <Ionicons name="create-outline" size={24} color={item.completed ? "#fff" : "#2575fc"} />
                </TouchableOpacity>
              </Animated.View>
            </Swipeable>
          ))}
        </ScrollView>

        {/* Edit Modal */}
        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Edit Task</Text>
              <TextInput
                style={styles.modalInput}
                value={editText}
                onChangeText={setEditText}
                autoFocus
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={[styles.modalButton, { backgroundColor: "#ccc" }]}>
                  <Text>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={saveEditTask} style={[styles.modalButton, { backgroundColor: "#2575fc" }]}>
                  <Text style={{ color: "#fff" }}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4f7", padding: 20 },
  headerContainer: { paddingVertical: 25, marginBottom: 20, marginTop: 20, backgroundColor: "#2575fc", borderRadius: 15 },
  header: { fontSize: 34, fontWeight: "bold", color: "#fff", textAlign: "center" },
  inputContainer: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 15, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 8, elevation: 3 },
  input: { flex: 1, fontSize: 16 },
  addButton: { marginLeft: 10, backgroundColor: "#2575fc", paddingHorizontal: 16, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  counters: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  counterText: { fontSize: 16, fontWeight: "600", color: "#555" },
  filterContainer: { flexDirection: "row", justifyContent: "space-around", marginBottom: 15 },
  filterButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: "#e0e0e0" },
  activeFilter: { backgroundColor: "#2575fc" },
  filterText: { fontSize: 14, color: "#555", fontWeight: "600" },
  activeFilterText: { color: "#fff" },
  taskCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 15, borderRadius: 15, marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 3 },
  pendingCard: { backgroundColor: "#fff" },
  completedCard: { backgroundColor: "#2575fc" },
  taskText: { fontSize: 16, color: "#333" },
  completedText: { fontSize: 16, textDecorationLine: "line-through", color: "#fff" },
  deleteSwipe: { backgroundColor: "#ff4d4d", justifyContent: "center", alignItems: "center", width: 80, borderRadius: 15, marginBottom: 12 },
  modalBackground: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.4)" },
  modalContainer: { backgroundColor: "#fff", borderRadius: 15, padding: 20, width: "80%" },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  modalInput: { borderWidth: 1, borderColor: "#ccc", borderRadius: 10, padding: 10, marginBottom: 15 },
  modalButtons: { flexDirection: "row", justifyContent: "space-between" },
  modalButton: { flex: 1, padding: 12, borderRadius: 10, alignItems: "center", marginHorizontal: 5 },
});
