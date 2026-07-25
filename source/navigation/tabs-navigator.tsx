import CartScreen from "@/screens/main/cart";
import HomeScreen from "@/screens/main/home";
import ProfileScreen from "@/screens/main/profile";
import MapScreen from "@/screens/main/map";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { TabParamList } from "@/types/navigation";
import CustomTabBar from "@/components/common/tab-bar";
import { TabBarScrollProvider } from "@/components/common/tab-bar/scroll-context";
import React from "react";

const Tab = createBottomTabNavigator<TabParamList>();

export const TabsNavigator = () => {
  return (
    <TabBarScrollProvider>
      <Tab.Navigator
        initialRouteName="Home"
        tabBar={(props) => <CustomTabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Accueil",
          tabBarAccessibilityLabel: "Écran d'accueil",
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          tabBarLabel: "Carte",
          tabBarAccessibilityLabel: "Restaurants sur la carte",
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          tabBarLabel: "Panier",
          tabBarAccessibilityLabel: "Mon panier",
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profil",
          tabBarAccessibilityLabel: "Mon profil",
        }}
        />
      </Tab.Navigator>
    </TabBarScrollProvider>
  );
};

export default TabsNavigator;
