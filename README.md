🍽️ Hotelix Frontend

Hotelix is a restaurant management system built with React Native (Expo) and styled using Tailwind CSS.
It provides an intuitive mobile interface for managing tables, dishes, orders, payments, expenses, and dues, helping restaurants streamline operations and improve efficiency.

🚀 Features

🏠 Home Page

View all restaurant tables with pending orders and bills.

Add new tables with seat configurations.

🍔 Dish Management

Manage dishes with name, description, and price ranges.

Organize dishes into sections for easy navigation.

🧾 Orders Management

View and manage orders for each table.

Add or remove dishes dynamically.

Apply discounts and settle payments.

Supports Cash, Card, UPI, Due, and Split Payments.

💰 Payment Summary

View complete payment and order history.

Filter by date range.

Aggregated summary of cash, UPI, card, due, and total collection.

📉 Expense Tracker

Add and track restaurant expenses.

Filter expenses by custom date ranges.

Manage payment modes: Cash, Online, Due.

📌 Due Management

Track unpaid bills with customer name and mobile number.

Manage and complete pending payments.

⚠️ Error Handling

User-friendly validation messages for incomplete or incorrect inputs.

📱 Screenshots
Home Page
<img width="574" height="961" alt="Home page" src="https://github.com/user-attachments/assets/020da379-9bf9-4fb0-aaf8-877bf3cae879" />

Manage Dishes
<img width="582" height="1280" alt="Dishes Page" src="https://github.com/user-attachments/assets/ae039fc9-7247-4186-873b-4afb39113687" />

Orders Page
<img width="582" height="1280" alt="Orders Page" src="https://github.com/user-attachments/assets/f82a94fe-9c6c-4f21-8dcd-a0b49af50dd8" />

Payment Summary
<img width="582" height="1280" alt="Payment Summary page" src="https://github.com/user-attachments/assets/cbd94ae6-472e-4520-a055-cbc5dc6192b6" />

Expense Tracker
<img width="582" height="1280" alt="Expense Management Page" src="https://github.com/user-attachments/assets/ba177b76-73cb-4555-9b2f-4f43fd148328" />

Due Management
<img width="582" height="1280" alt="Due Management Page" src="https://github.com/user-attachments/assets/3685c2f7-27e8-4e00-a1dd-e8917fe26c92" />

Error Notification
<img width="582" height="1280" alt="Error Notified Page" src="https://github.com/user-attachments/assets/baa1e957-edea-4bc6-aea2-6cbb4a9e2c63" />

🛠️ Tech Stack

React Native (Expo) – for cross-platform mobile app development.

Tailwind CSS – for modern, utility-first styling.

Axios – for API requests.

Context API / State Management – for handling global state.

🔑 Environment Variables
constants\BaseUrl.ts
const baseUrl = "http://your-server-ip:your-backend-port";  #If node.js then 4012 and for spring boot 8080



# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
