import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    FlatList,
    Animated,
    TouchableOpacity,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { Button } from '../../components';

const { width } = Dimensions.get('window');

// ============================================================================
// ONBOARDING SLIDES DATA
// ============================================================================
interface OnboardingSlide {
    id: string;
    title: string;
    description: string;
    image: any;
}

const slides: OnboardingSlide[] = [
    {
        id: '1',
        title: 'Discover Events',
        description: 'Find amazing events happening near you. From concerts to community gatherings, never miss out!',
        image: require('../../../assets/images/Welcome.png'),
    },
    {
        id: '2',
        title: 'Connect & Share',
        description: 'Join event chats, meet like-minded people, and share your experiences with the community.',
        image: require('../../../assets/images/Welcome2.png'),
    },
    {
        id: '3',
        title: 'Create Memories',
        description: 'Capture moments, check-in to events, and build your personal event journey.',
        image: require('../../../assets/images/Welcome3.png'),
    },
];

// ============================================================================
// WELCOME SCREEN COMPONENT
// ============================================================================
type WelcomeScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC = () => {
    const navigation = useNavigation<WelcomeScreenNavigationProp>();
    const { colors, radius, typography } = useTheme();
    const insets = useSafeAreaInsets();

    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef<FlatList<OnboardingSlide>>(null);

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        } else {
            navigation.navigate('Login');
        }
    };

    const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => {
        const inputRange = [(index - 1) * width, index * width, (index + 1) * width];

        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.4, 1, 0.4],
            extrapolate: 'clamp',
        });

        return (
            <View style={[styles.slide, { width }]}>
                <Animated.Image
                    source={item.image}
                    style={[styles.slideImage, { transform: [{ scale }], opacity }]}
                    resizeMode="contain"
                />
                <Animated.Text style={[styles.slideTitle, { color: colors.text, opacity }, typography.h2]}>
                    {item.title}
                </Animated.Text>
                <Animated.Text style={[styles.slideDescription, { color: colors.textSecondary, opacity }, typography.body]}>
                    {item.description}
                </Animated.Text>
            </View>
        );
    };

    const renderPagination = () => (
        <View style={styles.pagination}>
            {slides.map((_, index) => {
                const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
                const dotWidth = scrollX.interpolate({ inputRange, outputRange: [8, 24, 8], extrapolate: 'clamp' });
                const dotOpacity = scrollX.interpolate({ inputRange, outputRange: [0.4, 1, 0.4], extrapolate: 'clamp' });

                return (
                    <Animated.View
                        key={index}
                        style={[styles.dot, { width: dotWidth, opacity: dotOpacity, backgroundColor: colors.primary, borderRadius: radius.full }]}
                    />
                );
            })}
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Skip Button */}
            <TouchableOpacity
                style={[styles.skipButton, { top: insets.top + 16 }]}
                onPress={() => navigation.navigate('Login')}
            >
                <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip</Text>
            </TouchableOpacity>

            {/* Logo */}
            <View style={[styles.header, { paddingTop: insets.top + 60 }]}>
                <Image source={require('../../../assets/icon.png')} style={styles.logo} />
            </View>

            {/* Slides */}
            <FlatList
                ref={flatListRef}
                data={slides}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                onMomentumScrollEnd={(e) => setCurrentIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
                scrollEventThrottle={16}
            />

            {/* Pagination */}
            {renderPagination()}

            {/* Footer */}
            <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
                <Button variant="gradient" size="lg" fullWidth onPress={handleNext}>
                    {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
                </Button>

                <View style={styles.authLinks}>
                    <Text style={[styles.authText, { color: colors.textSecondary }]}>
                        Already have an account?{' '}
                    </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                        <Text style={[styles.authLink, { color: colors.primary }]}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    skipButton: {
        position: 'absolute',
        right: 20,
        zIndex: 10,
    },
    skipText: {
        fontSize: 16,
        fontWeight: '500',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    logo: {
        width: 60,
        height: 60,
        borderRadius: 20,
    },
    slide: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    slideImage: {
        width: 320,
        height: 320,
        borderRadius: 20,
    },
    slideTitle: {
        textAlign: 'center',
        marginBottom: 2,
    },
    slideDescription: {
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    pagination: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dot: {
        height: 8,
        marginHorizontal: 4,
    },
    footer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    authLinks: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
    },
    authText: {
        fontSize: 14,
    },
    authLink: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default WelcomeScreen;
