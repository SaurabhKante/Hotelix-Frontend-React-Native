import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, FlatList, Alert, Pressable } from "react-native";
import DishesList from "../../components/ParentDishesList";
import { useNavigation } from '@react-navigation/native';
import DishList from "../../components/ChildDishesList";
import { Ionicons } from "@expo/vector-icons";
import { useRoute } from "@react-navigation/native";
import baseUrl from "../../constants/BaseUrl"

const BASE_URL = `${baseUrl}/api`;

const SelectedOrder = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { tableId } = route.params;
  const [parentDishes, setParentDishes] = useState([]);
  const [childDishes, setChildDishes] = useState([]);
  const [showChildDishes, setShowChildDishes] = useState(false);
  const [selectedParentId, setSelectedParentId] = useState(null);
  const [orders, setOrders] = useState([]);
  

  useEffect(() => {
    fetchParentDishes();
  }, []);

  const fetchParentDishes = async () => {
    try {
      const response = await fetch(`${BASE_URL}/dishes/v1/get-parent-dishes`);
      const data = await response.json();
      if (data.SUCCESS) {
        setParentDishes(data.DATA);
      } else {
        Alert.alert("Error", data.MESSAGE);
      }
    } catch (error) {
      console.error("Error fetching parent dishes:", error);
      Alert.alert("Error", "Failed to retrieve parent dishes");
    }
  };

  const fetchChildDishes = async (parentDishId) => {
    try {
      const response = await fetch(`${BASE_URL}/dishes/v1/get-child-dishes/${parentDishId}`);
      const data = await response.json();
      if (data.SUCCESS) {
        setChildDishes(data.DATA);
      } else {
        Alert.alert("Error", data.MESSAGE);
      }
    } catch (error) {
      console.error("Error fetching child dishes:", error);
      Alert.alert("Error", "Failed to retrieve child dishes");
    }
  };

  const handleParentDishClick = (parentDishId) => {
    setSelectedParentId(parentDishId);
    fetchChildDishes(parentDishId);
    setShowChildDishes(true);
  };

  const handleBackToParentDishes = () => {
    setShowChildDishes(false);
  };

  const handleAddDishToOrder = (dish) => {
    setOrders((prevOrders) => {
      const existingDish = prevOrders.find((item) => item.dish_id === dish.dish_id);
      if (existingDish) {
        return prevOrders.map((item) =>
          item.dish_id === dish.dish_id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevOrders, { ...dish, quantity: 1 }];
      }
    });
  };

  const increaseQuantity = (dishId) => {
    setOrders((prevOrders) =>
      prevOrders.map((item) =>
        item.dish_id === dishId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (dishId) => {
    setOrders((prevOrders) =>
      prevOrders
        .map((item) =>
          item.dish_id === dishId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const submitOrder = async (tableId) => {
    const orderItems = orders.map((order) => ({
      dish_id: order.dish_id,
      quantity: order.quantity,
      price: order.price,
    }));

    const payload = { table_id: tableId, order_items: orderItems };

    try {
      const response = await fetch(`${BASE_URL}/orders/v1/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (data.SUCCESS) {
        Alert.alert("Success", "Order created successfully!");
        setOrders([]);
      } else {
        Alert.alert("Error", data.MESSAGE);
      }
    } catch (error) {
      console.error("Error creating order:", error);
      Alert.alert("Error", "Failed to create order");
    }
    navigation.navigate('orders', { tableId });
  };

  const renderOrderItem = ({ item }) => (
    <View className="flex-row justify-between items-center py-2">
      <Text className="text-base font-medium text-gray-800">{item.dish_name}</Text>
      <View className="flex-row items-center space-x-2">
        <TouchableOpacity
          onPress={() => decreaseQuantity(item.dish_id)}
          className="bg-gray-200 px-3 py-1 rounded mx-3"
        >
          <Text className="text-lg font-bold">-</Text>
        </TouchableOpacity>
        <Text className="text-base font-medium">{item.quantity}</Text>
        <TouchableOpacity
          onPress={() => increaseQuantity(item.dish_id)}
          className="bg-gray-200 px-3 py-1 rounded mx-3"
        >
          <Text className="text-lg font-bold">+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-white p-4">
      <View className="items-center mb-4">
        <Text className="text-lg font-bold">Selected Order</Text>
      </View>
      <View className="flex-1">
        {showChildDishes ? (
          <>
            <TouchableOpacity onPress={handleBackToParentDishes} className="mb-4">
              <Ionicons name="arrow-back" size={24} color="black" />
            </TouchableOpacity>
            <DishList
              dishes={childDishes}
              onDishClick={handleAddDishToOrder}
              displayEdit={false}
              displayDelete={false}
            />
          </>
        ) : (
          <DishesList
            dishes={parentDishes}
            handleParentDishClick={handleParentDishClick}
            displayEdit={false}
            displayDelete={false}
          />
        )}
      </View>
      <View className="bg-gray-100 p-4 mt-4">
        <Text className="text-lg font-bold mb-2">Order Summary</Text>
        <FlatList
          data={orders}
          keyExtractor={(item) => item.dish_id.toString()}
          renderItem={renderOrderItem}
        />
        <TouchableOpacity
          onPress={() => submitOrder(tableId)}
          className="bg-green-500 mt-4 p-3 rounded"
        >
          <Text className="text-white text-center font-bold">Submit Order</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SelectedOrder;
