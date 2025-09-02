import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import baseUrl from '../../constants/BaseUrl';
import axios from 'axios';

const BASE_URL = `${baseUrl}/api/orders/v1/get-order-details`;

const PaymentSummaryPage = () => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);

  function formatDateTime(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

  const fetchData = async () => {
    setLoading(true);
    try {
      const startDateTime = new Date(startDate);
      startDateTime.setHours(0, 0, 0, 0);

      const endDateTime = new Date(endDate);
      endDateTime.setHours(23, 59, 59, 999);

      const response = await axios.post(BASE_URL, {
        startDate: formatDateTime(startDateTime),
        endDate: formatDateTime(endDateTime),
      });
      console.log("StartDate "+ startDate+"  Enddate "+endDate)

      if (response.data.SUCCESS) {
        setSummary(response.data.DATA.summary);
        setOrders(response.data.DATA.orders);
      } else {
        alert(response.data.MESSAGE);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to fetch data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleModal = () => setModalVisible(!isModalVisible);

  return (
    <View className="flex-1 bg-gray-100 p-4">
      {/* Date Pickers */}
      <View className="flex-row justify-between mb-4">
        <TouchableOpacity
          className="flex-1 bg-gray-200 py-2 rounded flex-row items-center justify-between px-2 mr-2"
          onPress={() => setStartDatePickerOpen(true)}
        >
          <Text className="text-gray-800">
            {startDate ? startDate.toDateString() : 'Select start date'}
          </Text>
          <Icon name="calendar" size={20} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 bg-gray-200 py-2 rounded flex-row items-center justify-between px-2"
          onPress={() => setEndDatePickerOpen(true)}
        >
          <Text className="text-gray-800">
            {endDate ? endDate.toDateString() : 'Select end date'}
          </Text>
          <Icon name="calendar" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      {isStartDatePickerOpen && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setStartDatePickerOpen(false);
            if (selectedDate) setStartDate(selectedDate);
          }}
        />
      )}

      {isEndDatePickerOpen && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setEndDatePickerOpen(false);
            if (selectedDate) setEndDate(selectedDate);
          }}
        />
      )}

      <TouchableOpacity
        className="bg-red-500 rounded py-2 mb-4"
        onPress={fetchData}
        disabled={loading}
      >
        <Text className="text-center text-lg font-bold text-white">
          {loading ? 'Loading...' : 'Done'}
        </Text>
      </TouchableOpacity>

      {/* Summary Section */}
      {summary && (
        <View className="flex-row flex-wrap justify-between mb-4">
          <View className="bg-orange-500 w-[30%] py-4 mb-4 rounded items-center">
            <Text className="text-white text-lg font-bold">{summary.total_cash}</Text>
            <Text className="text-white text-sm">Total Cash</Text>
          </View>
          <View className="bg-orange-500 w-[30%] py-4 mb-4 rounded items-center">
            <Text className="text-white text-lg font-bold">{summary.total_upi}</Text>
            <Text className="text-white text-sm">Total UPI</Text>
          </View>
          <View className="bg-orange-500 w-[30%] py-4 mb-4 rounded items-center">
            <Text className="text-white text-lg font-bold">{summary.total_card}</Text>
            <Text className="text-white text-sm">Total Card</Text>
          </View>
          <View className="bg-orange-500 w-[48%] py-4 rounded items-center">
            <Text className="text-white text-lg font-bold">{summary.total_due}</Text>
            <Text className="text-white text-sm">Total Due</Text>
          </View>
          <View className="bg-orange-500 w-[48%] py-4 rounded items-center">
            <Text className="text-white text-lg font-bold">{summary.total_collection}</Text>
            <Text className="text-white text-sm">Total Collection</Text>
          </View>
        </View>
      )}

      {/* Orders */}
      <Text className="text-lg font-semibold mb-2">Order List</Text>
      <FlatList
        data={orders}
        keyExtractor={(item, index) => item?.order_id?.toString() ?? index.toString()}
        renderItem={({ item }) => {
          const firstPayment = item.payments?.[0];
          const due = item.due_details || {};
          return (
            <TouchableOpacity
              className="bg-white shadow rounded p-4 mb-4"
              onPress={() => {
                setSelectedCard(item);
                toggleModal();
              }}
            >
              <View className="flex-row justify-between">
                <Text className="font-bold">{item.table_name}</Text>
                <Text className="text-gray-600">{item.created_at}</Text>
              </View>
              <View className="flex-row flex-wrap mt-2">
                <View className="bg-red-500 w-[30%] rounded px-2 py-2 ml-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{item.total_amount}</Text>
                  <Text className="text-white text-sm font-bold text-center">Total Amount</Text>
                </View>
                <View className="bg-red-500 w-[30%] rounded px-2 py-2 ml-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{item.final_amount}</Text>
                  <Text className="text-white text-sm font-bold text-center">Discounted Amount</Text>
                </View>
                <View className="bg-red-500 w-[30%] rounded px-2 ml-2 py-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{item.paid_amount}</Text>
                  <Text className="text-white text-sm font-bold text-center">Paid Amount</Text>
                </View>
                <View className="bg-red-500 w-[30%] rounded px-2 py-2 ml-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{firstPayment?.payment_method ?? "N/A"}</Text>
                  <Text className="text-white text-sm font-bold text-center">Payment Method</Text>
                </View>
                <View className="bg-red-500 w-[30%] rounded px-2 py-2 ml-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{due.due_amount ?? "0"}</Text>
                  <Text className="text-white text-sm font-bold text-center">Due Amount</Text>
                </View>
                <View className="bg-red-500 w-[30%] rounded px-2 py-2 ml-2 mb-2">
                  <Text className="text-white text-base font-bold text-center">{due.customer_name ?? "Unknown"}</Text>
                  <Text className="text-white text-sm font-bold text-center">Responsible</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Modal */}
      {selectedCard && (
        <Modal
          visible={isModalVisible}
          transparent
          animationType="slide"
          onRequestClose={toggleModal}
        >
          <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
            <View className="bg-white rounded p-4 w-4/5">
              <Text className="text-lg font-bold mb-4">Order Details</Text>
              <Text className="mb-2">Table Name: {selectedCard.table_name}</Text>
              <Text className="mb-2">Date: {selectedCard.created_at}</Text>
              <Text className="mb-2">Total Amount: {selectedCard.total_amount}</Text>
              <Text className="mb-2">Discounted Amount: {selectedCard.final_amount}</Text>
              <Text className="mb-2">Paid Amount: {selectedCard.paid_amount}</Text>
              <Text className="mb-2">Payment Method: {selectedCard.payments?.[0]?.payment_method ?? "N/A"}</Text>
              <Text className="mb-2">Due Amount: {selectedCard.due_details?.due_amount ?? 0}</Text>
              <Text className="mb-4">Responsible: {selectedCard.due_details?.customer_name ?? "Unknown"}</Text>

              <Text className="text-lg font-bold mb-2">Dishes</Text>
              {selectedCard.order_items?.map((dish, index) => (
                <View
                  key={index}
                  className="flex-row justify-between items-center border-b border-gray-200 py-2"
                >
                  <Text>{dish.dish_name}</Text>
                  <Text>{dish.quantity} x {dish.price}</Text>
                </View>
              ))}
              <TouchableOpacity
                className="bg-red-500 rounded mt-4 py-2"
                onPress={toggleModal}
              >
                <Text className="text-center text-white">Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default PaymentSummaryPage;
