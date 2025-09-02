import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import "../global.css";
import baseUrl from "../constants/BaseUrl"
const TableManagementScreen = () => {
  const [tableName, setTableName] = useState('');
  const [numSeats, setNumSeats] = useState('');
  const [tables, setTables] = useState([]);

  const BASE_URL = `${baseUrl}/api/tables/v1`;

  // Fetch all tables on component mount
  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/get-all-tables`);
      
      if (response.data && response.data.MESSAGE && response.data.DATA) {
        setTables(response.data.DATA); // Update the state with the tables data
      }
    } catch (error) {
      console.error("Error fetching tables:", error);
      Alert.alert("Error", "Failed to fetch tables from the server.");
    }
  };

  const addTable = async () => {
    if (!tableName || !numSeats) {
      Alert.alert("Error", "Please enter both table name and number of seats.");
      return;
    }

    try {
      const response = await axios.post(`${BASE_URL}/add`, {
        table_name: tableName,
        seat_capacity: parseInt(numSeats),
      });

      if (response.data && response.data.MESSAGE && response.data.DATA) {
        Alert.alert("Success", response.data.MESSAGE);
        setTableName('');
        setNumSeats('');
        fetchTables(); // Refresh the list of tables after adding a new one
      }
    } catch (error) {
      console.error("Error adding table:", error);
      Alert.alert("Error", "Failed to add table to the server.");
    }
  };

  return (
    <View className="flex-1 p-4 bg-gray-100">
      <Text className="text-lg font-semibold text-center mb-4">Table Management</Text>

      <Text className="text-xl font-semibold mb-2">Add New Table</Text>
      <Text className="text-sm font-medium mb-1">Table Name</Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 mb-4 bg-white"
        placeholder="Enter table name"
        value={tableName}
        onChangeText={setTableName}
      />

      <Text className="text-sm font-medium mb-1">Number of Seats</Text>
      <TextInput
        className="border border-gray-300 rounded-lg p-3 mb-4 bg-white"
        placeholder="Enter number of seats"
        value={numSeats}
        onChangeText={setNumSeats}
        keyboardType="numeric"
      />

      <TouchableOpacity
        className="flex-row items-center justify-center bg-orange-500 rounded-lg p-3 mb-6"
        onPress={addTable}
      >
        <Icon name="plus" size={20} color="#fff" />
        <Text className="text-white font-semibold ml-2">Add Table</Text>
      </TouchableOpacity>

      <Text className="text-xl font-semibold mb-4">Added Tables</Text>
      <FlatList
        data={tables}
        keyExtractor={(item) => item.table_id.toString()} // Corrected to use table_id for unique key
        renderItem={({ item }) => (
          <View className="flex-row items-center bg-white rounded-lg mb-4 p-3 shadow">
            <Image
              source={{ uri: item.image || 'https://example.com/default_table.jpg' }} // Adjust for default image
              className="w-16 h-16 rounded-lg mr-3"
              resizeMode="cover"
            />
            <View>
              <Text className="text-lg font-semibold">{item.table_name}</Text>
              <Text className="text-gray-500">Seats: {item.seat_capacity}</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
};

export default TableManagementScreen;
