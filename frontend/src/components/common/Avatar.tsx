import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';
import { stringToColor, getInitials } from '../../utils';

// ============================================================================
// AVATAR COMPONENT
// ============================================================================

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';

export interface AvatarProps {
    source?: string | null;
    name?: string;
    size?: AvatarSize;
    showBorder?: boolean;
    borderColor?: string;
    isOnline?: boolean;
    style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({
    source,
    name,
    size = 'md',
    showBorder = false,
    borderColor,
    isOnline,
    style,
}) => {
    const { colors, avatarSize } = useTheme();

    const dimension = avatarSize[size];
    const fontSize = dimension * 0.4;
    const initials = name ? getInitials(name) : '?';
    const fallbackColor = name ? stringToColor(name) : colors.primary;

    // Status indicator size
    const statusSize = Math.max(dimension * 0.25, 8);
    const statusBorder = Math.max(dimension * 0.06, 2);

    const containerStyle: ViewStyle = {
        width: dimension,
        height: dimension,
        borderRadius: dimension / 2,
        overflow: 'hidden',
        ...(showBorder && {
            borderWidth: 2,
            borderColor: borderColor || colors.primary,
        }),
    };

    return (
        <View style={[styles.wrapper, style]}>
            <View style={containerStyle}>
                {source ? (
                    <Image
                        source={{ uri: source }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                ) : (
                    <LinearGradient
                        colors={[fallbackColor, colors.primary]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.fallback}
                    >
                        <Text style={[styles.initials, { fontSize, color: '#ffffff' }]}>
                            {initials}
                        </Text>
                    </LinearGradient>
                )}
            </View>

            {isOnline !== undefined && (
                <View
                    style={[
                        styles.statusIndicator,
                        {
                            width: statusSize,
                            height: statusSize,
                            borderRadius: statusSize / 2,
                            borderWidth: statusBorder,
                            borderColor: colors.background,
                            backgroundColor: isOnline ? colors.success : colors.textTertiary,
                        },
                    ]}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    fallback: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    initials: {
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    statusIndicator: {
        position: 'absolute',
        bottom: 0,
        right: 0,
    },
});
