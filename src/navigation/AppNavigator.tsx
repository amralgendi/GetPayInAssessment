import React, { useState, useEffect, useRef, useCallback } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import {
  logout,
  useAuth,
  useAuthenticatedAuth,
} from "../features/auth/authSlice";

import LoginScreen from "../screens/LoginScreen";
import ProductsScreen from "../screens/ProductsScreen";
import CategoryScreen from "../screens/CategoryScreen";
import LockScreen from "../screens/LockScreen";
import {
  AppState,
  PanResponder,
  View,
  AppStateStatus,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
} from "react-native";

const AuthStack = createNativeStackNavigator();
const MainTab = createBottomTabNavigator();

const MainNavigator = () => {
  const dispatch = useAppDispatch();
  const { user } = useAuthenticatedAuth();
  return (
    <MainTab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1e1e1e" },
        headerTintColor: "#fff",
        tabBarStyle: { backgroundColor: "#1e1e1e", borderTopColor: "#333" },
        tabBarActiveTintColor: "#6200ee",
        tabBarInactiveTintColor: "#888",
        headerRight: () => (
          <View style={styles.headerRightContainer}>
            <Image source={{ uri: user.image }} style={styles.avatar} />
            <TouchableOpacity onPress={() => dispatch(logout())}>
              <Text style={{ color: "#bb86fc" }}>Logout</Text>
            </TouchableOpacity>
          </View>
        ),
      }}
    >
      <MainTab.Screen name="Products" component={ProductsScreen} />
      <MainTab.Screen name="Categories" component={CategoryScreen} />
    </MainTab.Navigator>
  );
};

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
  </AuthStack.Navigator>
);

const INACTIVITY_TIMEOUT = 30000; // 30 seconds

const AppNavigator = () => {
  const { isAuthenticated } = useAuth();
  const [isLocked, setLocked] = useState(false);
  const timerId = useRef<NodeJS.Timeout | null>(null);

  const appState = useRef(AppState.currentState);

  const resetTimer = useCallback(() => {
    if (timerId.current) {
      clearTimeout(timerId.current);
    }
    if (isAuthenticated) {
      timerId.current = setTimeout(() => {
        setLocked(true);
      }, INACTIVITY_TIMEOUT);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextAppState: AppStateStatus) => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active"
        ) {
          resetTimer();
        }
        appState.current = nextAppState;
      }
    );

    return () => {
      subscription.remove();
    };
  }, [resetTimer]);

  useEffect(() => {
    resetTimer();
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, [isAuthenticated, resetTimer]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        resetTimer();
        return false;
      },
      onMoveShouldSetPanResponder: () => {
        resetTimer();
        return false;
      },
    })
  ).current;

  const handleUnlock = () => {
    setLocked(false);
    resetTimer();
  };

  return (
    <View style={{ flex: 1 }} {...panResponder.panHandlers}>
      <NavigationContainer>
        {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
      </NavigationContainer>
      {isLocked && <LockScreen onUnlock={handleUnlock} />}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRightContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 15,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#444",
  },
});

export default AppNavigator;
