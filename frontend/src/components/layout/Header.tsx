import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

// ============================================================================
// HEADER COMPONENT
// ============================================================================

export interface HeaderProps {
    title?: string;
    subtitle?: string;
    leftIcon?: keyof typeof Ionicons.glyphMap;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    onLeftPress?: () => void;
    onRightPress?: () => void;
    leftComponent?: React.ReactNode;
    rightComponent?: React.ReactNode;
    centerComponent?: React.ReactNode;
    transparent?: boolean;
    bordered?: boolean;
    style?: ViewStyle;
    titleStyle?: TextStyle;
}

export const Header: React.FC<HeaderProps> = ({
    title,
    subtitle,
    leftIcon,
    rightIcon,
    onLeftPress,
    onRightPress,
    leftComponent,
    rightComponent,
    centerComponent,
    transparent = false,
    bordered = false,
    style,
    titleStyle,
}) => {
    const { colors, spacing, typography, iconSize, shadows } = useTheme();
    const insets = useSafeAreaInsets();

    const renderLeft = () => {
        if (leftComponent) return leftComponent;
        if (leftIcon) {
            return (
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onLeftPress}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name={leftIcon} size={iconSize.lg} color={colors.text} />
                </TouchableOpacity>
            );
        }
        return <View style={styles.placeholder} />;
    };

    const renderRight = () => {
        if (rightComponent) return rightComponent;
        if (rightIcon) {
            return (
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={onRightPress}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name={rightIcon} size={iconSize.lg} color={colors.text} />
                </TouchableOpacity>
            );
        }
        return <View style={styles.placeholder} />;
    };

    const renderCenter = () => {
        if (centerComponent) return centerComponent;
        return (
            <View style={styles.titleContainer}>
                {title && (
                    <Text
                        style={[
                            styles.title,
                            { color: colors.text, ...typography.h5 },
                            titleStyle,
                        ]}
                        numberOfLines={1}
                    >
                        {title}
                    </Text>
                )}
                {subtitle && (
                    <Text
                        style={[styles.subtitle, { color: colors.textSecondary, ...typography.caption }]}
                        numberOfLines={1}
                    >
                        {subtitle}
                    </Text>
                )}
            </View>
        );
    };

    return (
        <View
            style={[
                styles.header,
                {
                    paddingTop: insets.top,
                    backgroundColor: transparent ? 'transparent' : colors.background,
                    paddingHorizontal: spacing.base,
                    borderBottomColor: colors.border,
                    borderBottomWidth: bordered ? 1 : 0,
                },
                !transparent && shadows.sm,
                style,
            ]}
        >
            <View style={styles.content}>
                {renderLeft()}
                {renderCenter()}
                {renderRight()}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        zIndex: 100,
    },
    content: {
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    iconButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholder: {
        width: 40,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
    },
    title: {
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        marginTop: 2,
    },
});
