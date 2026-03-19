import React from 'react';
import { View, StyleSheet, ViewStyle, ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '../../theme';

// ============================================================================
// DIVIDER COMPONENT
// ============================================================================

export interface DividerProps {
    color?: string;
    thickness?: number;
    spacing?: number;
    style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
    color,
    thickness = 1,
    spacing = 0,
    style,
}) => {
    const { colors } = useTheme();

    return (
        <View
            style={[
                {
                    height: thickness,
                    backgroundColor: color || colors.border,
                    marginVertical: spacing,
                },
                style,
            ]}
        />
    );
};

// ============================================================================
// SPACER COMPONENT
// ============================================================================

export interface SpacerProps {
    size?: number;
    horizontal?: boolean;
}

export const Spacer: React.FC<SpacerProps> = ({ size = 16, horizontal = false }) => {
    return <View style={horizontal ? { width: size } : { height: size }} />;
};

// ============================================================================
// ROW COMPONENT
// ============================================================================

export interface RowProps {
    children: React.ReactNode;
    align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
    justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
    gap?: number;
    wrap?: boolean;
    style?: ViewStyle;
}

export const Row: React.FC<RowProps> = ({
    children,
    align = 'center',
    justify = 'flex-start',
    gap = 0,
    wrap = false,
    style,
}) => {
    return (
        <View
            style={[
                styles.row,
                {
                    alignItems: align,
                    justifyContent: justify,
                    gap,
                    flexWrap: wrap ? 'wrap' : 'nowrap',
                },
                style,
            ]}
        >
            {children}
        </View>
    );
};

// ============================================================================
// COLUMN COMPONENT
// ============================================================================

export interface ColumnProps {
    children: React.ReactNode;
    align?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
    justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
    gap?: number;
    style?: ViewStyle;
}

export const Column: React.FC<ColumnProps> = ({
    children,
    align = 'stretch',
    justify = 'flex-start',
    gap = 0,
    style,
}) => {
    return (
        <View
            style={[
                styles.column,
                {
                    alignItems: align,
                    justifyContent: justify,
                    gap,
                },
                style,
            ]}
        >
            {children}
        </View>
    );
};

// ============================================================================
// SCROLL CONTAINER
// ============================================================================

export interface ScrollContainerProps {
    children: React.ReactNode;
    refreshing?: boolean;
    onRefresh?: () => void;
    padding?: boolean;
    style?: ViewStyle;
    contentStyle?: ViewStyle;
}

export const ScrollContainer: React.FC<ScrollContainerProps> = ({
    children,
    refreshing = false,
    onRefresh,
    padding = true,
    style,
    contentStyle,
}) => {
    const { colors, screenPadding } = useTheme();

    return (
        <ScrollView
            style={[{ flex: 1, backgroundColor: colors.background }, style]}
            contentContainerStyle={[
                padding && { paddingHorizontal: screenPadding.horizontal },
                contentStyle,
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                onRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                ) : undefined
            }
        >
            {children}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
    },
    column: {
        flexDirection: 'column',
    },
});
