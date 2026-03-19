import React from 'react';
import { View, StyleSheet, ViewStyle, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';

// ============================================================================
// CONTAINER COMPONENT
// ============================================================================

export interface ContainerProps {
    children: React.ReactNode;
    style?: ViewStyle;
    padding?: boolean;
    center?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
    children,
    style,
    padding = true,
    center = false,
}) => {
    const { colors, screenPadding } = useTheme();

    return (
        <View
            style={[
                styles.container,
                { backgroundColor: colors.background },
                padding && {
                    paddingHorizontal: screenPadding.horizontal,
                },
                center && styles.center,
                style,
            ]}
        >
            {children}
        </View>
    );
};

// ============================================================================
// SAFE AREA CONTAINER
// ============================================================================

export interface SafeAreaContainerProps {
    children: React.ReactNode;
    style?: ViewStyle;
    edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

export const SafeAreaContainer: React.FC<SafeAreaContainerProps> = ({
    children,
    style,
    edges = ['top', 'bottom'],
}) => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    const containerStyle: ViewStyle = {
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: edges.includes('top') ? insets.top : 0,
        paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        paddingLeft: edges.includes('left') ? insets.left : 0,
        paddingRight: edges.includes('right') ? insets.right : 0,
    };

    return <View style={[containerStyle, style]}>{children}</View>;
};

// ============================================================================
// SCREEN WRAPPER
// ============================================================================

export interface ScreenProps {
    children: React.ReactNode;
    style?: ViewStyle;
    statusBarStyle?: 'light-content' | 'dark-content';
    withHeader?: boolean;
    padding?: boolean;
}

export const Screen: React.FC<ScreenProps> = ({
    children,
    style,
    statusBarStyle,
    withHeader = false,
    padding = true,
}) => {
    const { colors, screenPadding, isDark } = useTheme();
    const insets = useSafeAreaInsets();

    const barStyle = statusBarStyle || (isDark ? 'light-content' : 'dark-content');

    return (
        <View
            style={[
                styles.screen,
                {
                    backgroundColor: colors.background,
                    paddingTop: withHeader ? 0 : insets.top,
                    paddingBottom: insets.bottom,
                },
                padding && { paddingHorizontal: screenPadding.horizontal },
                style,
            ]}
        >
            <StatusBar barStyle={barStyle} backgroundColor={colors.background} />
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    screen: {
        flex: 1,
    },
});
