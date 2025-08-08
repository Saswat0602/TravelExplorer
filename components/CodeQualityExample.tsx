import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import {
    createButtonAccessibility,
    createInputAccessibility,
    createSwitchAccessibility,
    generateHint,
    generateLabel
} from '../utils/accessibility';
import { BORDER_RADIUS, COMMON_STYLES, SPACING, TYPOGRAPHY } from '../utils/designSystem';
import { PATTERNS, VALIDATION_SCHEMAS } from '../utils/validation';
import { ValidatedInput } from './ValidatedInput';

export function CodeQualityExample() {
  const theme = useTheme();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    bio: '',
  });
  const [validationResults, setValidationResults] = useState<{[key: string]: any}>({});
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleValidationChange = (field: string, result: any) => {
    setValidationResults(prev => ({ ...prev, [field]: result }));
  };

  const isFormValid = () => {
    return Object.values(validationResults).every(result => result.isValid);
  };

  const handleSubmit = () => {
    if (isFormValid()) {
      console.log('Form submitted:', formData);
    } else {
      console.log('Form has validation errors');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        Code Quality Improvements
      </Text>

      {/* Input Validation Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Input Validation
        </Text>
        
        <ValidatedInput
          label="Username"
          value={formData.username}
          onChangeText={(value) => handleInputChange('username', value)}
          rules={VALIDATION_SCHEMAS.USER_PROFILE.username}
          onValidationChange={(result) => handleValidationChange('username', result)}
          leftIcon="person"
          placeholder="Enter username"
          required
          {...createInputAccessibility(
            'Username field',
            'Enter your username',
            'Enter username'
          )}
        />

        <ValidatedInput
          label="Email"
          value={formData.email}
          onChangeText={(value) => handleInputChange('email', value)}
          rules={VALIDATION_SCHEMAS.USER_PROFILE.email}
          onValidationChange={(result) => handleValidationChange('email', result)}
          leftIcon="mail"
          placeholder="Enter email address"
          keyboardType="email-address"
          autoCapitalize="none"
          required
          {...createInputAccessibility(
            'Email field',
            'Enter your email address',
            'Enter email address'
          )}
        />

        <ValidatedInput
          label="Password"
          value={formData.password}
          onChangeText={(value) => handleInputChange('password', value)}
          rules={[
            { required: true, message: 'Password is required' },
            { minLength: 8, message: 'Password must be at least 8 characters' },
            { pattern: PATTERNS.PASSWORD, message: 'Password must contain uppercase, lowercase, number, and special character' },
          ]}
          onValidationChange={(result) => handleValidationChange('password', result)}
          leftIcon="lock-closed"
          placeholder="Enter password"
          secureTextEntry
          required
          {...createInputAccessibility(
            'Password field',
            'Enter your password',
            'Enter password'
          )}
        />

        <ValidatedInput
          label="Confirm Password"
          value={formData.confirmPassword}
          onChangeText={(value) => handleInputChange('confirmPassword', value)}
          rules={[
            { required: true, message: 'Please confirm your password' },
            {
              custom: (value) => value === formData.password,
              message: 'Passwords do not match',
            },
          ]}
          onValidationChange={(result) => handleValidationChange('confirmPassword', result)}
          leftIcon="lock-closed"
          placeholder="Confirm password"
          secureTextEntry
          required
          {...createInputAccessibility(
            'Confirm password field',
            'Confirm your password',
            'Confirm password'
          )}
        />

        <ValidatedInput
          label="Phone Number"
          value={formData.phone}
          onChangeText={(value) => handleInputChange('phone', value)}
          rules={VALIDATION_SCHEMAS.USER_PROFILE.phone}
          onValidationChange={(result) => handleValidationChange('phone', result)}
          leftIcon="call"
          placeholder="Enter phone number"
          keyboardType="phone-pad"
          {...createInputAccessibility(
            'Phone number field',
            'Enter your phone number',
            'Enter phone number'
          )}
        />

        <ValidatedInput
          label="Bio"
          value={formData.bio}
          onChangeText={(value) => handleInputChange('bio', value)}
          rules={[
            { maxLength: 200, message: 'Bio must be less than 200 characters' },
          ]}
          onValidationChange={(result) => handleValidationChange('bio', result)}
          leftIcon="document-text"
          placeholder="Tell us about yourself"
          multiline
          numberOfLines={3}
          {...createInputAccessibility(
            'Bio field',
            'Enter your bio',
            'Tell us about yourself'
          )}
        />

        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: isFormValid() ? theme.primary : theme.border,
            },
          ]}
          onPress={handleSubmit}
          disabled={!isFormValid()}
          {...createButtonAccessibility(
            generateLabel('Submit button', 'submit', 'form'),
            generateHint('submit', 'form'),
            !isFormValid()
          )}
        >
          <Ionicons 
            name="checkmark-circle" 
            size={20} 
            color={theme.buttonText} 
          />
          <Text style={[styles.submitButtonText, { color: theme.buttonText }]}>
            Submit Form
          </Text>
        </TouchableOpacity>
      </View>

      {/* Design System Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Design System
        </Text>

        <View style={styles.designTokens}>
          <View style={styles.tokenGroup}>
            <Text style={[styles.tokenTitle, { color: theme.text }]}>
              Spacing
            </Text>
            <View style={styles.spacingExamples}>
              {Object.entries(SPACING).map(([key, value]) => (
                <View key={key} style={styles.spacingExample}>
                  <View 
                    style={[
                      styles.spacingBox, 
                      { 
                        width: value, 
                        height: value,
                        backgroundColor: theme.primary 
                      }
                    ]} 
                  />
                  <Text style={[styles.tokenLabel, { color: theme.textSecondary }]}>
                    {key}: {value}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.tokenGroup}>
            <Text style={[styles.tokenTitle, { color: theme.text }]}>
              Typography
            </Text>
            <View style={styles.typographyExamples}>
              {Object.entries(TYPOGRAPHY).map(([key, value]) => (
                <Text 
                  key={key} 
                  style={[
                    styles.typographyExample,
                    {
                      fontSize: value.fontSize,
                      fontWeight: value.fontWeight as any,
                      lineHeight: value.lineHeight,
                      color: theme.text,
                    }
                  ]}
                >
                  {key}: {value.fontSize}px
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.tokenGroup}>
            <Text style={[styles.tokenTitle, { color: theme.text }]}>
              Border Radius
            </Text>
            <View style={styles.borderRadiusExamples}>
              {Object.entries(BORDER_RADIUS).map(([key, value]) => (
                <View key={key} style={styles.borderRadiusExample}>
                  <View 
                    style={[
                      styles.borderRadiusBox, 
                      { 
                        borderRadius: value,
                        backgroundColor: theme.primary 
                      }
                    ]} 
                  />
                  <Text style={[styles.tokenLabel, { color: theme.textSecondary }]}>
                    {key}: {value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Accessibility Section */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Accessibility
        </Text>

        <View style={styles.accessibilityExamples}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="moon" size={24} color={theme.text} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={theme.buttonText}
              {...createSwitchAccessibility(
                'Dark mode toggle',
                isDarkMode,
                'Toggle dark mode on or off'
              )}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons name="notifications" size={24} color={theme.text} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>
                Notifications
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor={theme.buttonText}
              {...createSwitchAccessibility(
                'Notifications toggle',
                notifications,
                'Toggle notifications on or off'
              )}
            />
          </View>

          <TouchableOpacity
            style={[styles.accessibilityButton, { backgroundColor: theme.primary }]}
            {...createButtonAccessibility(
              'Accessibility test button',
              'Test accessibility features'
            )}
          >
            <Ionicons name="accessibility" size={20} color={theme.buttonText} />
            <Text style={[styles.accessibilityButtonText, { color: theme.buttonText }]}>
              Test Accessibility
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Features Summary */}
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Code Quality Features
        </Text>
        
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Comprehensive input validation with custom rules
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Consistent design system with tokens
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Full accessibility support with ARIA labels
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Type-safe validation and error handling
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Reusable components with consistent styling
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.success} />
            <Text style={[styles.featureText, { color: theme.textSecondary }]}>
              Screen reader support and keyboard navigation
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  title: {
    fontSize: TYPOGRAPHY.h1.fontSize,
    fontWeight: TYPOGRAPHY.h1.fontWeight as any,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  section: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    ...COMMON_STYLES.card,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.h3.fontSize,
    fontWeight: TYPOGRAPHY.h3.fontWeight as any,
    marginBottom: SPACING.md,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
  },
  submitButtonText: {
    fontSize: TYPOGRAPHY.button.fontSize,
    fontWeight: TYPOGRAPHY.button.fontWeight as any,
    marginLeft: SPACING.sm,
  },
  designTokens: {
    gap: SPACING.lg,
  },
  tokenGroup: {
    marginBottom: SPACING.md,
  },
  tokenTitle: {
    fontSize: TYPOGRAPHY.h4.fontSize,
    fontWeight: TYPOGRAPHY.h4.fontWeight as any,
    marginBottom: SPACING.sm,
  },
  spacingExamples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  spacingExample: {
    alignItems: 'center',
  },
  spacingBox: {
    marginBottom: SPACING.xs,
  },
  tokenLabel: {
    fontSize: TYPOGRAPHY.caption.fontSize,
    textAlign: 'center',
  },
  typographyExamples: {
    gap: SPACING.xs,
  },
  typographyExample: {
    marginBottom: SPACING.xs,
  },
  borderRadiusExamples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  borderRadiusExample: {
    alignItems: 'center',
  },
  borderRadiusBox: {
    width: 40,
    height: 40,
    marginBottom: SPACING.xs,
  },
  accessibilityExamples: {
    gap: SPACING.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontSize: TYPOGRAPHY.body.fontSize,
    marginLeft: SPACING.sm,
  },
  accessibilityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.sm,
  },
  accessibilityButtonText: {
    fontSize: TYPOGRAPHY.button.fontSize,
    fontWeight: TYPOGRAPHY.button.fontWeight as any,
    marginLeft: SPACING.sm,
  },
  featuresList: {
    gap: SPACING.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: TYPOGRAPHY.bodySmall.fontSize,
    marginLeft: SPACING.sm,
    flex: 1,
  },
}); 