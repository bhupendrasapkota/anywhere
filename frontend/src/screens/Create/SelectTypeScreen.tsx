import React, { useEffect, useRef, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, BRAND_COLORS } from '../../theme';
import { PostType } from '../../types';

// ============================================================================
// CONSTANTS
// ============================================================================
const SHEET_HEIGHT = 340;
const ANIMATION_CONFIG = {
    spring: { tension: 65, friction: 11 },
    timing: { duration: 200 },
    timingFast: { duration: 150 },
};

// ============================================================================
// TYPES
// ============================================================================
interface PostTypeOption {
    type: PostType;
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
}

// ============================================================================
// DATA
// ============================================================================
const POST_TYPES: PostTypeOption[] = [
    {
        type: 'event',
        title: 'Event',
        description: 'Create an event with date, time, and location. Invite people to join.',
        icon: 'calendar',
        color: BRAND_COLORS.purple,
    },
    {
        type: 'moment',
        title: 'Moment',
        description: 'Share a moment happening right now. Quick and spontaneous.',
        icon: 'camera',
        color: BRAND_COLORS.pink,
    },
];

// ============================================================================
// COMPONENT
// ============================================================================
export const SelectTypeScreen: React.FC = () => {
    const navigation = useNavigation();
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    // Animations
    const slideAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    // Animate in on mount
    useEffect(() => {
        Animated.parallel([
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
                ...ANIMATION_CONFIG.spring,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                useNativeDriver: true,
                ...ANIMATION_CONFIG.timing,
            }),
        ]).start();
    }, [slideAnim, fadeAnim]);

    // Animate out and close
    const animateOut = useCallback((onComplete?: () => void) => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: SHEET_HEIGHT,
                useNativeDriver: true,
                ...ANIMATION_CONFIG.timingFast,
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                useNativeDriver: true,
                duration: 100,
            }),
        ]).start(() => {
            onComplete?.();
        });
    }, [slideAnim, fadeAnim]);

    // Handlers
    const handleClose = useCallback(() => {
        animateOut(() => navigation.goBack());
    }, [animateOut, navigation]);

    const handleSelectType = useCallback((postType: PostType) => {
        animateOut(() => {
            // Replace current modal with CreatePost screen
            (navigation as any).replace('CreatePost', { postType });
        });
    }, [animateOut, navigation]);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={styles.container}>
            {/* Backdrop */}
            <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
                <Pressable style={styles.backdropPressable} onPress={handleClose} />
            </Animated.View>

            {/* Bottom Sheet */}
            <Animated.View
                style={[
                    styles.sheet,
                    {
                        backgroundColor: colors.surface,
                        paddingBottom: insets.bottom + 24,
                        transform: [{ translateY: slideAnim }],
                    },
                ]}
            >
                {/* Handle */}
                <View style={styles.handleContainer}>
                    <View style={[styles.handle, { backgroundColor: colors.border }]} />
                </View>

                {/* Header */}
                <Text style={[styles.title, { color: colors.text }]}>Create New Post</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Choose what you want to share
                </Text>

                {/* Options */}
                <View style={styles.options}>
                    {POST_TYPES.map((option) => (
                        <TouchableOpacity
                            key={option.type}
                            style={[styles.optionCard, { backgroundColor: colors.background }]}
                            onPress={() => handleSelectType(option.type)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: `${option.color}18` }]}>
                                <Ionicons name={option.icon} size={28} color={option.color} />
                            </View>
                            <View style={styles.optionContent}>
                                <Text style={[styles.optionTitle, { color: colors.text }]}>
                                    {option.title}
                                </Text>
                                <Text
                                    style={[styles.optionDescription, { color: colors.textSecondary }]}
                                    numberOfLines={2}
                                >
                                    {option.description}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                        </TouchableOpacity>
                    ))}
                </View>
            </Animated.View>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    backdropPressable: {
        flex: 1,
    },
    sheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
    },
    handleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 8,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 24,
    },
    options: {
        gap: 12,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        gap: 14,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionContent: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: 3,
    },
    optionDescription: {
        fontSize: 13,
        lineHeight: 18,
    },
});

export default SelectTypeScreen;
