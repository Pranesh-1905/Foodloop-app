import { createNativeStackNavigator } from "@react-navigation/native-stack";

import FoodDetailsScreen from "../screens/home/FoodDetailsScreen";
import HomeScreen from "../screens/home/HomeScreen";
import FavoritesScreen from "../screens/home/FavoritesScreen";
import RestaurantProfileScreen from "../screens/restaurant/RestaurantProfileScreen";
import OrderHistoryScreen from "../screens/orders/OrderHistoryScreen";
import OrderDetailsScreen from "../screens/orders/OrderDetailsScreen";
import UserProfileScreen from "../screens/profile/UserProfileScreen";
import RestaurantDashboardScreen from "../screens/restaurant/RestaurantDashboardScreen";
import RestaurantOrdersScreen from "../screens/restaurant/RestaurantOrdersScreen";
import RestaurantAnalyticsScreen from "../screens/restaurant/RestaurantAnalyticsScreen";
import AddFoodScreen from "../screens/restaurant/AddFoodScreen";
import ManageFoodScreen from "../screens/restaurant/ManageFoodScreen";
import EditRestaurantProfileScreen from "../screens/restaurant/EditRestaurantProfileScreen";
import QRScannerScreen from "../screens/restaurant/QRScannerScreen";
import CheckoutScreen from "../screens/payments/CheckoutScreen";
import PaymentSuccessScreen from "../screens/payments/PaymentSuccessScreen";
import PaymentFailedScreen from "../screens/payments/PaymentFailedScreen";
import WalletScreen from "../screens/payments/WalletScreen";

const Stack = createNativeStackNavigator();

export default function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: "FoodLoop",
        }}
      />
      <Stack.Screen
        name="FoodDetails"
        component={FoodDetailsScreen}
        options={{
          title: "Food details",
        }}
      />
      <Stack.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: "Favorite Restaurants",
        }}
      />
      <Stack.Screen
        name="RestaurantProfile"
        component={RestaurantProfileScreen}
        options={{
          title: "Restaurant",
        }}
      />
      <Stack.Screen
        name="Orders"
        component={OrderHistoryScreen}
        options={{
          title: "My Orders",
        }}
      />
      <Stack.Screen
        name="OrderDetails"
        component={OrderDetailsScreen}
        options={{
          title: "Order Details",
        }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          title: "My Profile",
        }}
      />
      <Stack.Screen
        name="RestaurantDashboard"
        component={RestaurantDashboardScreen}
        options={{
          title: "Dashboard",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="RestaurantOrders"
        component={RestaurantOrdersScreen}
        options={{
          title: "Orders",
        }}
      />
      <Stack.Screen
        name="RestaurantAnalytics"
        component={RestaurantAnalyticsScreen}
        options={{
          title: "Analytics",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AddFood"
        component={AddFoodScreen}
        options={{
          title: "Add Food Item",
        }}
      />
      <Stack.Screen
        name="ManageFood"
        component={ManageFoodScreen}
        options={{
          title: "Manage Food Items",
        }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditRestaurantProfileScreen}
        options={{
          title: "Edit Restaurant",
        }}
      />
      <Stack.Screen
        name="QRScanner"
        component={QRScannerScreen}
        options={{
          title: "Scan QR Code",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          title: "Checkout",
        }}
      />
      <Stack.Screen
        name="PaymentSuccess"
        component={PaymentSuccessScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PaymentFailed"
        component={PaymentFailedScreen}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          title: "Wallet",
        }}
      />
    </Stack.Navigator>
  );
}
