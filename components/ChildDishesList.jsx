import React from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import "../global.css"

export default function DishList({ dishes, onEdit, onDelete , displayEdit, onDishClick, displayDelete}) {
  return (
    <ScrollView className="mt-4">
      {dishes.map((dish) => (
        <Pressable onPress={() => onDishClick(dish)} className="bg-white rounded-lg shadow-md p-4 mb-4" key={dish.dish_id}>
          <View className="flex-row justify-between items-center">
            <View>
              <Text className="text-orange-500 font-bold text-lg">{dish.dish_name}</Text>
              <Text className="text-gray-500 text-lg">{`₹${dish.price || 0}`}</Text>
            </View>
            <View className="flex-row">
              {displayEdit && <Pressable onPress={() => onEdit(dish)} className="mr-3">
                <Icon name="pencil" size={24} color="orange" className="mx-6"/>
              </Pressable>}
              {displayDelete && <Pressable onPress={() => onDelete(dish.dish_id)}>
                <Icon name="delete" size={24} color="red" />
              </Pressable>}
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
