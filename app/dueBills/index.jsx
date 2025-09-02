import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import baseUrl from "../../constants/BaseUrl";

const BASE_URL = `${baseUrl}/api/orders/v1`;

const DueBills = () => {
  const [customers, setCustomers] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash"); // Default: cash
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch customers with pending dues
  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/get-dues`);
      const data = await response.json();

      if (data.SUCCESS) {
        const formattedData = data.DATA.map((item, index) => ({
          id: `${index + 1}`,
          name: item.customer_name,
          phone: `+${item.mobile_number}`,
          dueDate: item.created_at.split(" ")[0], // Extract the date
          amount: item.due_amount.toString(),
        }));
        setCustomers(formattedData);
      } else {
        Alert.alert("Error", data.MESSAGE || "Failed to fetch customer data.");
      }
    } catch (error) {
      Alert.alert("Error", "An error occurred while fetching data.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search filter logic
  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(searchText.toLowerCase())
  );

  // Function to handle payment settlement
  const settlePayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      Alert.alert("Invalid Payment", "Please enter a valid payment amount.");
      return;
    }

    const payload = {
      customerName: selectedCustomer.name,
      paymentMethod,
      paymentAmount: parseFloat(paymentAmount),
    };

    try {
      const response = await fetch(`${BASE_URL}/pay-dues`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.SUCCESS) {
        Alert.alert("Success", data.MESSAGE);
        setModalVisible(false);
        fetchCustomers(); // Refresh customer data
      } else {
        Alert.alert("Error", data.MESSAGE || "Payment failed.");
      }
    } catch (error) {
      Alert.alert("Error", "An error occurred while processing payment.");
      console.error(error);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-100 px-4 py-2">
      {/* Search Bar */}
      <View className="flex-row items-center bg-white p-2 rounded-md my-4 shadow-sm">
        <Icon name="magnify" size={24} color="gray" />
        <TextInput
          className="flex-1 ml-2 text-gray-700"
          placeholder="Search customers"
          placeholderTextColor="gray"
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      <Text className="text-center text-xl font-bold text-black mb-5">Due Bills</Text>

      {/* Customer Cards */}
      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            className="bg-white p-4 mb-3 rounded-lg shadow-sm border border-gray-200"
            onPress={() => {
              setSelectedCustomer(item);
              setPaymentAmount(item.amount); // Set the initial value to the due amount
              setModalVisible(true);
            }}
          >
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-black font-bold text-xl">{item.name}</Text>
                <Text className="text-gray-600 text-lg">{item.phone}</Text>
                <Text className="text-gray-500 text-base">{item.dueDate}</Text>
              </View>
              <Text className="text-orange-500 font-bold text-xl">₹{item.amount}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* Modal */}
      {selectedCustomer && (
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            setModalVisible(false);
          }}
        >
          <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
            <View className="bg-white rounded-lg p-6 w-11/12 shadow-lg">
              {/* Customer Info */}
              <View className="mb-4">
                <Text className="text-black font-semibold text-lg">
                  {selectedCustomer.name}
                </Text>
                <Text className="text-gray-600">{selectedCustomer.phone}</Text>
              </View>

              {/* Due Amount */}
              <View className="mb-4">
                <Text className="text-black text-base">
                  Due Amount: <Text className="text-red-500 font-bold">₹{selectedCustomer.amount}</Text>
                </Text>
              </View>

              {/* Payment Input */}
              <View className="mb-4">
                <TextInput
                  className="border border-gray-300 rounded-lg px-3 py-2 text-gray-700"
                  placeholder="Enter amount to pay"
                  placeholderTextColor="gray"
                  keyboardType="numeric"
                  value={paymentAmount} // Pre-filled value
                  onChangeText={setPaymentAmount} // Allows user to edit the amount
                />
              </View>

              {/* Payment Method */}
              <View className="mb-4">
                <Text className="text-gray-700 mb-2">Payment Method:</Text>
                <View className="flex-row justify-between">
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${
                      paymentMethod === "cash" ? "bg-blue-500" : "bg-gray-200"
                    }`}
                    onPress={() => setPaymentMethod("cash")}
                  >
                    <Text
                      className={
                        paymentMethod === "cash" ? "text-white" : "text-gray-700"
                      }
                    >
                      Cash
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${
                      paymentMethod === "upi" ? "bg-blue-500" : "bg-gray-200"
                    }`}
                    onPress={() => setPaymentMethod("upi")}
                  >
                    <Text
                      className={
                        paymentMethod === "upi" ? "text-white" : "text-gray-700"
                      }
                    >
                      UPI
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${
                      paymentMethod === "card" ? "bg-blue-500" : "bg-gray-200"
                    }`}
                    onPress={() => setPaymentMethod("card")}
                  >
                    <Text
                      className={
                        paymentMethod === "card" ? "text-white" : "text-gray-700"
                      }
                    >
                      Card
                    </Text>
                  </TouchableOpacity>
                </View>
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
                  onPress={settlePayment}
                  className="bg-green-600 rounded py-3 ml-4 mr-2 mb-6 flex-1"
                >
                  <Text className="text-white text-xl font-bold text-center">
                    Settle
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default DueBills;
