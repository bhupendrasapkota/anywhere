import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, StatusBar } from 'react-native';
import { queryClient } from './src/api';
import { RootNavigator } from './src/navigation';
import { ToastContainer } from './src/components';
import { useUIStore } from './src/store';

// Global StatusBar that reacts to theme
const GlobalStatusBar = () => {
    const theme = useUIStore((state) => state.theme);
    const isDark = theme === 'dark';

    return (
        <StatusBar
            barStyle={isDark ? 'light-content' : 'dark-content'}
            backgroundColor={isDark ? '#121212' : '#ffffff'}
            translucent={false}
        />
    );
};

export default function App() {
    return (
        <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
                <QueryClientProvider client={queryClient}>
                    <GlobalStatusBar />
                    <RootNavigator />
                    <ToastContainer />
                </QueryClientProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
