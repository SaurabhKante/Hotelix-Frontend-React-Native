import React, { useEffect, useState, useCallback } from "react";
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { useNavigation } from '@react-navigation/native';
import axios from "axios";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import baseUrl from "../../constants/BaseUrl";

const BASE_URL = `${baseUrl}/api/orders/v1`;

const OrderSummary = () => {
   const navigation = useNavigation();
  const route = useRoute();
  const { tableId } = route.params; // Extract `tableId` from route params

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [items, setItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [createdAt, setCreatedAt] = useState("");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("");
  const [splitPayments, setSplitPayments] = useState([
    { method: "Cash", amount: 0, transaction_id: "", customer_name: "" },
  ]);
  const [customerName, setCustomerName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  const paymentModes = ["Cash", "Card", "UPI", "Due", "Split"];


    const fetchOrderData = async () => {
      if (!tableId) return;

      try {
        const response = await axios.get(`${BASE_URL}/get-order/${tableId}`);
        const data = response.data;

        if (data.SUCCESS) {
          const message = data.DATA;
          const processedItems = mergeItems(message.order_items || []);
          setItems(processedItems);
          setTotalAmount(message.total_amount || 0);
          setDiscount(parseFloat(message.discount) || 0);
          setFinalAmount(message.total_amount || 0);
          setCreatedAt(message.created_at || "Unknown");
        } else {
          setError(data.MESSAGE || "Failed to fetch order data.");
        }
      } catch (err) {
        setError(err.message || "An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };



  useFocusEffect(
      useCallback(() => {
        fetchOrderData();
      }, [tableId])
    );

  const mergeItems = (orderItems) => {
    const merged = [];
    orderItems.forEach((item) => {
      const existingItem = merged.find(
        (mergedItem) => mergedItem.dish_name === item.dish_name
      );
      if (existingItem) {
        existingItem.quantity += item.quantity;
        existingItem.total_price += parseFloat(item.total_price || 0);
      } else {
        merged.push({
          ...item,
          total_price: parseFloat(item.total_price || 0),
        });
      }
    });
    return merged;
  };

  const handleSubmit = async () => {
    const totalSplitAmount = splitPayments.reduce(
      (acc, payment) => acc + payment.amount,
      0
    );

    // Validate split payment total
    if (selectedPaymentMode === "Split" && totalSplitAmount !== finalAmount) {
      alert("Split amounts must equal the final total.");
      return;
    }

    // Validate 'Due' payments
    if (
      selectedPaymentMode === "Due" &&
      (!customerName.trim() || !mobileNumber.trim())
    ) {
      alert("Customer Name and Mobile Number are required for 'Due' payments.");
      return;
    }
  
    // Prepare payment_methods and separate due_details if applicable
    const splitPayload = splitPayments.map((payment) => {
      if (payment.method.toLowerCase() === "due") {
        // Capture due details separately
        return {
          method: payment.method.toLowerCase(),
          amount: payment.amount,
        };
      }
      return {
        method: payment.method.toLowerCase(),
        amount: payment.amount,
        transaction_id: payment.transaction_id || null, // Default transaction_id to null
      };
    });

    // Extract due details if present
    const duePayment = splitPayments.find(
      (payment) => payment.method.toLowerCase() === "due"
    );
    const dueDetails =
      duePayment && selectedPaymentMode === "Split"
        ? {
            customer_name: duePayment.customerName || "Unknown", // Default to 'Unknown'
            mobile_number: duePayment.customerMobile || "Unknown", // Default to 'Unknown'
          }
        : selectedPaymentMode === "Due"
        ? {
            customer_name: customerName,
            mobile_number: mobileNumber,
          }
        : null;

    // Construct the payload
    const payload = {
      table_id: tableId, // Current table_id
      discount,
      final_amount: finalAmount,
      payment_methods:
        selectedPaymentMode === "Split"
          ? splitPayload
          : [
              {
                method: selectedPaymentMode.toLowerCase(),
                amount: finalAmount,
              },
            ],
      ...(dueDetails && { due_details: dueDetails }),
    };

    try {
      const response = await axios.post(`${BASE_URL}/add-payments`, payload);
      alert("Payment processed successfully!");
    } catch (error) {
      console.error(
        "Payment processing error:",
        error.response?.data || error.message
      );
      const errorMessage =
        error.response?.data?.MESSAGE || "Failed to process payment.";
      alert(errorMessage);
    }
    navigation.navigate('home');
  };

  // Add a new split payment entry
  const addSplitPayment = () => {
    setSplitPayments([
      ...splitPayments,
      {
        method: "",
        amount: 0,
        transaction_id: "",
        customerName: "",
        customerMobile: "",
        dropdownVisible: false,
      },
    ]);
  };

  // Update split payment entries
  const updateSplitPayment = (index, field, value) => {
    const updatedPayments = [...splitPayments];
    updatedPayments[index][field] = value;
    setSplitPayments(updatedPayments);
  };

  const calculateFinalAmount = () => {
    const subtotal = items.reduce(
      (acc, item) => acc + item.quantity * item.price,
      0
    );
    const discountAmount = (subtotal * discount) / 100;
    return Math.round(subtotal - discountAmount);
  };

  const handleAddItem = () => {
    // router.push({ pathname: "/home/selectOrder", params: { tableId } });
    navigation.navigate('selectOrder', { tableId });
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-red-500">{error}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView className="flex-1 bg-gray-100">
        {/* Header */}
        <View className="bg-white py-4 px-6 shadow-md flex-row justify-between">
          <View>
            <Text className="text-xl font-bold text-gray-800">
              Order Summary
            </Text>
            <Text className="text-gray-500 text-sm">Table ID: {tableId}</Text>
            <Text className="text-gray-500 text-sm">
              Created At: {createdAt}
            </Text>
          </View>
          <Pressable
            onPress={handleAddItem}
            className="flex-row items-center bg-orange-500 rounded-md p-4 justify-center"
          >
            <Icon name="plus" size={20} color="white" />
            <Text className="text-white text-xl font-bold text-center">
              Add Item
            </Text>
          </Pressable>
        </View>

        {/* Items List */}
        <View className="m-4 bg-white rounded-lg shadow-md p-4">
          <FlatList
            data={items}
            keyExtractor={(item) => item.order_item_id.toString()}
            contentContainerStyle={{ padding: 16 }}
            ListHeaderComponent={() => (
              <View className="flex-row justify-between py-2 border-b border-gray-300">
                <Text className="text-gray-500 font-bold">Item</Text>
                <Text className="text-gray-500 font-bold">Quantity</Text>
                <Text className="text-gray-500 font-bold">Price</Text>
              </View>
            )}
            renderItem={({ item }) => (
              <View className="flex-row justify-between py-2">
                <Text className="text-gray-700">{item.dish_name}</Text>
                <Text className="text-gray-700">Qty: {item.quantity}</Text>
                <Text className="text-gray-700">
                  ₹{item.total_price.toFixed(2)}
                </Text>
              </View>
            )}
          />
        </View>
        {/* Discount */}
        <View className="m-4 bg-white rounded-lg shadow-md p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-700 font-bold">Discount (%)</Text>
            <View className="flex-row items-center">
              <TextInput
                value={discount.toString()}
                onChangeText={(value) => setDiscount(parseFloat(value) || 0)}
                keyboardType="numeric"
                placeholder="0"
                className="border-b border-gray-400 w-20 text-right mr-2"
              />
              <TouchableOpacity
                onPress={() => setFinalAmount(calculateFinalAmount())}
              >
                <Icon name="check-circle" size={24} color="green" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Summary */}
        <View className="m-4 bg-white rounded-lg shadow-md p-4">
          <View className="flex-row justify-between py-2">
            <Text className="text-gray-700 font-bold">Discount</Text>
            <Text className="text-gray-700">
              ₹{Math.round(totalAmount - finalAmount)}
            </Text>
          </View>
          <View className="flex-row justify-between py-2 border-t border-gray-300 mt-2">
            <Text className="text-lg font-bold text-gray-800">Final Total</Text>
            <Text className="text-lg font-bold text-gray-800">
              ₹{Math.round(finalAmount)}

            </Text>
          </View>
        </View>

        {/* Payment Modes */}
        <View className="m-4 bg-white rounded-lg shadow-md p-4">
          <Text className="text-gray-700 font-bold mb-4">
            Select Payment Mode
          </Text>
          <View className="flex-row justify-between">
            {paymentModes.map((mode) => (
              <Pressable
                key={mode}
                onPress={() => setSelectedPaymentMode(mode)}
                className={`px-4 py-2 rounded ${
                  selectedPaymentMode === mode ? "bg-blue-500" : "bg-gray-200"
                }`}
              >
                <Text
                  className={`${
                    selectedPaymentMode === mode
                      ? "text-white"
                      : "text-gray-700"
                  } font-bold`}
                >
                  {mode}
                </Text>
              </Pressable>
            ))}
          </View>

          {selectedPaymentMode === "Split" && (
            <View>
              {splitPayments.map((payment, index) => (
                <View
                  key={index}
                  className="flex-row justify-between items-center mb-2 mt-4"
                >
                  <View className="flex-1">
                    <TouchableOpacity
                      onPress={() => {
                        const updatedVisibility = [...splitPayments];
                        updatedVisibility[index].dropdownVisible =
                          !updatedVisibility[index].dropdownVisible;
                        setSplitPayments(updatedVisibility);
                      }}
                      className="px-4 py-2 rounded bg-gray-300"
                    >
                      <Text>{payment.method || "Select Payment Method"}</Text>
                    </TouchableOpacity>

                    {/* Dropdown Menu */}
                    {payment.dropdownVisible && (
                      <View className="absolute z-10 mt-10 bg-white rounded shadow-lg w-40">
                        {paymentModes.map((mode) => (
                          <TouchableOpacity
                            key={mode}
                            onPress={() => {
                              const updatedPayments = [...splitPayments];
                              updatedPayments[index].method = mode;
                              updatedPayments[index].dropdownVisible = false;

                              // Reset fields for specific payment methods
                              if (mode === "Due") {
                                updatedPayments[index].customerName = "";
                                updatedPayments[index].customerMobile = "";
                                updatedPayments[index].transaction_id = null;
                              } else {
                                updatedPayments[index].transaction_id = "";
                                updatedPayments[index].customerName = undefined;
                                updatedPayments[index].customerMobile =
                                  undefined;
                              }

                              setSplitPayments(updatedPayments);
                            }}
                            className="px-4 py-2 border-b border-gray-200"
                          >
                            <Text className="text-gray-700">{mode}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>

                  {payment.method === "Due" ? (
                    <>
                      {/* Amount Input */}
                      <TextInput
                        className="border px-4 py-2 rounded flex-1 mx-2"
                        keyboardType="numeric"
                        placeholder="Enter Amount"
                        value={payment.amount.toString()}
                        onChangeText={(value) =>
                          updateSplitPayment(
                            index,
                            "amount",
                            parseFloat(value) || 0
                          )
                        }
                      />

                      {/* Customer Name Input */}
                      <TextInput
                        className="border px-4 py-2 rounded flex-1 mx-2"
                        placeholder="Customer Name"
                        value={payment.customerName}
                        onChangeText={(value) =>
                          updateSplitPayment(index, "customerName", value)
                        }
                      />

                      {/* Customer Mobile Number Input */}
                      <TextInput
                        className="border px-4 py-2 rounded flex-1"
                        keyboardType="numeric"
                        placeholder="Customer Mobile Number"
                        value={payment.customerMobile}
                        onChangeText={(value) =>
                          updateSplitPayment(index, "customerMobile", value)
                        }
                      />
                    </>
                  ) : (
                    <>
                      {/* Amount Input */}
                      <TextInput
                        className="border px-4 py-2 rounded flex-1 mx-2"
                        keyboardType="numeric"
                        placeholder="Enter Amount"
                        value={payment.amount.toString()}
                        onChangeText={(value) =>
                          updateSplitPayment(
                            index,
                            "amount",
                            parseFloat(value) || 0
                          )
                        }
                      />

                      {/* Transaction ID Input */}
                      <TextInput
                        className="border px-4 py-2 rounded flex-1"
                        placeholder="Transaction ID"
                        value={payment.transaction_id}
                        onChangeText={(value) =>
                          updateSplitPayment(index, "transaction_id", value)
                        }
                      />
                    </>
                  )}
                </View>
              ))}

              <TouchableOpacity
                onPress={addSplitPayment}
                className="bg-blue-500 py-2 px-4 rounded mt-4"
              >
                <Text className="text-white text-center">
                  Add Another Payment
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {selectedPaymentMode === "Due" && (
            <View className="mt-4">
              <TextInput
                placeholder="Customer Name"
                value={customerName}
                onChangeText={setCustomerName}
                className="border rounded px-2 py-1 mb-4"
              />
              <TextInput
                placeholder="Mobile Number"
                keyboardType="numeric"
                value={mobileNumber}
                onChangeText={setMobileNumber}
                className="border rounded px-2 py-1"
              />
            </View>
          )}
        </View>

        {/* Actions */}
        <View className="flex-row justify-between mx-4 mt-10">
          <Pressable
            onPress={() => router.replace("/home")}
            className="bg-red-500 rounded py-3 mb-6 ml-2 flex-1"
          >
            <Text className="text-white text-xl font-bold text-center">
              Cancel Order
            </Text>
          </Pressable>
          <Pressable
            onPress={handleSubmit}
            className="bg-green-600 rounded py-3 ml-4 mr-2 mb-6 flex-1"
          >
            <Text className="text-white text-xl font-bold text-center">
              Settle Order
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default OrderSummary;
