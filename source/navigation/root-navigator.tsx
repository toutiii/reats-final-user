import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { hydrateAuth, setHydrated } from "@/store/slices/auth";
import { clearPersistedAuth, loadPersistedAuth, persistAuth } from "@/store/authPersistence";

import AuthNavigator from "./auth-navigator";
import MainNavigator from "./main-navigator";

const Stack = createStackNavigator();

const RootNavigator = () => {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((state) => state.auth);
  const { isAuthenticated, isHydrated, status } = authState;

  useEffect(() => {
    const restore = async () => {
      const persisted = await loadPersistedAuth();
      if (persisted?.accessToken) {
        dispatch(hydrateAuth(persisted));
      } else {
        dispatch(setHydrated());
      }
    };

    restore();
  }, [dispatch]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    if (isAuthenticated) {
      persistAuth(authState);
    } else if (status === "unauthenticated") {
      clearPersistedAuth();
    }
  }, [isAuthenticated, isHydrated, status, authState]);

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0f1c",
        }}
      >
        <ActivityIndicator size="large" color="#FF6347" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated
? (
          <Stack.Screen name="Main" component={MainNavigator} />
        )
: (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
