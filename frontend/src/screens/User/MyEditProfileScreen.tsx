import React, { useState, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { ProfileStackParamList } from '../../types';
import { useTheme } from '../../theme';
import { useAuthStore, useToast } from '../../store';
import { userService } from '../../services';
import { Avatar, HeaderWithAction, ActionSheet } from '../../components';
import { getErrorMessage } from '../../constants';
import { ValidationMessages } from '../../helpers/validation';

// ============================================================================
// TYPES
// ============================================================================
type EditProfileScreenNavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'EditProfile'>;

// ============================================================================
// COMPONENT
// ============================================================================
export const MyEditProfileScreen: React.FC = () => {
    const navigation = useNavigation<EditProfileScreenNavigationProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const toast = useToast();

    const { user, updateUser } = useAuthStore();

    // =========================================================================
    // FORM STATE
    // =========================================================================
    const [displayName, setDisplayName] = useState(user?.profile?.displayName || '');
    const [bio, setBio] = useState(user?.profile?.bio || '');
    const [phone, setPhone] = useState(user?.profile?.phone || '');
    const [avatarUri, setAvatarUri] = useState<string | null>(null);

    // =========================================================================
    // LOADING STATES
    // =========================================================================
    const [isSaving, setIsSaving] = useState(false);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [showImageSheet, setShowImageSheet] = useState(false);

    // =========================================================================
    // DERIVED STATE
    // =========================================================================
    const hasChanges = useMemo(() => {
        const originalDisplayName = user?.profile?.displayName || '';
        const originalBio = user?.profile?.bio || '';
        const originalPhone = user?.profile?.phone || '';

        return (
            displayName !== originalDisplayName ||
            bio !== originalBio ||
            phone !== originalPhone ||
            avatarUri !== null
        );
    }, [displayName, bio, phone, avatarUri, user]);

    // =========================================================================
    // ERROR HANDLER (DRY)
    // =========================================================================
    const handleApiError = useCallback((err: unknown) => {
        const axiosError = err as {
            response?: { status?: number; data?: { message?: string } };
            code?: string;
        };
        toast.error(
            getErrorMessage(
                axiosError?.response?.status,
                axiosError?.response?.data?.message,
                axiosError?.code
            )
        );
    }, [toast]);

    // =========================================================================
    // IMAGE PICKER OPTIONS
    // =========================================================================
    const imageOptions = useMemo(() => [
        {
            label: 'Take Photo',
            icon: 'camera-outline' as keyof typeof Ionicons.glyphMap,
            onPress: () => pickImage('camera'),
        },
        {
            label: 'Choose from Library',
            icon: 'images-outline' as keyof typeof Ionicons.glyphMap,
            onPress: () => pickImage('library'),
        },
        ...(user?.profile?.avatar?.url ? [{
            label: 'Remove Photo',
            icon: 'trash-outline' as keyof typeof Ionicons.glyphMap,
            onPress: removeAvatar,
            destructive: true,
        }] : []),
    ], [user?.profile?.avatar?.url]);

    const pickImage = useCallback(async (source: 'camera' | 'library') => {
        try {
            const permissionResult =
                source === 'camera'
                    ? await ImagePicker.requestCameraPermissionsAsync()
                    : await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!permissionResult.granted) {
                toast.error('Permission to access camera/photos is required');
                return;
            }

            const result =
                source === 'camera'
                    ? await ImagePicker.launchCameraAsync({
                        allowsEditing: true,
                        aspect: [1, 1],
                        quality: 0.8,
                    })
                    : await ImagePicker.launchImageLibraryAsync({
                        mediaTypes: ['images'],
                        allowsEditing: true,
                        aspect: [1, 1],
                        quality: 0.8,
                    });

            if (!result.canceled && result.assets[0]) {
                setAvatarUri(result.assets[0].uri);
            }
        } catch {
            toast.error('Failed to pick image');
        }
    }, [toast]);

    const removeAvatar = useCallback(async () => {
        if (!user?.profile?.avatar?.url) return;

        setIsUploadingAvatar(true);
        try {
            await userService.deleteAvatar();
            updateUser({
                profile: {
                    ...user.profile,
                    avatar: undefined,
                },
            });
            setAvatarUri(null);
            toast.success('Photo removed');
        } catch (err: unknown) {
            handleApiError(err);
        } finally {
            setIsUploadingAvatar(false);
        }
    }, [user, updateUser, toast, handleApiError]);

    // =========================================================================
    // UPLOAD AVATAR
    // =========================================================================
    const uploadAvatar = useCallback(async (): Promise<boolean> => {
        if (!avatarUri) return true;

        setIsUploadingAvatar(true);
        try {
            const response = await userService.uploadAvatar(avatarUri);
            if (response.data) {
                updateUser(response.data);
            }
            return true;
        } catch (err: unknown) {
            handleApiError(err);
            return false;
        } finally {
            setIsUploadingAvatar(false);
        }
    }, [avatarUri, updateUser, handleApiError]);

    // =========================================================================
    // SAVE PROFILE
    // =========================================================================
    const handleSave = useCallback(async () => {
        if (!displayName.trim()) {
            toast.error(ValidationMessages.required('Display name'));
            return;
        }

        setIsSaving(true);

        try {
            // Upload avatar first if changed
            if (avatarUri) {
                const avatarSuccess = await uploadAvatar();
                if (!avatarSuccess) {
                    setIsSaving(false);
                    return;
                }
            }

            // Update profile
            const response = await userService.updateProfile({
                displayName: displayName.trim(),
                bio: bio.trim(),
                phone: phone.trim(),
            });

            if (response.data) {
                updateUser(response.data);
                toast.success('Profile updated successfully');
                navigation.goBack();
            }
        } catch (err: unknown) {
            handleApiError(err);
        } finally {
            setIsSaving(false);
        }
    }, [displayName, bio, phone, avatarUri, uploadAvatar, updateUser, navigation, toast, handleApiError]);

    // =========================================================================
    // RENDER
    // =========================================================================
    const isLoading = isSaving || isUploadingAvatar;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <HeaderWithAction
                title="Edit Profile"
                actionText="Save"
                loadingText="..."
                onAction={handleSave}
                onClose={() => navigation.goBack()}
                isLoading={isSaving}
                isDisabled={!hasChanges || isUploadingAvatar}
            />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={[
                        styles.scrollContent,
                        { paddingBottom: insets.bottom + 20 },
                    ]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <TouchableOpacity
                            onPress={() => setShowImageSheet(true)}
                            disabled={isUploadingAvatar}
                            activeOpacity={0.8}
                        >
                            <View style={styles.avatarWrapper}>
                                <Avatar
                                    source={avatarUri || user?.profile?.avatar?.url}
                                    name={displayName || user?.username || 'User'}
                                    size="2xl"
                                />
                                <View
                                    style={[
                                        styles.avatarOverlay,
                                        { backgroundColor: colors.primary },
                                    ]}
                                >
                                    {isUploadingAvatar ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Ionicons name="camera" size={18} color="#fff" />
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>
                        <Text style={[styles.changePhotoText, { color: colors.primary }]}>
                            Change profile photo
                        </Text>
                    </View>

                    {/* Form Fields */}
                    <View style={styles.formSection}>
                        {/* Display Name */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>
                                Display Name
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: colors.border,
                                        color: colors.text,
                                        borderRadius: radius.md,
                                    },
                                ]}
                                value={displayName}
                                onChangeText={setDisplayName}
                                placeholder="Your name"
                                placeholderTextColor={colors.textTertiary}
                                maxLength={50}
                                editable={!isLoading}
                            />
                        </View>

                        {/* Bio */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>Bio</Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    styles.textArea,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: colors.border,
                                        color: colors.text,
                                        borderRadius: radius.md,
                                    },
                                ]}
                                value={bio}
                                onChangeText={setBio}
                                placeholder="Tell us about yourself..."
                                placeholderTextColor={colors.textTertiary}
                                maxLength={500}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                editable={!isLoading}
                            />
                            <Text style={[styles.charCount, { color: colors.textTertiary }]}>
                                {bio.length}/500
                            </Text>
                        </View>

                        {/* Phone */}
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>
                                Phone Number
                            </Text>
                            <TextInput
                                style={[
                                    styles.input,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: colors.border,
                                        color: colors.text,
                                        borderRadius: radius.md,
                                    },
                                ]}
                                value={phone}
                                onChangeText={setPhone}
                                placeholder="Optional"
                                placeholderTextColor={colors.textTertiary}
                                keyboardType="phone-pad"
                                maxLength={15}
                                editable={!isLoading}
                            />
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Image Picker Action Sheet */}
            <ActionSheet
                visible={showImageSheet}
                onClose={() => setShowImageSheet(false)}
                title="Change Profile Photo"
                options={imageOptions}
            />
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },

    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 24,
    },

    avatarSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatarWrapper: {
        position: 'relative',
    },
    avatarOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#fff',
    },
    changePhotoText: {
        marginTop: 12,
        fontSize: 14,
        fontWeight: '600',
    },

    formSection: {
        gap: 20,
    },
    inputGroup: {
        position: 'relative',
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        borderWidth: 1,
    },
    textArea: {
        minHeight: 100,
        paddingTop: 14,
    },
    charCount: {
        position: 'absolute',
        right: 12,
        bottom: 12,
        fontSize: 12,
    },
});

export default MyEditProfileScreen;
