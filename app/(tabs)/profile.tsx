import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CustomHeader } from '../../components/CustomHeader';
import { ExpenseSummary } from '../../components/ExpenseSummary';
import { databaseService } from '../../database';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useTheme } from '../../hooks/useThemeColor';
import { logout } from '../../store/slices/authSlice';
import { clearUser, updateUser } from '../../store/slices/userSlice';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state: any) => state.user);
  const [isLoading, setIsLoading] = useState(false);

  const handleImagePicker = async (type: 'profile' | 'cover') => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: type === 'profile' ? [1, 1] : [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setIsLoading(true);
        const imageUri = result.assets[0].uri;
        
        // Update user with new image
        const updatedUser = {
          ...user,
          [type === 'profile' ? 'profilePicture' : 'coverPicture']: imageUri,
        };
        
        dispatch(updateUser(updatedUser));
        setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to update image. Please try again.');
    }
  };

  const handleClearDatabase = () => {
    Alert.alert(
      '🗑️ Clear All Data',
      'This will permanently delete ALL your data including:\n\n• User profile and settings\n• All trips and itineraries\n• Wishlist and saved places\n• Expense records and categories\n• Search history\n• Weather data\n• App preferences\n\n⚠️ This action cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoading(true);
              console.log('🗑️ Starting data clearing process...');
              
              // Clear all database data
              await databaseService.clearAllData();
              
              // Clear Redux state
              dispatch(logout());
              dispatch(clearUser());
              
              console.log('✅ All data cleared successfully');
              
              Alert.alert(
                '✅ Data Cleared Successfully',
                'All your data has been permanently deleted. The app will restart to the welcome screen.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      router.replace('/onboarding' as any);
                    }
                  }
                ]
              );
            } catch (error) {
              console.error('❌ Error clearing database:', error);
              Alert.alert(
                '❌ Error', 
                'Failed to clear data. Please try again or restart the app.'
              );
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          onPress: () => {
            dispatch(logout());
            dispatch(clearUser());
            router.replace('/onboarding' as any);
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: 'settings-outline',
      title: 'Settings',
      onPress: () => router.push('/settings' as any),
    },
    {
      icon: 'help-circle-outline',
      title: 'Help & Support',
      onPress: () => Alert.alert('Help', 'Help and support coming soon!'),
    },
    {
      icon: 'information-circle-outline',
      title: 'About',
      onPress: () => Alert.alert('About', 'Travel Explorer v1.0.0'),
    },
    {
      icon: 'log-out-outline',
      title: 'Logout',
      onPress: handleLogout,
    },
    {
      icon: 'trash-outline',
      title: 'Clear All Data',
      onPress: handleClearDatabase,
      destructive: true,
    },
  ];

  const stats = [
    { label: 'Trips', value: user?.totalTrips || 0, icon: 'airplane-outline' },
    { label: 'Places', value: user?.totalPlaces || 0, icon: 'location-outline' },
    { label: 'Days', value: 42, icon: 'calendar-outline' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CustomHeader title="Profile" />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Cover Photo Section */}
        <View style={styles.coverSection}>
          {user?.coverPicture ? (
            <Image source={{ uri: user.coverPicture }} style={styles.coverImage} />
          ) : (
            <LinearGradient
              colors={[theme.primary, theme.primary + '80']}
              style={styles.coverGradient}
            />
          )}
          <TouchableOpacity
            style={styles.coverEditButton}
            onPress={() => handleImagePicker('cover')}
            disabled={isLoading}
          >
            <Ionicons name="camera" size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Profile Info Section */}
        <View style={styles.profileInfoSection}>
          <View style={styles.profileImageContainer}>
            {user?.profilePicture ? (
              <Image source={{ uri: user.profilePicture }} style={styles.profileImage} />
            ) : (
              <View style={[styles.profileImagePlaceholder, { backgroundColor: theme.primary }]}>
                <Text style={[styles.profileImageText, { color: 'white' }]}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <TouchableOpacity
              style={[styles.profileEditButton, { backgroundColor: theme.primary }]}
              onPress={() => handleImagePicker('profile')}
              disabled={isLoading}
            >
              <Ionicons name="camera" size={16} color="white" />
            </TouchableOpacity>
          </View>

          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: theme.text }]}>
              {user?.name || 'User'}
            </Text>
            <Text style={[styles.userBio, { color: theme.textSecondary }]}>
              {user?.bio || 'Travel enthusiast exploring the world one destination at a time ✈️'}
            </Text>
            <View style={styles.userLocation}>
              <Ionicons name="location-outline" size={16} color={theme.textSecondary} />
              <Text style={[styles.locationText, { color: theme.textSecondary }]}>
                {user?.location || 'Global Explorer'}
              </Text>
            </View>
            <Text style={[styles.joinDate, { color: theme.textSecondary }]}>
              Member since {user?.joinDate || '2024'}
            </Text>
          </View>
        </View>

        {/* Stats Section */}
        <View style={[styles.statsSection, { backgroundColor: theme.card }]}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Ionicons name={stat.icon as any} size={24} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.text }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.menuItem, { backgroundColor: theme.card }]}
              onPress={item.onPress}
              disabled={isLoading && item.title === 'Clear All Data'}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons
                  name={item.icon as any}
                  size={24}
                  color={item.destructive ? theme.error : theme.textSecondary}
                />
                <Text
                  style={[
                    styles.menuItemText,
                    { color: item.destructive ? theme.error : theme.text },
                  ]}
                >
                  {isLoading && item.title === 'Clear All Data' ? 'Clearing...' : item.title}
                </Text>
              </View>
              {isLoading && item.title === 'Clear All Data' ? (
                <ActivityIndicator size="small" color={theme.error} />
              ) : (
                <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Expense Summary Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Expense Summary</Text>
            <TouchableOpacity onPress={() => router.push('/expense-details')}>
              <Text style={[styles.viewAllText, { color: theme.tint }]}>View All</Text>
            </TouchableOpacity>
          </View>
          <ExpenseSummary
            userId={user?.id || 1}
            onExpensePress={(expense) => {
              // Navigate to expense details or trip details
              router.push(`/trip/${expense.tripId}`);
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  coverSection: {
    height: 200,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  coverGradient: {
    width: '100%',
    height: '100%',
  },
  coverEditButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 8,
  },
  profileInfoSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    marginTop: -50,
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'white',
  },
  profileImagePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    fontSize: 36,
    fontWeight: 'bold',
  },
  profileEditButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 15,
    padding: 6,
    borderWidth: 2,
    borderColor: 'white',
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  userBio: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  userLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    marginLeft: 4,
  },
  joinDate: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  statsSection: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuSection: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 12,
  },
  section: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
}); 