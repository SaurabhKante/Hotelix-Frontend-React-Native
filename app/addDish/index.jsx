import React, { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { View, Modal, Pressable, Text, Alert } from "react-native";
import { TextInput } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import "../../global.css";
import DishesList from "../../components/ParentDishesList";
import baseUrl from "../../constants/BaseUrl";

const BASE_URL = `${baseUrl}/api/dishes/v1`;

export default function ManageDishesScreen() {
  const navigation = useNavigation();
  const [isModalVisible, setModalVisible] = useState(false);
  const [parentDishes, setParentDishes] = useState([]);
  const [newDishName, setNewDishName] = useState("");
  const [newDishDescription, setNewDishDescription] = useState("");

  useEffect(() => {
    fetchParentDishes();
  }, []);

  const fetchParentDishes = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-parent-dishes`);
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

  const handleAddParentDish = async () => {
    if (!newDishName) {
      Alert.alert("Validation Error", "Dish name is required");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/add-parent-dish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dish_name: newDishName,
          description: newDishDescription,
        }),
      });
      const data = await response.json();

      if (data.SUCCESS) {
        fetchParentDishes();
        setModalVisible(false);
        setNewDishName("");
        setNewDishDescription("");
      } else {
        Alert.alert("Error", data.MESSAGE);
      }
    } catch (error) {
      console.error("Error adding parent dish:", error);
      Alert.alert("Error", "Failed to add parent dish");
    }
  };

  const handleDeleteDish = async (dishId) => {
    Alert.alert(
      "Confirm Deletion",
      "Are you sure you want to delete this dish?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch(
                `${BASE_URL}/delete-dish/${dishId}`,
                {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                }
              );
              const data = await response.json();
              if (data.SUCCESS) {
                fetchParentDishes();
              } else {
                Alert.alert("Error", data.MESSAGE || "Failed to delete dish");
              }
            } catch (error) {
              console.error("Error deleting dish:", error);
              Alert.alert("Error", "Failed to delete dish");
            }
          },
        },
      ],
      { cancelable: true }
    );
  };
  const displayDelete = true;

  return (
    <View className="flex-1 bg-gray-100 p-4">
      {/* <View className="flex-row items-center justify-center">
        <Text className="text-xl font-semibold text-center">Manage Dishes</Text>
      </View> */}

      {/* Use the new DishesList component */}
      <DishesList
        dishes={parentDishes}
        handleParentDishClick={(dishId) => navigation.navigate("addDishes", { dishId })}
        onDelete={handleDeleteDish}
        displayDelete={displayDelete}
        onNavigate={(dishId) => navigation.navigate("addDishes", { dishId })}
      />

      <Pressable
        className="mt-4 bg-orange-500 py-3 rounded-3xl flex-row items-center justify-center"
        onPress={() => setModalVisible(true)}
      >
        <Icon name="plus" size={20} color="white" className="mr-2" />
        <Text className="text-white">Add New</Text>
      </Pressable>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-orange-500 justify-center items-center">
          <View className="w-full max-w-xs bg-orange-100 rounded-lg p-5">
            <View className="items-center mb-5">
              <Icon
                name="food"
                size={35}
                color="white"
                className=" bg-orange-500 rounded-full p-2"
              />
            </View>

            <View>
              <View className="mb-6">
                <Text className="text-orange-500 mb-2">Dish Section</Text>
                <TextInput
                  className="w-full p-2 text-orange-500 border-b-2 border-orange-500 outline-none focus:bg-orange-200"
                  placeholder="Enter Dish Section Name"
                  placeholderTextColor="gray"
                  value={newDishName}
                  onChangeText={setNewDishName}
                />
              </View>
              <View className="mb-6">
                <Text className="text-orange-500 mb-2">Description</Text>
                <TextInput
                  className="w-full p-2 text-orange-500 border-b-2 border-orange-500 outline-none focus:bg-orange-200"
                  placeholder="Enter Description"
                  placeholderTextColor="gray"
                  value={newDishDescription}
                  onChangeText={setNewDishDescription}
                />
              </View>
            </View>
            <View className="flex-row justify-between mt-4">
              <Pressable
                className="bg-white border border-orange-600 rounded py-2 mb-6 w-32"
                onPress={() => setModalVisible(false)}
              >
                <Text className="text-orange-500 font-bold text-center px-2 text-xl">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                className="bg-orange-500 rounded py-2 mb-6 w-36"
                onPress={handleAddParentDish}
              >
                <Text className="text-white font-bold text-center px-2 text-xl">
                  Add New
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
