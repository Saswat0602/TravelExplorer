import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { databaseService } from '../database';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { calendarService } from '../services/calendarService';
import { store } from '../store';
import { setAuthenticated, setLoading, setOnboardingComplete } from '../store/slices/authSlice';
import { setUser } from '../store/slices/userSlice';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutNav />
    </Provider>
  );
}

function RootLayoutNav() {
  const dispatch = useAppDispatch();

  // Get Redux state with proper error handling
  const authState = useAppSelector((state: any) => state?.auth);
  const userState = useAppSelector((state: any) => state?.user);

  // Provide default values if state is null
  const { isOnboardingComplete = false, isAuthenticated = false, isLoading = true } = authState || {};
  // const { user } = userState || {}; // Unused for now


  const [hasInitialized, setHasInitialized] = useState(false);

  const initializeApp = useCallback(async () => {
    try {
      dispatch(setLoading(true));
      await databaseService.init();
      
      // Initialize calendar service (non-blocking)
      calendarService.initialize().catch(error => {
        console.log('Calendar service initialization failed (non-critical):', error.message);
      });
      
      const existingUser = await databaseService.getUser();

      if (existingUser) {
        try {
          dispatch(setUser(existingUser));
          dispatch(setAuthenticated(true));
          dispatch(setOnboardingComplete());
        } catch (reduxError) {
          console.error('❌ Redux dispatch error during initialization:', reduxError);
        }
      } else {
      }
    } catch (error) {
      console.error('❌ App initialization error:', error);
    } finally {
      dispatch(setLoading(false));
    }
  }, [dispatch]);

  useEffect(() => {
    // Initialize once when component mounts
    if (!hasInitialized) {
      setHasInitialized(true);
      initializeApp();
    }
  }, [hasInitialized, initializeApp]);

  // Show loading screen while initializing
  if (isLoading) {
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

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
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
            <Stack.Screen name="(tabs)" options={{
              headerShown: false,
            }} />

            <Stack.Screen
              name="search"
              options={{
                title: 'Search Cities',
                presentation: 'modal',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="city/[cityId]"
              options={{
                title: 'City Details',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="city/[cityId]/places"
              options={{
                title: 'Places',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="place/[placeId]"
              options={{
                title: 'Place Details',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="trip/[tripId]"
              options={{
                title: 'Trip Details',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="create-trip"
              options={{
                title: 'Create Trip',
                presentation: 'modal',
                headerShown: true,
              }}
            />
            <Stack.Screen
              name="settings"
              options={{
                title: 'Settings',
                headerShown: true,
              }}
            />
          </>
        )}
      </Stack>
    </>
  );
}
