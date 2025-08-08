import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';
import { ValidationResult, ValidationRule, validateField } from '../utils/validation';

interface ValidatedInputProps extends TextInputProps {
  label?: string;
  rules?: ValidationRule[];
  onValidationChange?: (result: ValidationResult) => void;
  showError?: boolean;
  errorMessage?: string;
  required?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  secureTextEntry?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
}

export function ValidatedInput({
  label,
  rules = [],
  onValidationChange,
  showError = true,
  errorMessage,
  required = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  value,
  onChangeText,
  style,
  ...props
}: ValidatedInputProps) {
  const theme = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [validationResult, setValidationResult] = useState<ValidationResult>({
    isValid: true,
    errors: [],
  });
  const [showPassword, setShowPassword] = useState(false);

  // Validate on value change
  useEffect(() => {
    if (rules.length > 0) {
      const result = validateField(value, rules);
      setValidationResult(result);
      onValidationChange?.(result);
    }
  }, [value, rules, onValidationChange]);

  const hasError = !validationResult.isValid && validationResult.errors.length > 0;
  const displayError = hasError && showError;
  const finalErrorMessage = errorMessage || validationResult.errors[0];

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getInputStyle = () => {
    const baseStyle = [
      styles.input,
      {
        backgroundColor: theme.card,
        borderColor: hasError ? theme.error : isFocused ? theme.primary : theme.border,
        color: theme.text,
        paddingLeft: leftIcon ? 40 : 16,
        paddingRight: (rightIcon || secureTextEntry) ? 40 : 16,
        minHeight: multiline ? numberOfLines * 20 + 20 : 48,
      },
    ];

    if (multiline) {
      baseStyle.push(styles.multilineInput);
    }

    return baseStyle;
  };

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: theme.text }]}>
            {label}
            {required && <Text style={[styles.required, { color: theme.error }]}> *</Text>}
          </Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            <Ionicons name={leftIcon} size={20} color={theme.textSecondary} />
          </View>
        )}

        <TextInput
          style={[getInputStyle(), style]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry && !showPassword}
          multiline={multiline}
          numberOfLines={numberOfLines}
          placeholderTextColor={theme.textSecondary}
          {...props}
        />

        {secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={togglePasswordVisibility}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showPassword ? 'eye-off' : 'eye'}
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}

        {rightIcon && !secureTextEntry && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={onRightIconPress}
            activeOpacity={0.7}
          >
            <Ionicons name={rightIcon} size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        )}

        {displayError && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={16} color={theme.error} />
            <Text style={[styles.errorText, { color: theme.error }]}>
              {finalErrorMessage}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  required: {
    fontSize: 16,
    fontWeight: '600',
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 16,
    paddingVertical: 12,
  },
  multilineInput: {
    textAlignVertical: 'top',
  },
  leftIconContainer: {
    position: 'absolute',
    left: 12,
    top: 14,
    zIndex: 1,
  },
  rightIconContainer: {
    position: 'absolute',
    right: 12,
    top: 14,
    zIndex: 1,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 4,
  },
  errorText: {
    fontSize: 14,
    marginLeft: 4,
    flex: 1,
  },
}); 