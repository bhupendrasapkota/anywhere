import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';

// ============================================================================
// LOADING SPINNER
// ============================================================================

export type LoadingSize = 'sm' | 'md' | 'lg';

export interface LoadingSpinnerProps {
    size?: LoadingSize;
    color?: string;
    message?: string;
    fullScreen?: boolean;
    overlay?: boolean;
    style?: ViewStyle;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'md',
    color,
    message,
    fullScreen = false,
    overlay = false,
    style,
}) => {
    const { colors, spacing, typography } = useTheme();

    const getSize = () => {
        switch (size) {
            case 'sm':
                return 'small';
            case 'md':
            case 'lg':
                return 'large';
            default:
                return 'large';
        }
    };

    const spinnerColor = color || colors.primary;

    const content = (
        <View style={[styles.content, style]}>
            <ActivityIndicator size={getSize()} color={spinnerColor} />
            {message && (
                <Text
                    style={[
                        styles.message,
                        {
                            color: overlay ? '#ffffff' : colors.textSecondary,
                            marginTop: spacing.sm,
                            ...typography.bodySmall,
                        },
                    ]}
                >
                    {message}
                </Text>
            )}
        </View>
    );

    if (fullScreen || overlay) {
        return (
            <View
                style={[
                    styles.fullScreen,
                    {
                        backgroundColor: overlay ? colors.overlay : colors.background,
                    },
                ]}
            >
                {content}
            </View>
        );
    }

    return content;
};

// ============================================================================
// SKELETON LOADER
// ============================================================================

export interface SkeletonProps {
    width?: number | string;
    height?: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
    width = '100%',
    height = 16,
    borderRadius = 8,
    style,
}) => {
    const { colors } = useTheme();

    return (
        <View
            style={[
                styles.skeleton,
                {
                    width: width as number,
                    height,
                    borderRadius,
                    backgroundColor: colors.surfaceVariant,
                },
                style,
            ]}
        />
    );
};

// ============================================================================
// SKELETON CARD
// ============================================================================

export const SkeletonCard: React.FC<{ style?: ViewStyle }> = ({ style }) => {
    const { colors, radius, spacing, shadows } = useTheme();

    return (
        <View
            style={[
                styles.skeletonCard,
                {
                    backgroundColor: colors.card,
                    borderRadius: radius.lg,
                    padding: spacing.base,
                    ...shadows.sm,
                },
                style,
            ]}
        >
            <View style={styles.skeletonHeader}>
                <Skeleton width={40} height={40} borderRadius={20} />
                <View style={styles.skeletonHeaderText}>
                    <Skeleton width="60%" height={14} />
                    <Skeleton width="40%" height={12} style={{ marginTop: 6 }} />
                </View>
            </View>
            <Skeleton height={120} borderRadius={12} style={{ marginTop: 12 }} />
            <Skeleton width="80%" height={14} style={{ marginTop: 12 }} />
            <Skeleton width="60%" height={14} style={{ marginTop: 8 }} />
        </View>
    );
};

const styles = StyleSheet.create({
    content: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    message: {
        textAlign: 'center',
    },
    fullScreen: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999,
    },
    skeleton: {
        opacity: 0.7,
    },
    skeletonCard: {},
    skeletonHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    skeletonHeaderText: {
        marginLeft: 12,
        flex: 1,
    },
});
