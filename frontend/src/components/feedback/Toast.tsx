import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore, Toast as ToastType } from '../../store/toastStore';

// ============================================================================
// TOAST COMPONENT
// ============================================================================

const ToastItem: React.FC<{ toast: ToastType }> = ({ toast }) => {
    const translateY = useRef(new Animated.Value(100)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(translateY, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(opacity, {
                toValue: 1,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start();
    }, [translateY, opacity]);

    return (
        <Animated.View style={[styles.toast, { transform: [{ translateY }], opacity }]}>
            <Text style={styles.message}>{toast.message}</Text>
        </Animated.View>
    );
};

export const ToastContainer: React.FC = () => {
    const insets = useSafeAreaInsets();
    const { toasts } = useToastStore();

    if (toasts.length === 0) return null;

    const latestToast = toasts[toasts.length - 1];

    return (
        <View style={[styles.container, { bottom: insets.bottom + 20 }]} pointerEvents="none">
            <ToastItem key={latestToast.id} toast={latestToast} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        right: 20,
        alignItems: 'center',
        zIndex: 9999,
    },
    toast: {
        backgroundColor: '#ffffff',
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    message: {
        fontSize: 13,
        fontWeight: '500',
        color: '#1a1a1a',
        textAlign: 'center',
    },
});

export default ToastContainer;
