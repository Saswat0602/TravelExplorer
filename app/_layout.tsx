import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { databaseService } from '../database';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { persistor, store } from '../store';
import { setAuthenticated, setOnboardingComplete } from '../store/slices/authSlice';
import { setUser } from '../store/slices/userSlice';

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <RootLayoutNav />
      </PersistGate>
    </Provider>
  );
}

function RootLayoutNav() {
  const dispatch = useAppDispatch();
  const { isOnboardingComplete, isAuthenticated } = useAppSelector((state: any) => state.auth);
  const { user } = useAppSelector((state: any) => state.user);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize database
      await databaseService.init();

      // Check if user exists
      const existingUser = await databaseService.getUser();
      if (existingUser) {
        dispatch(setUser(existingUser));
        dispatch(setAuthenticated(true));
        dispatch(setOnboardingComplete());
      }
    } catch (error) {
      console.error('App initialization error:', error);
    }
  };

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
