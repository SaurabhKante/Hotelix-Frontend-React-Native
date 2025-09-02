import React, { useState, useEffect } from "react";
import {
  FlatList,
  View,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import axios from "axios";
import baseUrl from "../../constants/BaseUrl";

const BASE_URL = `${baseUrl}/api/expense/v1`;

const ExpenseTracker = () => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [isModalVisible, setModalVisible] = useState(false);
  const [objectName, setObjectName] = useState("");
  const [price, setPrice] = useState("");
  const [selectedStore, setSelectedStore] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [storeOptions, setStoreOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState([]);

  const paymentModes = ["Cash", "Online", "Due"];

  // Fetch store options from API
  useEffect(() => {
    const fetchVendors = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${BASE_URL}/get-vendors`);
        if (response.data.SUCCESS) {
          setStoreOptions(response.data.DATA);
        } else {
          Alert.alert("Error", response.data.MESSAGE || "Failed to fetch vendors.");
        }
      } catch (error) {
        console.error("Error fetching vendors:", error);
        Alert.alert("Error", "Failed to fetch vendors. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchVendors();
  }, []);
  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${BASE_URL}/get-object`, {
        start_date : startDate.toISOString().split("T")[0],
        end_date: endDate.toISOString().split("T")[0]
      });

      if (response.data.SUCCESS) {
        setExpenses(response.data.DATA);
      } else {
        Alert.alert("Error", response.data.MESSAGE || "Failed to fetch expenses.");
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
      Alert.alert("Error", "Failed to fetch expenses. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetching expenses when date range changes
  useEffect(() => {
    fetchExpenses();
  }, [startDate, endDate]);

  const handleAddExpense = async () => {
    if (!objectName || !price || !selectedStore || !paymentMode) {
      Alert.alert("Error", "Please fill all fields before adding an expense.");
      return;
    }

    try {
      setLoading(true);
      const vendor = storeOptions.find((store) => store.vendor_name === selectedStore);

      if (!vendor) {
        Alert.alert("Error", "Invalid store selected.");
        return;
      }

      const response = await axios.post(`${BASE_URL}/add-object`, {
        name: objectName,
        price: parseFloat(price),
        payment_method: paymentMode.toLowerCase(),
        vendor_id: vendor.vendor_id,
      });

      if (response.data.SUCCESS) {
        Alert.alert("Success", "Expense added successfully.");
        fetchExpenses();
        setModalVisible(false);
        // Clear inputs after adding
        setObjectName("");
        setPrice("");
        setSelectedStore("");
        setPaymentMode("");
      } else {
        Alert.alert("Error", response.data.MESSAGE || "Failed to add expense.");
      }
    } catch (error) {
      console.error("Error adding expense:", error);
      Alert.alert("Error", "Failed to add expense. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filteredData = expenses.filter((item) =>
    item.object_name.toLowerCase().includes(searchText.toLowerCase())
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white p-4">
      {/* Date Pickers */}
      <View className="flex-row justify-between mb-4">
        <TouchableOpacity
          className="flex-1 bg-gray-200 py-2 rounded flex-row items-center justify-between px-3 mr-2"
          onPress={() => setStartDatePickerOpen(true)}
        >
          <Text className="text-gray-700">{startDate.toDateString()}</Text>
          <Icon name="calendar" size={20} color="gray" />
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 bg-gray-200 py-2 rounded flex-row items-center justify-between px-3"
          onPress={() => setEndDatePickerOpen(true)}
        >
          <Text className="text-gray-700">{endDate.toDateString()}</Text>
          <Icon name="calendar" size={20} color="gray" />
        </TouchableOpacity>
      </View>

      {isStartDatePickerOpen && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setStartDatePickerOpen(false);
            if (selectedDate) setStartDate(selectedDate);
          }}
        />
      )}

      {isEndDatePickerOpen && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setEndDatePickerOpen(false);
            if (selectedDate) setEndDate(selectedDate);
          }}
        />
      )}

      {/* Search Input */}
      <View className="flex-row items-center bg-gray-100 p-2 rounded-md shadow-sm mb-4">
        <Icon name="magnify" size={24} color="gray" />
        <TextInput
          className="flex-1 ml-2 text-gray-700"
          placeholder="Search Expenses"
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <Text className="text-center text-xl font-bold text-black mb-5">
        Expense Bills
      </Text>

      {/* Expenses List */}
      <FlatList
        data={filteredData}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity className="bg-white p-4 mb-3 rounded-lg shadow-sm border border-gray-200">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-black font-bold text-xl">
                  {item.vendor_name}
                </Text>
                <Text className="text-gray-600 text-lg">{item.object_name}</Text>
                <Text className="text-gray-500 text-base">{item.created_at}</Text>
              </View>
              <Text className="text-black font-semibold text-xl">{item.payment_method}</Text>
              <Text className="text-orange-500 font-bold text-xl">
                ₹{item.price}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Add Expense Floating Button */}
      <TouchableOpacity
        className="absolute bottom-8 right-8 bg-orange-600 p-4 rounded-full shadow-lg"
        onPress={() => setModalVisible(true)}
      >
        <Icon name="plus" size={30} color="white" />
      </TouchableOpacity>

      {/* Add Expense Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-white p-6 rounded-lg mt-20 mx-4 shadow-lg">
          <ScrollView>
            <Text className="text-xl font-bold mb-4 text-center">
              Add Expense
            </Text>

            <TextInput
              className="border border-gray-300 p-3 rounded-md mb-4"
              placeholder="Object Name"
              value={objectName}
              onChangeText={setObjectName}
            />

            <TextInput
              className="border border-gray-300 p-3 rounded-md mb-4"
              placeholder="Price"
              keyboardType="numeric"
              value={price}
              onChangeText={setPrice}
            />

            <Text className="text-sm font-semibold mb-2">Select Store</Text>
            <View className="border border-gray-300 rounded-md mb-4">
              {storeOptions.map((store) => (
                <TouchableOpacity
                  key={store.vendor_id}
                  className={`p-3 ${selectedStore === store.vendor_name ? "bg-blue-100" : ""}`}
                  onPress={() => setSelectedStore(store.vendor_name)}
                >
                  <Text>{store.vendor_name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-sm font-semibold mb-2">Payment Mode</Text>
            <View className="border border-gray-300 rounded-md mb-4">
              {paymentModes.map((mode, index) => (
                <TouchableOpacity
                  key={index}
                  className={`p-3 ${paymentMode === mode ? "bg-blue-100" : ""}`}
                  onPress={() => setPaymentMode(mode)}
                >
                  <Text>{mode}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row justify-between mt-10">
              <Pressable
                onPress={() => setModalVisible(false)}
                className="bg-red-500 rounded py-3 mb-6 ml-2 flex-1"
              >
                <Text className="text-white text-xl font-bold text-center">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleAddExpense}
                className="bg-green-600 rounded py-3 ml-4 mr-2 mb-6 flex-1"
              >
                <Text className="text-white text-xl font-bold text-center">
                  Add Expense
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

export default ExpenseTracker;
