import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Pressable,
    Image,
    KeyboardAvoidingView,
    Platform,
    Dimensions,
    Animated,
    Keyboard,
    LayoutChangeEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';

import { HomeStackParamList, EventCategory, CreatePostRequest } from '../../types';
import { useTheme, BRAND_COLORS } from '../../theme';
import { postService } from '../../services';
import { useLocation } from '../../hooks';
import { useToast } from '../../store';
import { LoadingSpinner } from '../../components';

// ============================================================================
// TYPES & CONSTANTS
// ============================================================================
type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'CreatePost'>;
type ScreenRouteProp = RouteProp<HomeStackParamList, 'CreatePost'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MEDIA_GRID_GAP = 8;
const MEDIA_COLS = 3;
const MEDIA_ITEM_SIZE = (SCREEN_WIDTH - 40 - MEDIA_GRID_GAP * (MEDIA_COLS - 1)) / MEDIA_COLS;
const MAX_MEDIA = 5;

const MEDIA_EMPTY_BTN_WIDTH = (SCREEN_WIDTH - 40 - 12) / 2;

const CATEGORIES: { key: EventCategory; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
    { key: 'concert', label: 'Concert', icon: 'musical-notes', color: BRAND_COLORS.purple },
    { key: 'festival', label: 'Festival', icon: 'sparkles', color: '#FFB347' },
    { key: 'sports', label: 'Sports', icon: 'football', color: '#4ECDC4' },
    { key: 'party', label: 'Party', icon: 'balloon', color: BRAND_COLORS.pink },
    { key: 'meetup', label: 'Meetup', icon: 'people', color: '#6C9BCF' },
    { key: 'food', label: 'Food', icon: 'restaurant', color: '#FF6B6B' },
    { key: 'nightlife', label: 'Nightlife', icon: 'moon', color: '#9B59B6' },
    { key: 'other', label: 'Other', icon: 'ellipsis-horizontal', color: '#95A5A6' },
];

// ============================================================================
// COMPONENT
// ============================================================================
export const CreatePostScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ScreenRouteProp>();
    const { colors, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const queryClient = useQueryClient();
    const toast = useToast();
    const { coordinates, locationName } = useLocation();

    const scrollViewRef = useRef<ScrollView>(null);
    const inputPositions = useRef<Record<string, number>>({});

    const { postType, selectedLocation: incomingLocation } = route.params;
    const isEvent = postType === 'event';

    useEffect(() => {
        if (incomingLocation) {
            setSelectedLocation(incomingLocation);
        }
    }, [incomingLocation]);

    // =========================================================================
    // FORM STATE
    // =========================================================================
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [category, setCategory] = useState<EventCategory>('other');
    const [capacity, setCapacity] = useState('');
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date(Date.now() + 2 * 60 * 60 * 1000));
    const [mediaUris, setMediaUris] = useState<string[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<{
        latitude: number;
        longitude: number;
        address?: string;
        placeName?: string;
    } | null>(null);
    const [focusedInput, setFocusedInput] = useState<string | null>(null);
    const [categoryModalVisible, setCategoryModalVisible] = useState(false);

    // Date picker
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [datePickerTarget, setDatePickerTarget] = useState<'start' | 'end'>('start');
    const [tempDate, setTempDate] = useState(new Date());
    const [dateError, setDateError] = useState<string | null>(null);
    const [androidPickerTab, setAndroidPickerTab] = useState<'date' | 'time'>('date');

    // Bottom sheet animations
    const dtSheetAnim = useRef(new Animated.Value(0)).current;
    const catSheetAnim = useRef(new Animated.Value(0)).current;
    const [dtSheetMounted, setDtSheetMounted] = useState(false);
    const [catSheetMounted, setCatSheetMounted] = useState(false);

    const SHEET_HEIGHT = Dimensions.get('window').height;

    const openDtSheet = useCallback(() => {
        setDtSheetMounted(true);
        Animated.spring(dtSheetAnim, {
            toValue: 1,
            useNativeDriver: true,
            damping: 20,
            stiffness: 180,
            mass: 0.8,
        }).start();
    }, [dtSheetAnim]);

    const closeDtSheet = useCallback(() => {
        Animated.spring(dtSheetAnim, {
            toValue: 0,
            useNativeDriver: true,
            damping: 22,
            stiffness: 200,
            mass: 0.8,
        }).start(() => {
            setDtSheetMounted(false);
            setDatePickerVisible(false);
        });
    }, [dtSheetAnim]);

    const openCatSheet = useCallback(() => {
        setCatSheetMounted(true);
        Animated.spring(catSheetAnim, {
            toValue: 1,
            useNativeDriver: true,
            damping: 20,
            stiffness: 180,
            mass: 0.8,
        }).start();
    }, [catSheetAnim]);

    const closeCatSheet = useCallback(() => {
        Animated.spring(catSheetAnim, {
            toValue: 0,
            useNativeDriver: true,
            damping: 22,
            stiffness: 200,
            mass: 0.8,
        }).start(() => {
            setCatSheetMounted(false);
            setCategoryModalVisible(false);
        });
    }, [catSheetAnim]);

    // Trigger open animation when visibility changes
    useEffect(() => {
        if (datePickerVisible) openDtSheet();
    }, [datePickerVisible, openDtSheet]);

    useEffect(() => {
        if (categoryModalVisible) openCatSheet();
    }, [categoryModalVisible, openCatSheet]);

    const currentLat = selectedLocation?.latitude ?? coordinates?.latitude ?? 0;
    const currentLng = selectedLocation?.longitude ?? coordinates?.longitude ?? 0;
    const currentAddress = selectedLocation?.address ?? locationName ?? 'Current Location';
    const currentPlaceName = selectedLocation?.placeName;

    // =========================================================================
    // KEYBOARD SCROLL
    // =========================================================================
    const scrollToInput = useCallback((inputKey: string) => {
        const yPosition = inputPositions.current[inputKey];
        if (yPosition !== undefined && scrollViewRef.current) {
            setTimeout(() => {
                scrollViewRef.current?.scrollTo({
                    y: Math.max(0, yPosition - 100),
                    animated: true,
                });
            }, 180);
        }
    }, []);

    const handleInputFocus = useCallback((inputKey: string) => {
        setFocusedInput(inputKey);
        scrollToInput(inputKey);
    }, [scrollToInput]);

    const handleInputBlur = useCallback(() => {
        setFocusedInput(null);
    }, []);

    const measureInput = useCallback((inputKey: string, event: LayoutChangeEvent) => {
        inputPositions.current[inputKey] = event.nativeEvent.layout.y;
    }, []);

    // =========================================================================
    // CREATE MUTATION
    // =========================================================================
    const createMutation = useMutation({
        mutationFn: async () => {
            if (!currentLat || !currentLng) throw new Error('Location is required');

            const postData: CreatePostRequest = {
                postType,
                title: title.trim(),
                description: description.trim() || undefined,
                latitude: currentLat,
                longitude: currentLng,
                address: currentAddress,
                placeName: currentPlaceName,
                tags: tags.length > 0 ? tags : undefined,
                ...(isEvent && {
                    event: {
                        startTime: startDate.toISOString(),
                        endTime: endDate.toISOString(),
                        category,
                        capacity: capacity ? parseInt(capacity) : undefined,
                    },
                }),
            };

            return postService.create(postData, mediaUris.length > 0 ? mediaUris : undefined);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['feed'] });
            queryClient.invalidateQueries({ queryKey: ['mapPosts'] });
            queryClient.invalidateQueries({ queryKey: ['myPosts'] });
            toast.success('Post created successfully!');
            navigation.goBack();
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to create post'),
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handlePickMedia = useCallback(async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsMultipleSelection: true,
            quality: 0.8,
            selectionLimit: MAX_MEDIA - mediaUris.length,
            videoMaxDuration: 60,
        });
        if (!result.canceled && result.assets) {
            setMediaUris(prev => [...prev, ...result.assets.map(a => a.uri)].slice(0, MAX_MEDIA));
        }
    }, [mediaUris.length]);

    const handleTakeMedia = useCallback(async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
            toast.error('Camera permission is required');
            return;
        }
        const result = await ImagePicker.launchCameraAsync({
            quality: 0.8,
            mediaTypes: ['images', 'videos'],
            videoMaxDuration: 60,
        });
        if (!result.canceled && result.assets[0]) {
            setMediaUris(prev => [...prev, result.assets[0].uri].slice(0, MAX_MEDIA));
        }
    }, [toast]);

    const handleRemoveMedia = useCallback((index: number) => {
        setMediaUris(prev => prev.filter((_, i) => i !== index));
    }, []);

    const handleAddTag = useCallback(() => {
        const tag = tagInput.trim().toLowerCase().replace(/^#/, '');
        if (tag && !tags.includes(tag) && tags.length < 5) {
            setTags(prev => [...prev, tag]);
            setTagInput('');
        }
    }, [tagInput, tags]);

    const handleRemoveTag = useCallback((tag: string) => {
        setTags(prev => prev.filter(t => t !== tag));
    }, []);

    const handleSelectLocation = useCallback(() => {
        navigation.navigate('SelectLocation', {
            latitude: currentLat,
            longitude: currentLng,
            address: currentAddress,
        });
    }, [navigation, currentLat, currentLng, currentAddress]);

    const handleSubmit = useCallback(() => {
        if (!title.trim()) { toast.error('Please enter a title'); return; }
        if (mediaUris.length === 0) { toast.error('Please add at least one photo'); return; }
        if (!currentLat || !currentLng) { toast.error('Location is required'); return; }
        Keyboard.dismiss();
        createMutation.mutate();
    }, [title, mediaUris.length, currentLat, currentLng, toast, createMutation]);

    const formatDateTime = useCallback((date: Date) => date.toLocaleDateString(undefined, {
        weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
    }), []);

    const openDatePicker = useCallback((target: 'start' | 'end') => {
        setTempDate(target === 'start' ? startDate : endDate);
        setDatePickerTarget(target);
        setDateError(null);
        setAndroidPickerTab('date');
        setDatePickerVisible(true);
    }, [startDate, endDate]);

    const handleTempDateChange = useCallback((_event: DateTimePickerEvent, selectedDate?: Date) => {
        if (selectedDate) {
            setTempDate(selectedDate);
            setDateError(null);
        }
    }, []);

    const handleAndroidDateChange = useCallback((event: DateTimePickerEvent, selectedDate?: Date) => {
        if (event.type === 'set' && selectedDate) {
            setTempDate(prev => {
                const merged = new Date(prev);
                merged.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                return merged;
            });
            setDateError(null);
        }
    }, []);

    const handleAndroidTimeChange = useCallback((event: DateTimePickerEvent, selectedDate?: Date) => {
        if (event.type === 'set' && selectedDate) {
            setTempDate(prev => {
                const merged = new Date(prev);
                merged.setHours(selectedDate.getHours(), selectedDate.getMinutes());
                return merged;
            });
            setDateError(null);
        }
    }, []);

    // Custom Android picker helpers
    const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    const getCalendarDays = useCallback((year: number, month: number) => {
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days: (number | null)[] = [];
        for (let i = 0; i < firstDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(i);
        return days;
    }, []);

    const [calViewMonth, setCalViewMonth] = useState(tempDate.getMonth());
    const [calViewYear, setCalViewYear] = useState(tempDate.getFullYear());

    // Reset calendar view when tempDate changes from outside (opening picker)
    useEffect(() => {
        if (datePickerVisible) {
            setCalViewMonth(tempDate.getMonth());
            setCalViewYear(tempDate.getFullYear());
        }
    }, [datePickerVisible]);

    const handleCalPrevMonth = useCallback(() => {
        setCalViewMonth(prev => {
            if (prev === 0) { setCalViewYear(y => y - 1); return 11; }
            return prev - 1;
        });
    }, []);

    const handleCalNextMonth = useCallback(() => {
        setCalViewMonth(prev => {
            if (prev === 11) { setCalViewYear(y => y + 1); return 0; }
            return prev + 1;
        });
    }, []);

    const handleSelectDay = useCallback((day: number) => {
        setTempDate(prev => {
            const d = new Date(prev);
            d.setFullYear(calViewYear, calViewMonth, day);
            return d;
        });
        setDateError(null);
    }, [calViewMonth, calViewYear]);

    const handleTimeAdjust = useCallback((field: 'hour' | 'minute' | 'ampm', delta: number) => {
        setTempDate(prev => {
            const d = new Date(prev);
            if (field === 'hour') {
                d.setHours(d.getHours() + delta);
            } else if (field === 'minute') {
                d.setMinutes(d.getMinutes() + delta);
            } else {
                d.setHours(d.getHours() >= 12 ? d.getHours() - 12 : d.getHours() + 12);
            }
            return d;
        });
        setDateError(null);
    }, []);

    const confirmDateSelection = useCallback(() => {
        const now = new Date();
        if (datePickerTarget === 'start') {
            if (tempDate < now) {
                setDateError('Start date must be in the future');
                return;
            }
            setStartDate(tempDate);
            if (tempDate > endDate) {
                setEndDate(new Date(tempDate.getTime() + 2 * 60 * 60 * 1000));
            }
        } else {
            if (tempDate <= startDate) {
                setDateError('End date must be after start date');
                return;
            }
            const now2 = new Date();
            if (tempDate < now2) {
                setDateError('End date must be in the future');
                return;
            }
            setEndDate(tempDate);
        }
        closeDtSheet();
        setDateError(null);
    }, [datePickerTarget, tempDate, startDate, endDate, closeDtSheet]);

    // =========================================================================
    // DERIVED
    // =========================================================================
    const isPostDisabled = createMutation.isPending || !title.trim() || mediaUris.length === 0;
    const selectedCategory = CATEGORIES.find(c => c.key === category);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* ── Custom Header ── */}
            <View style={[styles.header, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.headerBtn}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                    <Ionicons name="close" size={26} color={colors.text} />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <View style={styles.headerPill}>
                        <Ionicons
                            name={isEvent ? 'calendar' : 'camera'}
                            size={14}
                            color={isEvent ? BRAND_COLORS.purple : BRAND_COLORS.pink}
                        />
                        <Text style={[styles.headerPillText, { color: colors.text }]}>
                            {isEvent ? 'Event' : 'Moment'}
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isPostDisabled}
                    activeOpacity={0.8}
                    style={[styles.postBtn, { opacity: isPostDisabled ? 0.4 : 1 }]}
                >
                    <Text style={[styles.postBtnText, { color: isEvent ? BRAND_COLORS.purple : BRAND_COLORS.pink }]}>Post</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    ref={scrollViewRef}
                    style={styles.flex}
                    contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 100 }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="interactive"
                >

                    {/* ── Media Section (Big Grid) ── */}
                    <View style={styles.mediaSection}>
                        {mediaUris.length === 0 ? (
                            /* Empty state — large add buttons */
                            <View style={styles.mediaEmptyGrid}>
                                <TouchableOpacity
                                    style={[styles.mediaEmptyBtn, {
                                        backgroundColor: isDark ? colors.surfaceVariant : '#FFF0F7',
                                        borderColor: BRAND_COLORS.pink + '35',
                                    }]}
                                    onPress={handlePickMedia}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.mediaEmptyCircle, { backgroundColor: BRAND_COLORS.pink + '18' }]}>
                                        <Ionicons name="images" size={28} color={BRAND_COLORS.pink} />
                                    </View>
                                    <Text style={[styles.mediaEmptyTitle, { color: colors.text }]}>Add from Gallery</Text>
                                    <Text style={[styles.mediaEmptyHint, { color: colors.textTertiary }]}>Select photos & videos</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.mediaEmptyBtn, {
                                        backgroundColor: isDark ? colors.surfaceVariant : '#F0FBF9',
                                        borderColor: BRAND_COLORS.teal + '35',
                                    }]}
                                    onPress={handleTakeMedia}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.mediaEmptyCircle, { backgroundColor: BRAND_COLORS.teal + '18' }]}>
                                        <Ionicons name="camera" size={28} color={BRAND_COLORS.teal} />
                                    </View>
                                    <Text style={[styles.mediaEmptyTitle, { color: colors.text }]}>Take a Photo</Text>
                                    <Text style={[styles.mediaEmptyHint, { color: colors.textTertiary }]}>Use your camera</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            /* Populated state — grid of images */
                            <>
                                <View style={styles.mediaGrid}>
                                    {mediaUris.map((uri, idx) => (
                                        <View key={uri} style={[styles.mediaGridItem, { width: MEDIA_ITEM_SIZE, height: MEDIA_ITEM_SIZE }]}>
                                            <Image source={{ uri }} style={styles.mediaGridImage} />
                                            <LinearGradient
                                                colors={['rgba(0,0,0,0.35)', 'transparent', 'transparent']}
                                                style={StyleSheet.absoluteFillObject}
                                            />
                                            <TouchableOpacity
                                                style={styles.mediaGridRemove}
                                                onPress={() => handleRemoveMedia(idx)}
                                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                            >
                                                <Ionicons name="close-circle" size={24} color="#fff" />
                                            </TouchableOpacity>
                                            {idx === 0 && (
                                                <View style={styles.mediaCoverBadge}>
                                                    <Text style={styles.mediaCoverText}>COVER</Text>
                                                </View>
                                            )}
                                        </View>
                                    ))}

                                    {/* Small inline add button */}
                                    {mediaUris.length < MAX_MEDIA && (
                                        <TouchableOpacity
                                            style={[styles.mediaGridAddBtn, {
                                                width: MEDIA_ITEM_SIZE,
                                                height: MEDIA_ITEM_SIZE,
                                                backgroundColor: isDark ? colors.surfaceVariant : colors.surfaceVariant,
                                                borderColor: colors.border,
                                            }]}
                                            onPress={handlePickMedia}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="add" size={28} color={colors.textSecondary} />
                                            <Text style={[styles.mediaGridAddText, { color: colors.textTertiary }]}>
                                                {mediaUris.length}/{MAX_MEDIA}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </>
                        )}
                    </View>

                    {/* ── Divider ── */}
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    {/* ── Title Input ── */}
                    <View onLayout={(e) => measureInput('title', e)}>
                        <TextInput
                            style={[styles.titleInput, { color: colors.text }]}
                            placeholder={isEvent ? 'Event name...' : "What's happening?"}
                            placeholderTextColor={colors.textTertiary}
                            value={title}
                            onChangeText={setTitle}
                            onFocus={() => handleInputFocus('title')}
                            onBlur={handleInputBlur}
                            maxLength={100}
                            returnKeyType="next"
                            autoFocus
                        />
                        {title.length > 0 && (
                            <Text style={[styles.inlineCount, {
                                color: title.length > 80 ? colors.warning : colors.textTertiary,
                            }]}>
                                {title.length}/100
                            </Text>
                        )}
                    </View>

                    {/* ── Description Input ── */}
                    <View onLayout={(e) => measureInput('desc', e)}>
                        <TextInput
                            style={[styles.descInput, { color: colors.text }]}
                            placeholder="Tell people more about this..."
                            placeholderTextColor={colors.textTertiary}
                            value={description}
                            onChangeText={setDescription}
                            onFocus={() => handleInputFocus('desc')}
                            onBlur={handleInputBlur}
                            multiline
                            textAlignVertical="top"
                            maxLength={500}
                            scrollEnabled={false}
                        />
                        {description.length > 0 && (
                            <Text style={[styles.inlineCount, {
                                color: description.length > 400 ? colors.warning : colors.textTertiary,
                            }]}>
                                {description.length}/500
                            </Text>
                        )}
                    </View>

                    {/* ── Divider ── */}
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    {/* ── Option Rows ── */}
                    <View style={styles.optionsSection}>

                        {/* Location Row */}
                        <TouchableOpacity
                            style={[styles.optionRow, { borderBottomColor: colors.border }]}
                            onPress={handleSelectLocation}
                            activeOpacity={0.6}
                        >
                            <View style={[styles.optionIcon, { backgroundColor: '#FF634720' }]}>
                                <Ionicons name="location" size={18} color="#FF6347" />
                            </View>
                            <Text style={[styles.optionText, { color: colors.text }]} numberOfLines={1}>
                                {currentAddress}
                            </Text>
                            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                        </TouchableOpacity>

                        {/* Tags Row */}
                        <View onLayout={(e) => measureInput('tags', e)}
                            style={[styles.optionRowExpanded, { borderBottomColor: colors.border }]}
                        >
                            <View style={styles.optionRowTop}>
                                <View style={[styles.optionIcon, { backgroundColor: BRAND_COLORS.teal + '20' }]}>
                                    <Ionicons name="pricetag" size={16} color={BRAND_COLORS.teal} />
                                </View>
                                <View style={styles.tagInputWrap}>
                                    <TextInput
                                        style={[styles.tagInputField, { color: colors.text }]}
                                        placeholder="Add tags..."
                                        placeholderTextColor={colors.textTertiary}
                                        value={tagInput}
                                        onChangeText={setTagInput}
                                        onSubmitEditing={handleAddTag}
                                        onFocus={() => handleInputFocus('tags')}
                                        onBlur={handleInputBlur}
                                        returnKeyType="done"
                                        maxLength={20}
                                    />
                                </View>
                                <TouchableOpacity
                                    onPress={handleAddTag}
                                    disabled={!tagInput.trim()}
                                    style={[styles.tagAddBtn, {
                                        backgroundColor: tagInput.trim() ? BRAND_COLORS.teal : colors.surfaceVariant,
                                    }]}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name="add" size={18} color={tagInput.trim() ? '#fff' : colors.textTertiary} />
                                </TouchableOpacity>
                            </View>
                            {tags.length > 0 && (
                                <View style={styles.tagsWrap}>
                                    {tags.map(tag => (
                                        <TouchableOpacity
                                            key={tag}
                                            style={[styles.tagPill, { backgroundColor: BRAND_COLORS.teal + '15' }]}
                                            onPress={() => handleRemoveTag(tag)}
                                            activeOpacity={0.7}
                                        >
                                            <Text style={[styles.tagPillText, { color: BRAND_COLORS.teal }]}>#{tag}</Text>
                                            <Ionicons name="close-circle" size={14} color={BRAND_COLORS.teal} />
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* ── EVENT-ONLY FIELDS ── */}
                        {isEvent && (
                            <>
                                {/* Category — Dropdown Row */}
                                <TouchableOpacity
                                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                                    onPress={() => setCategoryModalVisible(true)}
                                    activeOpacity={0.6}
                                >
                                    <View style={[styles.optionIcon, { backgroundColor: BRAND_COLORS.purple + '20' }]}>
                                        <Ionicons name="grid" size={16} color={BRAND_COLORS.purple} />
                                    </View>
                                    <Text style={[styles.optionText, { color: colors.text }]}>Category</Text>
                                    {selectedCategory && (
                                        <View style={[styles.catBadgeInline, { backgroundColor: selectedCategory.color + '18' }]}>
                                            <Ionicons name={selectedCategory.icon} size={14} color={selectedCategory.color} />
                                            <Text style={[styles.catBadgeText, { color: selectedCategory.color }]}>
                                                {selectedCategory.label}
                                            </Text>
                                        </View>
                                    )}
                                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                                </TouchableOpacity>

                                {/* Start Date Row */}
                                <TouchableOpacity
                                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                                    onPress={() => openDatePicker('start')}
                                    activeOpacity={0.6}
                                >
                                    <View style={[styles.optionIcon, { backgroundColor: '#3B82F620' }]}>
                                        <Ionicons name="calendar" size={16} color="#3B82F6" />
                                    </View>
                                    <View style={styles.dateInlineInfo}>
                                        <Text style={[styles.dateInlineLabel, { color: colors.textTertiary }]}>Starts</Text>
                                        <Text style={[styles.dateInlineValue, { color: colors.text }]} numberOfLines={1}>
                                            {formatDateTime(startDate)}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                                </TouchableOpacity>

                                {/* End Date Row */}
                                <TouchableOpacity
                                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                                    onPress={() => openDatePicker('end')}
                                    activeOpacity={0.6}
                                >
                                    <View style={[styles.optionIcon, { backgroundColor: '#F59E0B20' }]}>
                                        <Ionicons name="time" size={16} color="#F59E0B" />
                                    </View>
                                    <View style={styles.dateInlineInfo}>
                                        <Text style={[styles.dateInlineLabel, { color: colors.textTertiary }]}>Ends</Text>
                                        <Text style={[styles.dateInlineValue, { color: colors.text }]} numberOfLines={1}>
                                            {formatDateTime(endDate)}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                                </TouchableOpacity>

                                {/* Capacity */}
                                <View onLayout={(e) => measureInput('capacity', e)}
                                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                                >
                                    <View style={[styles.optionIcon, { backgroundColor: '#22C55E20' }]}>
                                        <Ionicons name="people" size={16} color="#22C55E" />
                                    </View>
                                    <TextInput
                                        style={[styles.inlineInput, { color: colors.text }]}
                                        placeholder="Max attendees (optional)"
                                        placeholderTextColor={colors.textTertiary}
                                        value={capacity}
                                        onChangeText={setCapacity}
                                        onFocus={() => handleInputFocus('capacity')}
                                        onBlur={handleInputBlur}
                                        keyboardType="number-pad"
                                        maxLength={6}
                                    />
                                </View>
                            </>
                        )}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* ── Custom Date/Time Picker Bottom Sheet ── */}
            {dtSheetMounted && (
                <View style={styles.dtOverlay} pointerEvents="box-none">
                    <Animated.View
                        style={[styles.dtBackdrop, {
                            opacity: dtSheetAnim,
                        }]}
                    >
                        <Pressable style={StyleSheet.absoluteFill} onPress={closeDtSheet} />
                    </Animated.View>
                    <Animated.View
                        style={[styles.dtSheet, {
                            backgroundColor: colors.surface,
                            paddingBottom: insets.bottom + 16,
                            transform: [{
                                translateY: dtSheetAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [SHEET_HEIGHT, 0],
                                }),
                            }],
                        }]}
                    >
                            {/* Handle bar */}
                            <View style={styles.dtHandle}>
                                <View style={[styles.dtHandleBar, { backgroundColor: colors.border }]} />
                            </View>

                            {/* Header */}
                            <View style={styles.dtHeader}>
                                <View style={[styles.dtHeaderIcon, {
                                    backgroundColor: datePickerTarget === 'start' ? '#3B82F618' : '#F59E0B18',
                                }]}>
                                    <Ionicons
                                        name={datePickerTarget === 'start' ? 'calendar' : 'time'}
                                        size={20}
                                        color={datePickerTarget === 'start' ? '#3B82F6' : '#F59E0B'}
                                    />
                                </View>
                                <View style={styles.dtHeaderText}>
                                    <Text style={[styles.dtTitle, { color: colors.text }]}>
                                        {datePickerTarget === 'start' ? 'Start Date & Time' : 'End Date & Time'}
                                    </Text>
                                    <Text style={[styles.dtSubtitle, { color: colors.textSecondary }]}>
                                        {datePickerTarget === 'start'
                                            ? 'When does your event begin?'
                                            : 'When does your event end?'}
                                    </Text>
                                </View>
                            </View>

                            {/* Preview of selected date */}
                            <View style={[styles.dtPreview, {
                                backgroundColor: isDark ? colors.surfaceVariant : '#F8F9FF',
                                borderColor: isDark ? colors.border : '#E8ECFF',
                            }]}>
                                <View style={styles.dtPreviewRow}>
                                    <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
                                    <Text style={[styles.dtPreviewText, { color: colors.text }]}>
                                        {tempDate.toLocaleDateString(undefined, {
                                            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                                        })}
                                    </Text>
                                </View>
                                <View style={styles.dtPreviewRow}>
                                    <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                                    <Text style={[styles.dtPreviewText, { color: colors.text }]}>
                                        {tempDate.toLocaleTimeString(undefined, {
                                            hour: 'numeric', minute: '2-digit', hour12: true,
                                        })}
                                    </Text>
                                </View>
                            </View>

                            {/* Error message */}
                            {dateError && (
                                <View style={styles.dtError}>
                                    <Ionicons name="alert-circle" size={16} color="#EF4444" />
                                    <Text style={styles.dtErrorText}>{dateError}</Text>
                                </View>
                            )}

                            {/* Spinner picker */}
                            {Platform.OS === 'ios' ? (
                                <DateTimePicker
                                    value={tempDate}
                                    mode="datetime"
                                    display="spinner"
                                    onChange={handleTempDateChange}
                                    minimumDate={datePickerTarget === 'start' ? new Date() : startDate}
                                    style={styles.dtPicker}
                                    textColor={colors.text}
                                />
                            ) : (
                                /* Android: custom inline date/time picker */
                                <View>
                                    {/* Tab switcher */}
                                    <View style={[styles.dtCustomTabBar, { backgroundColor: isDark ? colors.surfaceVariant : '#F3F4F6' }]}>
                                        <TouchableOpacity
                                            style={[styles.dtCustomTab, androidPickerTab === 'date' && { backgroundColor: colors.surface }]}
                                            onPress={() => setAndroidPickerTab('date')}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="calendar" size={15} color={androidPickerTab === 'date' ? '#3B82F6' : colors.textTertiary} />
                                            <Text style={[styles.dtCustomTabText, { color: androidPickerTab === 'date' ? colors.text : colors.textTertiary }]}>Date</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[styles.dtCustomTab, androidPickerTab === 'time' && { backgroundColor: colors.surface }]}
                                            onPress={() => setAndroidPickerTab('time')}
                                            activeOpacity={0.7}
                                        >
                                            <Ionicons name="time" size={15} color={androidPickerTab === 'time' ? '#F59E0B' : colors.textTertiary} />
                                            <Text style={[styles.dtCustomTabText, { color: androidPickerTab === 'time' ? colors.text : colors.textTertiary }]}>Time</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {androidPickerTab === 'date' ? (
                                        /* Custom Calendar */
                                        <View style={styles.dtCalendar}>
                                            {/* Month/Year nav */}
                                            <View style={styles.dtCalNav}>
                                                <TouchableOpacity onPress={handleCalPrevMonth} style={styles.dtCalNavBtn} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-back" size={20} color={colors.text} />
                                                </TouchableOpacity>
                                                <Text style={[styles.dtCalNavTitle, { color: colors.text }]}>
                                                    {MONTHS_SHORT[calViewMonth]} {calViewYear}
                                                </Text>
                                                <TouchableOpacity onPress={handleCalNextMonth} style={styles.dtCalNavBtn} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-forward" size={20} color={colors.text} />
                                                </TouchableOpacity>
                                            </View>

                                            {/* Day headers */}
                                            <View style={styles.dtCalRow}>
                                                {DAYS_OF_WEEK.map(d => (
                                                    <View key={d} style={styles.dtCalCell}>
                                                        <Text style={[styles.dtCalDayHeader, { color: colors.textTertiary }]}>{d}</Text>
                                                    </View>
                                                ))}
                                            </View>

                                            {/* Day grid */}
                                            <View style={styles.dtCalGrid}>
                                                {getCalendarDays(calViewYear, calViewMonth).map((day, idx) => {
                                                    const isSelected = day === tempDate.getDate()
                                                        && calViewMonth === tempDate.getMonth()
                                                        && calViewYear === tempDate.getFullYear();
                                                    const isToday = day !== null
                                                        && day === new Date().getDate()
                                                        && calViewMonth === new Date().getMonth()
                                                        && calViewYear === new Date().getFullYear();
                                                    return (
                                                        <View key={idx} style={styles.dtCalCell}>
                                                            {day !== null ? (
                                                                <TouchableOpacity
                                                                    style={[
                                                                        styles.dtCalDayBtn,
                                                                        isSelected && { backgroundColor: '#3B82F6' },
                                                                        !isSelected && isToday && { borderWidth: 1, borderColor: '#3B82F6' },
                                                                    ]}
                                                                    onPress={() => handleSelectDay(day)}
                                                                    activeOpacity={0.6}
                                                                >
                                                                    <Text style={[
                                                                        styles.dtCalDayText,
                                                                        { color: isSelected ? '#fff' : colors.text },
                                                                    ]}>{day}</Text>
                                                                </TouchableOpacity>
                                                            ) : null}
                                                        </View>
                                                    );
                                                })}
                                            </View>
                                        </View>
                                    ) : (
                                        /* Custom Time Picker */
                                        <View style={styles.dtTimePicker}>
                                            {/* Hour */}
                                            <View style={styles.dtTimeCol}>
                                                <TouchableOpacity onPress={() => handleTimeAdjust('hour', 1)} style={[styles.dtTimeArrow, { backgroundColor: isDark ? colors.surfaceVariant : '#F3F4F6' }]} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-up" size={22} color={colors.text} />
                                                </TouchableOpacity>
                                                <View style={[styles.dtTimeValueBox, { backgroundColor: isDark ? colors.surfaceVariant : '#EFF6FF', borderColor: '#3B82F630' }]}>
                                                    <Text style={[styles.dtTimeValue, { color: colors.text }]}>
                                                        {String(tempDate.getHours() % 12 || 12).padStart(2, '0')}
                                                    </Text>
                                                </View>
                                                <TouchableOpacity onPress={() => handleTimeAdjust('hour', -1)} style={[styles.dtTimeArrow, { backgroundColor: isDark ? colors.surfaceVariant : '#F3F4F6' }]} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-down" size={22} color={colors.text} />
                                                </TouchableOpacity>
                                                <Text style={[styles.dtTimeLabel, { color: colors.textTertiary }]}>Hour</Text>
                                            </View>

                                            <Text style={[styles.dtTimeColon, { color: colors.text }]}>:</Text>

                                            {/* Minute */}
                                            <View style={styles.dtTimeCol}>
                                                <TouchableOpacity onPress={() => handleTimeAdjust('minute', 5)} style={[styles.dtTimeArrow, { backgroundColor: isDark ? colors.surfaceVariant : '#F3F4F6' }]} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-up" size={22} color={colors.text} />
                                                </TouchableOpacity>
                                                <View style={[styles.dtTimeValueBox, { backgroundColor: isDark ? colors.surfaceVariant : '#FFFBEB', borderColor: '#F59E0B30' }]}>
                                                    <Text style={[styles.dtTimeValue, { color: colors.text }]}>
                                                        {String(tempDate.getMinutes()).padStart(2, '0')}
                                                    </Text>
                                                </View>
                                                <TouchableOpacity onPress={() => handleTimeAdjust('minute', -5)} style={[styles.dtTimeArrow, { backgroundColor: isDark ? colors.surfaceVariant : '#F3F4F6' }]} activeOpacity={0.6}>
                                                    <Ionicons name="chevron-down" size={22} color={colors.text} />
                                                </TouchableOpacity>
                                                <Text style={[styles.dtTimeLabel, { color: colors.textTertiary }]}>Min</Text>
                                            </View>

                                            {/* AM/PM */}
                                            <View style={styles.dtTimeCol}>
                                                <TouchableOpacity
                                                    onPress={() => handleTimeAdjust('ampm', 0)}
                                                    style={[styles.dtAmPmBtn, { backgroundColor: isDark ? colors.surfaceVariant : '#F0FDF4', borderColor: '#22C55E30' }]}
                                                    activeOpacity={0.6}
                                                >
                                                    <Text style={[styles.dtAmPmText, { color: '#22C55E' }]}>
                                                        {tempDate.getHours() >= 12 ? 'PM' : 'AM'}
                                                    </Text>
                                                </TouchableOpacity>
                                                <Text style={[styles.dtTimeLabel, { color: colors.textTertiary }]}> </Text>
                                            </View>
                                        </View>
                                    )}
                                </View>
                            )}

                            {/* Action buttons */}
                            <View style={styles.dtActions}>
                                <TouchableOpacity
                                    style={[styles.dtCancelBtn, { borderColor: colors.border }]}
                                    onPress={closeDtSheet}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[styles.dtCancelText, { color: colors.textSecondary }]}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.dtConfirmBtnWrap}
                                    onPress={confirmDateSelection}
                                    activeOpacity={0.8}
                                >
                                    <LinearGradient
                                        colors={[BRAND_COLORS.purple, BRAND_COLORS.pink]}
                                        start={{ x: 0, y: 0 }}
                                        end={{ x: 1, y: 0 }}
                                        style={styles.dtConfirmBtn}
                                    >
                                        <Ionicons name="checkmark" size={18} color="#fff" />
                                        <Text style={styles.dtConfirmText}>Confirm</Text>
                                    </LinearGradient>
                                </TouchableOpacity>
                            </View>
                    </Animated.View>
                </View>
            )}

            {/* ── Category Bottom Sheet (compact) ── */}
            {catSheetMounted && (
                <View style={styles.catModalOverlay} pointerEvents="box-none">
                    <Animated.View
                        style={[styles.catModalBackdrop, {
                            opacity: catSheetAnim,
                        }]}
                    >
                        <Pressable style={StyleSheet.absoluteFill} onPress={closeCatSheet} />
                    </Animated.View>
                    <Animated.View
                        style={[styles.catModalSheet, {
                            backgroundColor: colors.surface,
                            paddingBottom: insets.bottom + 14,
                            transform: [{
                                translateY: catSheetAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [SHEET_HEIGHT, 0],
                                }),
                            }],
                        }]}
                    >
                            <View style={styles.catModalHandle}>
                                <View style={[styles.catModalBar, { backgroundColor: colors.border }]} />
                            </View>
                            <Text style={[styles.catModalTitle, { color: colors.text }]}>Category</Text>
                            <View style={styles.catModalList}>
                                {CATEGORIES.map(cat => {
                                    const isActive = category === cat.key;
                                    return (
                                        <TouchableOpacity
                                            key={cat.key}
                                            style={[
                                                styles.catModalOption,
                                                { backgroundColor: isActive ? cat.color + '10' : 'transparent' },
                                                isActive && { borderColor: cat.color + '35', borderWidth: 1 },
                                            ]}
                                            onPress={() => {
                                                setCategory(cat.key);
                                                closeCatSheet();
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            <View style={[styles.catModalIconWrap, { backgroundColor: cat.color + '15' }]}>
                                                <Ionicons name={cat.icon} size={16} color={cat.color} />
                                            </View>
                                            <Text style={[styles.catModalOptionText, { color: colors.text }]}>
                                                {cat.label}
                                            </Text>
                                            {isActive && (
                                                <Ionicons name="checkmark-circle" size={18} color={cat.color} />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                    </Animated.View>
                </View>
            )}

            {/* ── Loading ── */}
            {createMutation.isPending && (
                <View style={styles.loadingOverlay}>
                    <View style={[styles.loadingCard, { backgroundColor: isDark ? colors.surface : '#fff' }]}>
                        <LoadingSpinner size="lg" />
                        <Text style={[styles.loadingText, { color: colors.text }]}>Publishing...</Text>
                    </View>
                </View>
            )}
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },
    scrollContent: { flexGrow: 1 },

    // ── Header ──
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    headerBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
    },
    headerPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    headerPillText: {
        fontSize: 13,
        fontWeight: '600',
    },
    postBtn: {
        paddingHorizontal: 22,
        paddingVertical: 9,
    },
    postBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 0.3,
    },

    // ── Media (Big Grid) ──
    mediaSection: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 8,
    },
    mediaEmptyGrid: {
        flexDirection: 'row',
        gap: 12,
    },
    mediaEmptyBtn: {
        width: MEDIA_EMPTY_BTN_WIDTH,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 28,
        borderRadius: 16,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        gap: 8,
    },
    mediaEmptyCircle: {
        width: 52,
        height: 52,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    mediaEmptyTitle: {
        fontSize: 13,
        fontWeight: '600',
    },
    mediaEmptyHint: {
        fontSize: 11,
    },
    mediaGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: MEDIA_GRID_GAP,
    },
    mediaGridItem: {
        borderRadius: 14,
        overflow: 'hidden',
    },
    mediaGridImage: {
        width: '100%',
        height: '100%',
    },
    mediaGridRemove: {
        position: 'absolute',
        top: 6,
        right: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.4,
        shadowRadius: 2,
        elevation: 4,
    },
    mediaCoverBadge: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingVertical: 3,
        alignItems: 'center',
    },
    mediaCoverText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 1,
    },
    mediaGridAddBtn: {
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderStyle: 'dashed',
        gap: 4,
    },
    mediaGridAddText: {
        fontSize: 11,
        fontWeight: '600',
    },

    // ── Divider ──
    divider: {
        height: StyleSheet.hairlineWidth,
        marginHorizontal: 20,
        marginVertical: 4,
    },

    // ── Title ──
    titleInput: {
        fontSize: 22,
        fontWeight: '700',
        paddingHorizontal: 20,
        paddingVertical: 14,
        letterSpacing: -0.3,
    },

    // ── Description ──
    descInput: {
        fontSize: 15,
        lineHeight: 22,
        paddingHorizontal: 20,
        paddingVertical: 4,
        minHeight: 60,
    },

    inlineCount: {
        fontSize: 11,
        textAlign: 'right',
        paddingRight: 20,
        paddingBottom: 4,
    },

    // ── Options ──
    optionsSection: {
        marginTop: 4,
    },

    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        gap: 12,
    },

    optionRowExpanded: {
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },

    optionRowTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    optionIcon: {
        width: 34,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },

    optionText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
    },

    optionLabel: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
    },

    inlineInput: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
        paddingVertical: 0,
    },

    // ── Tags ──
    tagInputWrap: {
        flex: 1,
    },
    tagInputField: {
        fontSize: 14,
        fontWeight: '500',
        paddingVertical: 0,
    },
    tagAddBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tagsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingTop: 12,
        paddingLeft: 46,
    },
    tagPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 10,
        paddingRight: 6,
        paddingVertical: 5,
        borderRadius: 16,
        gap: 4,
    },
    tagPillText: {
        fontSize: 13,
        fontWeight: '600',
    },

    // ── Category Inline ──
    catBadgeInline: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 14,
        gap: 5,
    },
    catBadgeText: {
        fontSize: 13,
        fontWeight: '600',
    },

    // ── Category Modal (compact) ──
    catModalOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    catModalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    catModalSheet: {
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 16,
    },
    catModalHandle: {
        alignItems: 'center',
        paddingTop: 10,
        paddingBottom: 6,
    },
    catModalBar: {
        width: 36,
        height: 4,
        borderRadius: 2,
    },
    catModalTitle: {
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 12,
    },
    catModalList: {
        gap: 4,
    },
    catModalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        gap: 10,
    },
    catModalIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    catModalOptionText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500',
    },

    // ── Date Inline ──
    dateInlineInfo: {
        flex: 1,
    },
    dateInlineLabel: {
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    dateInlineValue: {
        fontSize: 14,
        fontWeight: '500',
    },

    // ── Date/Time Picker Modal ──
    dtOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        zIndex: 100,
    },
    dtBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    dtSheet: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
    },
    dtHandle: {
        alignItems: 'center',
        paddingTop: 10,
        paddingBottom: 2,
    },
    dtHandleBar: {
        width: 36,
        height: 4,
        borderRadius: 2,
    },
    dtHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
    },
    dtHeaderIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtHeaderText: {
        flex: 1,
    },
    dtTitle: {
        fontSize: 16,
        fontWeight: '700',
    },
    dtSubtitle: {
        fontSize: 12,
        marginTop: 1,
    },
    dtPreview: {
        borderRadius: 10,
        padding: 10,
        borderWidth: 1,
        gap: 4,
        marginTop: 6,
    },
    dtPreviewRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    dtPreviewText: {
        fontSize: 13,
        fontWeight: '500',
    },
    dtError: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        paddingHorizontal: 4,
    },
    dtErrorText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#EF4444',
    },
    dtPicker: {
        height: 180,
        marginVertical: 4,
    },

    // Custom Android tab bar
    dtCustomTabBar: {
        flexDirection: 'row',
        borderRadius: 12,
        padding: 3,
        marginTop: 14,
        marginBottom: 10,
    },
    dtCustomTab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 9,
        borderRadius: 10,
        gap: 6,
    },
    dtCustomTabText: {
        fontSize: 13,
        fontWeight: '600',
    },

    // Custom Calendar
    dtCalendar: {
        marginBottom: 6,
    },
    dtCalNav: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        paddingHorizontal: 4,
    },
    dtCalNavBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtCalNavTitle: {
        fontSize: 15,
        fontWeight: '700',
    },
    dtCalRow: {
        flexDirection: 'row',
    },
    dtCalGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dtCalCell: {
        width: '14.28%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 3,
    },
    dtCalDayHeader: {
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 4,
    },
    dtCalDayBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtCalDayText: {
        fontSize: 13,
        fontWeight: '500',
    },

    // Custom Time Picker
    dtTimePicker: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 10,
    },
    dtTimeCol: {
        alignItems: 'center',
        gap: 6,
    },
    dtTimeArrow: {
        width: 40,
        height: 34,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtTimeValueBox: {
        width: 60,
        height: 52,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtTimeValue: {
        fontSize: 24,
        fontWeight: '700',
    },
    dtTimeColon: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 20,
    },
    dtTimeLabel: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    dtAmPmBtn: {
        width: 54,
        height: 52,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
    },
    dtAmPmText: {
        fontSize: 16,
        fontWeight: '700',
    },
    dtActions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 16,
    },
    dtCancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dtCancelText: {
        fontSize: 14,
        fontWeight: '600',
    },
    dtConfirmBtnWrap: {
        flex: 1.5,
        borderRadius: 12,
        overflow: 'hidden',
    },
    dtConfirmBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        gap: 6,
    },
    dtConfirmText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },

    // ── Loading ──
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingCard: {
        borderRadius: 20,
        padding: 32,
        alignItems: 'center',
        gap: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10,
    },
    loadingText: {
        fontSize: 15,
        fontWeight: '600',
    },
});

export default CreatePostScreen;
