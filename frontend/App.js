import "react-native-gesture-handler";
import { Provider as ReduxProvider } from "react-redux";
import { NavigationContainer } from "@react-navigation/native";
import { Provider as PaperProvider } from "react-native-paper";
import { StripeProvider } from "@stripe/stripe-react-native";
import Toast from "react-native-toast-message";
import { StatusBar } from "expo-status-bar";

import RootNavigator from "./src/navigation/RootNavigator";
import { store } from "./src/redux/store";
import { theme } from "./src/constants/theme";

// Using a test publishable key for Stripe
const STRIPE_PUBLISHABLE_KEY = "pk_test_51TXFumPQYUIjUcjPLkZmBgDP3I3I76VUvfPzvATUvTwnLnqva2KduXv3cUMzmPUxYNl2R15XSrD6aYB4owIzfQKr00WXeYdRBC";

export default function App() {
  return (
    <ReduxProvider store={store}>
      <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
        <PaperProvider theme={theme}>
          <NavigationContainer>
            <RootNavigator />
          </NavigationContainer>
          <Toast />
          <StatusBar style="auto" />
        </PaperProvider>
      </StripeProvider>
    </ReduxProvider>
  );
}
