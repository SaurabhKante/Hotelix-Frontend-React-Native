import React from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Card } from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import "../global.css";


export default function DishesList({ dishes, onDelete,handleParentDishClick, onNavigate, displayDelete }) {
  return (
    <ScrollView className="mt-4">
      {dishes.map((dish) => (
        <Pressable onPress={() => handleParentDishClick(dish.dish_id)} className="bg-white rounded-lg shadow-md mb-4" key={dish.dish_id}>
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <View className="flex-row items-center">
              <Icon name="food" size={40} color="gray" className="mr-4" />
              <View>
                <Text className="text-orange-500 text-lg font-bold">{dish.dish_name}</Text>
                <Text className="text-gray-500 text-lg">{dish.description}</Text>
              </View>
            </View>
            <View className="flex-row items-center space-x-4">
              {displayDelete && <Icon
                name="delete"
                size={30}
                color="red"
                className="mx-6"
                onPress={() => onDelete(dish.dish_id)}
              />}
              <Icon
                name="chevron-right"
                size={30}
                color="gray"
                onPress={() => onNavigate(dish.dish_id)}
              />
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
