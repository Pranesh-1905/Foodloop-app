import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_TOKEN_KEY = "foodloop.authToken";
const AUTH_USER_KEY = "foodloop.authUser";

export const saveSession = async ({ token, user }) => {
  await AsyncStorage.multiSet([
    [AUTH_TOKEN_KEY, token],
    [AUTH_USER_KEY, JSON.stringify(user)],
  ]);
};

export const getStoredSession = async () => {
  const [[, token], [, userJson]] = await AsyncStorage.multiGet([
    AUTH_TOKEN_KEY,
    AUTH_USER_KEY,
  ]);

  return {
    token,
    user: userJson ? JSON.parse(userJson) : null,
  };
};

export const clearStoredSession = async () => {
  await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
};
