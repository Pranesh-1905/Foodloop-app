import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { restoreSession } from "../redux/authSlice";
import SplashScreen from "../screens/auth/SplashScreen";
import AppStack from "./AppStack";
import AuthStack from "./AuthStack";

export default function RootNavigator() {
  const dispatch = useDispatch();
  const { isAuthenticated, restoring } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (restoring) {
    return <SplashScreen />;
  }

  return isAuthenticated ? <AppStack /> : <AuthStack />;
}
