import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

const TableCard = ({ tables, bills, handleOpenTable, handleDeleteOrder }) => {
  const [showOptions, setShowOptions] = useState(null);
  const confirmDeleteOrder = (tableId) => {
    Alert.alert(
      "Delete Order",
      "Are you sure you want to delete the order for this table?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: () => handleDeleteOrder(tableId), style: "destructive" }
      ]
    );
  };

  return (
    <View className="flex flex-wrap flex-row justify-between">
      {tables.map((table) => (
        <TouchableOpacity
          onPress={() => handleOpenTable(table.table_id)}
          key={table.table_id}
          className="w-1/2 p-2"
        >
          <View className="bg-white rounded-lg shadow-md overflow-hidden relative">
            {/* Options Button */}
            <TouchableOpacity
              style={{
                position: "absolute",
                top: 10,
                right: 10,
                zIndex: 10,
              }}
              onPress={(e) => {
                e.stopPropagation();
                setShowOptions((prev) => (prev === table.table_id ? null : table.table_id));
              }}
            >
              <MaterialIcons name="more-vert" size={24} color="black" />
            </TouchableOpacity>

            {/* Options Dropdown */}
            {showOptions === table.table_id && (
              <View
                style={{
                  position: "absolute",
                  top: 40,
                  right: 10,
                  backgroundColor: "white",
                  padding: 8,
                  borderRadius: 5,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 3.84,
                  elevation: 5,
                  zIndex: 20,
                }}
              >
                <TouchableOpacity
                  onPress={() => {
                    confirmDeleteOrder(table.table_id);
                    setShowOptions(null);
                  }}
                >
                  <Text style={{ color: "red", fontWeight: "bold" }}>
                    Delete Order
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Placeholder for Image Section */}
            <View className="h-32 w-full flex items-center justify-center bg-orange-100">
              <Text className="text-2xl font-bold text-gray-800">
                {table.table_name}
              </Text>
            </View>

            {/* Table Details */}
            <View className="p-4">
              <Text className="text-lg font-semibold">
                Seats: {table.seat_capacity}
              </Text>

              <TouchableOpacity
                className="bg-orange-500 rounded-md mt-2 p-2"
                onPress={() => handleOpenTable(table.table_id)}
              >
                <Text className="text-white text-center text-lg font-bold">
                  ₹{bills[table.table_id] ? bills[table.table_id].toFixed(2) : "0.00"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default TableCard;
