import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { useRouter } from 'expo-router';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import TableCard from "@/components/TableCard";
import baseUrl from "../../constants/BaseUrl"

const BASE_URL = `${baseUrl}/api/tables/v1`; // Replace with your actual API URL

const RestaurantTablesScreen = () => {
  const router = useRouter();
  const [tables, setTables] = useState([]);

  const fetchTables = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/get-all-tables`);
      if (response.data.SUCCESS && response.data.DATA) {
        setTables(response.data.DATA); // Assuming the table data is under MESSAGE.data
      }
    } catch (error) {
      console.error("Error fetching tables:", error);
      Alert.alert("Error", "Failed to fetch tables from the server.");
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTables(); // Re-fetch tables each time the screen is focused
    }, [])
  );

  const handlePayBill = (tableId) => {
    console.log(`Pay button pressed for table ID: ${tableId}`);
    // Add payment handling logic here
  };

  const handleOpenTable = (tableId) => {
    console.log(`Table number ${tableId} is clicked`);
    router.push({ pathname: '/home/orders', params: { tableId } })
  };

  return (
    <ScrollView className='p-4'>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold">Restaurant Tables</Text>
        <TouchableOpacity className="p-2">
          <Icon name="cog" size={24} color="black" />
        </TouchableOpacity>
      </View>
      <Text className="text-gray-600 mb-4">
        Manage and view the bills for each table in the restaurant.
      </Text>

      <TableCard tables={tables} handlePayBill={handlePayBill} handleOpenTable={handleOpenTable} />
    </ScrollView>
  );
};

export default RestaurantTablesScreen;
