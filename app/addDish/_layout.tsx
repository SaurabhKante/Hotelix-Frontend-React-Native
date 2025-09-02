import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
const Stack = createStackNavigator();
import ManageDishesScreen from './index';
import ManageSubDishesScreen from './addDishes';

export default function AddDishRootLayout() {
  return (
    <Stack.Navigator>
    <Stack.Screen 
      name="ManageDishes" 
      component={ManageDishesScreen} 
      options={{ title: 'Manage Dishes' }} 
    />
    <Stack.Screen 
      name="addDishes" 
      component={ManageSubDishesScreen} 
      options={{ title: 'Add Dishes' }} 
    />
  </Stack.Navigator>
  );
}
