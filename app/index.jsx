import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import TableCard from "@/components/TableCard";
import baseUrl from "../constants/BaseUrl";

const TABLES_URL = `${baseUrl}/api/tables/v1/get-all-tables`;
const BILLS_URL = `${baseUrl}/api/orders/v1/get-amount`;
const DELETE_ORDER_URL = `${baseUrl}/api/orders/v1/delete-order`;

const RestaurantTablesScreen = () => {
  const navigation = useNavigation();
  const [tables, setTables] = useState([]);
  const [bills, setBills] = useState({});

  const fetchTables = async () => {
    try {
      const response = await axios.get(TABLES_URL);
      if (response.data.SUCCESS && response.data.DATA) {
        setTables(response.data.DATA);
      }
    } catch (error) {
      console.error("Error fetching tables:", error);
      Alert.alert("Error", "Failed to fetch tables from the server.");
    }
  };

  const fetchBills = async () => {
    try {
      const response = await axios.get(BILLS_URL);
      if (response.data.SUCCESS && response.data.DATA) {
        const billsData = response.data.DATA.reduce((acc, bill) => {
          acc[bill.table_id] = parseFloat(bill.total_amount);
          return acc;
        }, {});
        setBills(billsData);
      }
    } catch (error) {
      console.error("Error fetching bills:", error);
      Alert.alert("Error", "Failed to fetch bills from the server.");
    }
  };

  const handleDeleteOrder = async (tableId) => {
    try {
      const response = await axios.post(DELETE_ORDER_URL, { table_id: tableId });
      if (response.data.SUCCESS) {
        Alert.alert("Success", response.data.MESSAGE);
        fetchBills(); // Refresh bills after deleting the order
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      Alert.alert("Error", "Failed to delete the order.");
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTables();
      fetchBills();
    }, [])
  );

  const handleOpenTable = (tableId) => {
    navigation.navigate('orders', { tableId });
};


  const handleAddTable = () => {
    navigation.navigate('addTable');
  };

  return (
    <ScrollView className='p-4'>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold">Restaurant Tables</Text>
        <TouchableOpacity onPress={handleAddTable} className="p-2 flex-row items-center bg-orange-500 rounded-md  justify-center">
          <Icon name="plus" size={20} color="white" />
          <Text className="text-white text-xl font-bold text-center">
            Add Table
          </Text>
        </TouchableOpacity>
      </View>
      <Text className="text-gray-600 mb-4">
        Manage and view the bills for each table in the restaurant.
      </Text>
      <Text className="text-2xl text-orange-500 ml-32 font-extrabold">THE AMALA</Text>

      <TableCard 
        tables={tables} 
        bills={bills} 
        handleOpenTable={handleOpenTable} 
        handleDeleteOrder={handleDeleteOrder} 
      />
    </ScrollView>
  );
};

export default RestaurantTablesScreen;
