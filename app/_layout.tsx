import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { databaseService } from '../database';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { store } from '../store';
import { setAuthenticated, setLoading, setOnboardingComplete } from '../store/slices/authSlice';
import { setUser } from '../store/slices/userSlice';

export default function RootLayout() {
  console.log('🔄 RootLayout: Rendering');
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  );
}

function RootLayoutNav() {
  console.log('🔄 RootLayoutNav: Component rendering - START');
  const dispatch = useAppDispatch();
  
  // Add null checks for state with error handling
  let authState, userState;
  
  try {
    authState = useAppSelector((state: any) => state?.auth);
    userState = useAppSelector((state: any) => state?.user);
    console.log('📊 RootLayoutNav: Redux state accessed - authState:', authState, 'userState:', userState);
  } catch (error) {
    console.error('❌ RootLayoutNav: Error accessing Redux state:', error);
    authState = null;
    userState = null;
  }
  
  // Provide default values if state is null
  const { isOnboardingComplete = false, isAuthenticated = false, isLoading = true } = authState || {};
  const { user } = userState || {};
  
  console.log('📊 RootLayoutNav: State values - isLoading:', isLoading, 'isOnboardingComplete:', isOnboardingComplete, 'isAuthenticated:', isAuthenticated, 'user:', user);
  
  // Track if initialization has been called
  const [hasInitialized, setHasInitialized] = React.useState(false);

  useEffect(() => {
    console.log('🔄 RootLayoutNav: useEffect triggered - hasInitialized:', hasInitialized);
    // Initialize once when component mounts
    if (!hasInitialized) {
      console.log('🚀 RootLayoutNav: Starting initialization');
      setHasInitialized(true);
      initializeApp();
    }
  }, [hasInitialized]);

  const initializeApp = async () => {
    console.log('🔄 initializeApp: Starting...');
    try {
      console.log('🔄 initializeApp: Dispatching setLoading(true)');
      dispatch(setLoading(true));
      console.log('🔄 Starting app initialization...');
      
      // Initialize database
      console.log('🔄 initializeApp: Initializing database...');
      await databaseService.init();
      console.log('✅ Database initialized');

      // Check if user exists
      console.log('🔄 initializeApp: Checking for existing user...');
      const existingUser = await databaseService.getUser();
      console.log('🔍 Checking for existing user:', existingUser);
      
      if (existingUser) {
        console.log('✅ Found existing user:', existingUser.name);
        try {
          console.log('🔄 initializeApp: Dispatching Redux actions...');
          dispatch(setUser(existingUser));
          console.log('✅ setUser dispatched');
          dispatch(setAuthenticated(true));
          console.log('✅ setAuthenticated dispatched');
          dispatch(setOnboardingComplete());
          console.log('✅ setOnboardingComplete dispatched');
          console.log('✅ Redux state updated successfully');
        } catch (reduxError) {
          console.error('❌ Redux dispatch error during initialization:', reduxError);
          // If Redux fails, we'll still show the main app and let the user continue
        }
      } else {
        console.log('❌ No existing user found, will show onboarding');
      }
    } catch (error) {
      console.error('❌ App initialization error:', error);
    } finally {
      console.log('🔄 initializeApp: Dispatching setLoading(false)');
      dispatch(setLoading(false));
      console.log('✅ App initialization complete');
    }
  };

  // Show loading screen while initializing
  if (isLoading) {
    console.log('🔄 RootLayoutNav: Showing loading screen');
    return (
      <>
        <StatusBar style="auto" />
        <View style={{ 
          flex: 1, 
          justifyContent: 'center', 
          alignItems: 'center', 
          backgroundColor: '#fff' 
        }}>
          <Text style={{ fontSize: 18, color: '#333', marginBottom: 10 }}>
            Travel Explorer
          </Text>
          <Text style={{ fontSize: 14, color: '#666' }}>
            Loading...
          </Text>
        </View>
      </>
    );
  }

  console.log('🔄 RootLayoutNav: Rendering main app - isOnboardingComplete:', isOnboardingComplete, 'isAuthenticated:', isAuthenticated);
  return (
    <>
      <StatusBar style="auto" />
      <Stack>
        {!isOnboardingComplete ? (
          <Stack.Screen
            name="onboarding"
            options={{
              headerShown: false,
            }}
          />
        ) : !isAuthenticated ? (
          <Stack.Screen
            name="setup-profile"
            options={{
              headerShown: false,
            }}
          />
        ) : (
          <>
            <Stack.Screen name="(tabs)" />

            <Stack.Screen
              name="search"
              options={{
                title: 'Search Cities',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="city/[cityId]"
              options={{
                title: 'City Details',
              }}
            />
            <Stack.Screen
              name="city/[cityId]/places"
              options={{
                title: 'Places',
              }}
            />
            <Stack.Screen
              name="place/[placeId]"
              options={{
                title: 'Place Details',
              }}
            />
            <Stack.Screen
              name="wishlist"
              options={{
                title: 'My Wishlist',
              }}
            />
            <Stack.Screen
              name="trips"
              options={{
                title: 'My Trips',
              }}
            />
            <Stack.Screen
              name="trip/[tripId]"
              options={{
                title: 'Trip Details',
              }}
            />
            <Stack.Screen
              name="create-trip"
              options={{
                title: 'Create Trip',
                presentation: 'modal',
              }}
            />
            <Stack.Screen
              name="profile"
              options={{
                title: 'Profile',
              }}
            />
            <Stack.Screen
              name="settings"
              options={{
                title: 'Settings',
              }}
            />
          </>
        )}
      </Stack>
    </>
  );
}
