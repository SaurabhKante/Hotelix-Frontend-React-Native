import React, { useState, useEffect } from "react";
import { View, Modal, Pressable, Text, Alert } from "react-native";
import { TextInput } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import "../../global.css";
import { useRoute } from '@react-navigation/native';
import DishList from "../../components/ChildDishesList"; // Import the new component
import baseUrl from "../../constants/BaseUrl";

const BASE_URL = `${baseUrl}/api/dishes/v1`;

export default function ManageSubDishesScreen() {
  const route = useRoute();
  const parentDishId = route.params?.dishId;
  const [isModalVisible, setModalVisible] = useState(false);
  const [childDishes, setChildDishes] = useState([]);
  const [newDishName, setNewDishName] = useState("");
  const [newDishDescription, setNewDishDescription] = useState("");
  const [newDishPrice, setNewDishPrice] = useState("");
  const [editingDish, setEditingDish] = useState(null);

  useEffect(() => {
    if (parentDishId) {
      fetchChildDishes();
    }
  }, [parentDishId]);

  const fetchChildDishes = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-child-dishes/${parentDishId}`);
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

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    if (!isModalVisible) {
      resetModalFields();
    }
  };

  const resetModalFields = () => {
    setNewDishName("");
    setNewDishDescription("");
    setNewDishPrice("");
    setEditingDish(null);
  };

  const handleAddOrEditDish = async () => {
    if (!newDishName && !newDishDescription && !newDishPrice) {
      Alert.alert(
        "Validation Error",
        "At least one field (Dish Name, Description, Price) is required"
      );
      return;
    }

    if (editingDish) {
      // Update dish
      try {
        const response = await fetch(
          `${BASE_URL}/update-dish/${editingDish.dish_id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              dish_name: newDishName || undefined,
              dish_description: newDishDescription || undefined,
              dish_price: newDishPrice || undefined,
            }),
          }
        );

        const data = await response.json();

        if (data.SUCCESS) {
          Alert.alert("Success", "Dish updated successfully");
          fetchChildDishes();
          toggleModal();
        } else {
          Alert.alert("Error", data.MESSAGE);
        }
      } catch (error) {
        console.error("Error updating dish:", error);
        Alert.alert("Error", "Failed to update dish");
      }
    } else {
      // Add new dish
      try {
        const response = await fetch(`${BASE_URL}/add-child-dish`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            dish_name: newDishName,
            parent_dish_id: parentDishId,
            description: newDishDescription,
            price: newDishPrice,
          }),
        });

        const data = await response.json();

        if (data.SUCCESS) {
          Alert.alert("Success", "Dish added successfully");
          fetchChildDishes();
          toggleModal();
        } else {
          Alert.alert("Error", data.MESSAGE);
        }
      } catch (error) {
        console.error("Error adding dish:", error);
        Alert.alert("Error", "Failed to add dish");
      }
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
              const response = await fetch(`${BASE_URL}/delete-dish/${dishId}`, {
                method: "DELETE",
                headers: {
                  "Content-Type": "application/json",
                },
              });

              const data = await response.json();

              if (data.SUCCESS) {
                Alert.alert("Success", data.MESSAGE);
                fetchChildDishes(); // Refresh the list after deletion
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

  const handleEditDish = (dish) => {
    setEditingDish(dish);
    setNewDishName(dish.dish_name);
    setNewDishDescription(dish.description);
    setNewDishPrice(dish.price?.toString() || "");
    setModalVisible(true);
  };

  const displayEdit = true;
  const displayDelete = true;

  return (
    <View className="flex-1 bg-gray-100 p-4">
      <View className="flex-row items-center justify-center">
        <Text className="text-xl font-semibold text-center">Manage Dishes</Text>
      </View>

      <DishList
        dishes={childDishes}
        onEdit={handleEditDish}
        onDelete={handleDeleteDish}
        displayEdit={displayEdit}
        displayDelete={displayDelete}
        
      />

      <Pressable
        className="mt-4 bg-orange-500 py-3 rounded-3xl flex-row items-center justify-center"
        onPress={toggleModal}
      >
        <Icon name="plus" size={20} color="white" className="mr-2" />
        <Text className="text-white">Add New</Text>
      </Pressable>

      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={toggleModal}
      >
        <View className="flex-1 bg-orange-500 justify-center items-center">
          <View className="w-full max-w-xs bg-orange-100 rounded-lg p-5">
            <View className="items-center mb-5">
              <Icon name="food" size={35} color="white" className=" bg-orange-500 rounded-full p-2" />
            </View>

            <View>
              <View className="mb-6">
                <Text className="text-orange-500 mb-2">Dish Name</Text>
                <TextInput
                  className="w-full p-2 text-orange-500 border-b-2 border-orange-500 outline-none focus:bg-orange-200"
                  placeholder="Enter Dish Name"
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

              <View className="mb-6">
                <Text className="text-orange-500 mb-2">Price</Text>
                <TextInput
                  className="w-full p-2 text-orange-500 border-b-2 border-orange-500 outline-none focus:bg-orange-200"
                  placeholder="Enter Price"
                  placeholderTextColor="gray"
                  keyboardType="numeric"
                  value={newDishPrice}
                  onChangeText={(value) => setNewDishPrice(value)}
                />
              </View>
            </View>

            <View className="flex-row justify-between mt-4">
              <Pressable className="bg-white border border-orange-600 rounded py-2 mb-6 w-32" onPress={toggleModal}>
                <Text className="text-orange-500 text-center">Cancel</Text>
              </Pressable>
              <Pressable className="bg-orange-600 rounded py-2 mb-6 w-32" onPress={handleAddOrEditDish}>
                <Text className="text-white text-center">{editingDish ? "Update" : "Add"}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
