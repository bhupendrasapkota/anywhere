import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { Button } from './Button';

// ============================================================================
// EMPTY STATE COMPONENT
// ============================================================================

export interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    style?: ViewStyle;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon = 'file-tray-outline',
    title,
    description,
    actionLabel,
    onAction,
    style,
}) => {
    const { colors, spacing, typography, iconSize } = useTheme();

    return (
        <View style={[styles.container, style]}>
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor: colors.surfaceVariant,
                        padding: spacing.lg,
                        borderRadius: 50,
                        marginBottom: spacing.lg,
                    },
                ]}
            >
                <Ionicons name={icon} size={iconSize['3xl']} color={colors.textTertiary} />
            </View>

            <Text style={[styles.title, { color: colors.text, ...typography.h4 }]}>{title}</Text>

            {description && (
                <Text
                    style={[
                        styles.description,
                        {
                            color: colors.textSecondary,
                            marginTop: spacing.sm,
                            ...typography.body,
                        },
                    ]}
                >
                    {description}
                </Text>
            )}

            {actionLabel && onAction && (
                <View style={{ marginTop: spacing.xl }}>
                    <Button variant="primary" onPress={onAction}>
                        {actionLabel}
                    </Button>
                </View>
            )}
        </View>
    );
};

// ============================================================================
// ERROR STATE COMPONENT
// ============================================================================

export interface ErrorStateProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
    style?: ViewStyle;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
    title = 'Something went wrong',
    message = 'An error occurred. Please try again.',
    onRetry,
    style,
}) => {
    const { colors, spacing, typography, iconSize } = useTheme();

    return (
        <View style={[styles.container, style]}>
            <View
                style={[
                    styles.iconContainer,
                    {
                        backgroundColor: colors.errorLight,
                        padding: spacing.lg,
                        borderRadius: 50,
                        marginBottom: spacing.lg,
                    },
                ]}
            >
                <Ionicons name="alert-circle-outline" size={iconSize['3xl']} color={colors.error} />
            </View>

            <Text style={[styles.title, { color: colors.text, ...typography.h4 }]}>{title}</Text>

            <Text
                style={[
                    styles.description,
                    {
                        color: colors.textSecondary,
                        marginTop: spacing.sm,
                        ...typography.body,
                    },
                ]}
            >
                {message}
            </Text>

            {onRetry && (
                <View style={{ marginTop: spacing.xl }}>
                    <Button variant="outline" onPress={onRetry}>
                        Try Again
                    </Button>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    iconContainer: {},
    title: {
        textAlign: 'center',
    },
    description: {
        textAlign: 'center',
        maxWidth: 280,
    },
});
