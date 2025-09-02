import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Import your drawer screens
import RestaurantTablesScreen from './index'; 
import TableManagementScreen from './addTable';
import AddDishRootLayout from './addDish/_layout';
import PaymentSummaryPage from './paymentSummary/index';
import DueBills from './dueBills/index';
import ExpenseTracker from './expenseTracker/index';

// Import your stack-only screens
import OrderSummary from './home/orders';
import SelectedOrder from './home/selectOrder';

// Create Navigators
const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

// Stack Navigator for hidden screens
const StackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Drawer" component={DrawerNavigator} />
      <Stack.Screen name="orders" component={OrderSummary} />
      <Stack.Screen name="selectOrder" component={SelectedOrder} />
    </Stack.Navigator>
  );
};

// Drawer Navigator (Main Menu)
const DrawerNavigator = () => {
  return (
    <Drawer.Navigator>
      <Drawer.Screen
        name="home"
        component={RestaurantTablesScreen}
        options={{ drawerLabel: 'Home', title: 'Home' }}
      />
      <Drawer.Screen
        name="addTable"
        component={TableManagementScreen}
        options={{ drawerLabel: 'Add Table', title: 'Add Table' }}
      />
      <Drawer.Screen
        name="addDish"
        component={AddDishRootLayout}
        options={{ drawerLabel: 'Add Dish', title: 'Add Dish' }}
      />
      <Drawer.Screen
        name="paymentSummary"
        component={PaymentSummaryPage}
        options={{ drawerLabel: 'Payment Summary', title: 'Payment Summary' }}
      />
      <Drawer.Screen
        name="dueBills"
        component={DueBills}
        options={{ drawerLabel: 'Due Manager', title: 'Due Manager' }}
      />
      <Drawer.Screen
        name="expenseTracker"
        component={ExpenseTracker}
        options={{ drawerLabel: 'Expense Tracker', title: 'Expense Tracker' }}
      />
    </Drawer.Navigator>
  );
};

// Root Component
const AppNavigator = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StackNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

export default AppNavigator;
