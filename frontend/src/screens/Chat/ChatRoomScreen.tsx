import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Image,
    Modal,
    Dimensions,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Video, ResizeMode } from 'expo-av';

import { ChatStackParamList, Message } from '../../types';
import { useTheme } from '../../theme';
import { chatService } from '../../services';
import { useAuthStore, useToast } from '../../store';
import { useChatSocket } from '../../hooks';
import { LoadingSpinner, ConfirmationModal } from '../../components';
import { formatRelativeTime } from '../../utils';

// ============================================================================
// TYPES
// ============================================================================
type NavigationProp = NativeStackNavigationProp<ChatStackParamList, 'ChatRoom'>;
type ScreenRouteProp = RouteProp<ChatStackParamList, 'ChatRoom'>;

// ============================================================================
// MESSAGE BUBBLE COMPONENT - WhatsApp Style
// ============================================================================
interface MessageBubbleProps {
    message: Message;
    isOwn: boolean;
    colors: any;
    onLongPress: () => void;
    onVideoPress: (url: string) => void;
    onImagePress: (url: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwn, colors, onLongPress, onVideoPress, onImagePress }) => {
    const hasMedia = message.content?.media?.url;
    const isVideo = message.messageType === 'video' || (message.content?.media as any)?.type === 'video';
    const mediaUrl = message.content?.media?.url;
    const thumbnailUrl = message.content?.media?.thumbnailUrl || mediaUrl;
    const hasText = message.content?.text && !message.isDeleted;
    const duration = (message.content?.media as any)?.duration;

    const handleMediaPress = useCallback(() => {
        if (mediaUrl) {
            if (isVideo) {
                onVideoPress(mediaUrl);
            } else {
                onImagePress(mediaUrl);
            }
        }
    }, [mediaUrl, isVideo, onVideoPress, onImagePress]);

    // Format duration for videos
    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={[styles.messageRow, isOwn && styles.messageRowOwn]}>
            <TouchableOpacity
                activeOpacity={0.9}
                onLongPress={onLongPress}
                delayLongPress={400}
                style={[
                    styles.messageBubble,
                    isOwn ? styles.bubbleOwn : styles.bubbleOther,
                    { backgroundColor: isOwn ? colors.primary : colors.card },
                    hasMedia && !hasText && styles.mediaBubble,
                ]}
            >
                {/* Sender name for group chats */}
                {!isOwn && (
                    <Text style={[styles.senderName, { color: colors.primary }]}>
                        {message.senderName}
                    </Text>
                )}

                {/* Media content */}
                {hasMedia && (
                    <TouchableOpacity
                        onPress={handleMediaPress}
                        activeOpacity={0.95}
                        style={styles.mediaWrapper}
                    >
                        <Image
                            source={{ uri: thumbnailUrl }}
                            style={[
                                styles.messageMedia,
                                !hasText && styles.messageMediaFull,
                            ]}
                            resizeMode="cover"
                        />

                        {/* Video overlay */}
                        {isVideo && (
                            <>
                                {/* Play button */}
                                <View style={styles.videoPlayOverlay}>
                                    <View style={styles.playCircle}>
                                        <Ionicons name="play" size={28} color="#fff" style={{ marginLeft: 3 }} />
                                    </View>
                                </View>

                                {/* Duration badge */}
                                {duration && (
                                    <View style={styles.durationBadge}>
                                        <Ionicons name="videocam" size={12} color="#fff" />
                                        <Text style={styles.durationText}>{formatDuration(duration)}</Text>
                                    </View>
                                )}
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {/* Text content */}
                {message.content?.text && (
                    <View style={styles.textRow}>
                        <Text
                            style={[
                                styles.messageText,
                                { color: isOwn ? '#fff' : colors.text },
                                message.isDeleted && styles.deletedText,
                            ]}
                        >
                            {message.isDeleted ? '🚫 This message was deleted' : message.content.text}
                        </Text>

                        {/* Inline time for text messages */}
                        <Text style={[styles.timeInline, { color: isOwn ? 'rgba(255,255,255,0.7)' : colors.textTertiary }]}>
                            {formatRelativeTime(message.createdAt)}
                        </Text>
                    </View>
                )}

                {/* Time for media-only messages */}
                {hasMedia && !hasText && (
                    <View style={styles.mediaTimeContainer}>
                        <Text style={styles.mediaTime}>
                            {formatRelativeTime(message.createdAt)}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export const ChatRoomScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<ScreenRouteProp>();
    const { colors, radius } = useTheme();
    const insets = useSafeAreaInsets();
    const queryClient = useQueryClient();
    const toast = useToast();
    const { user } = useAuthStore();

    const flatListRef = useRef<FlatList>(null);
    const { postId, postTitle } = route.params;

    const [messageText, setMessageText] = useState('');
    const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
    const [showActionMenu, setShowActionMenu] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [editText, setEditText] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

    // Media viewer state
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const videoRef = useRef<Video>(null);

    // Real-time socket for typing indicators
    const { typingText, handleTyping } = useChatSocket(postId);

    // =========================================================================
    // DATA FETCHING
    // =========================================================================
    const {
        data: messagesData,
        isLoading,
        refetch,
    } = useQuery({
        queryKey: ['chatMessages', postId],
        queryFn: () => chatService.getMessages(postId),
        refetchInterval: 5000,
    });

    const messages = (messagesData?.data as any)?.messages || [];

    // Join room on mount
    useEffect(() => {
        chatService.joinRoom(postId).catch(() => { });
    }, [postId]);

    // =========================================================================
    // MUTATIONS
    // =========================================================================
    const sendMutation = useMutation({
        mutationFn: (text: string) => chatService.sendMessage(postId, { text }),
        onSuccess: () => {
            setMessageText('');
            queryClient.invalidateQueries({ queryKey: ['chatMessages', postId] });
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to send'),
    });

    const sendMediaMutation = useMutation({
        mutationFn: ({ uri, mimeType }: { uri: string; mimeType: string }) =>
            chatService.sendMediaMessage(postId, uri, mimeType),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['chatMessages', postId] });
            toast.success('Media sent');
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to send media'),
    });

    const editMutation = useMutation({
        mutationFn: ({ messageId, text }: { messageId: string; text: string }) =>
            chatService.editMessage(messageId, text),
        onSuccess: () => {
            setEditMode(false);
            setSelectedMessage(null);
            setEditText('');
            queryClient.invalidateQueries({ queryKey: ['chatMessages', postId] });
            toast.success('Message edited');
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to edit'),
    });

    const deleteMutation = useMutation({
        mutationFn: (messageId: string) => chatService.deleteMessage(messageId),
        onSuccess: () => {
            setShowActionMenu(false);
            setSelectedMessage(null);
            queryClient.invalidateQueries({ queryKey: ['chatMessages', postId] });
            toast.success('Message deleted');
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to delete'),
    });

    const leaveMutation = useMutation({
        mutationFn: () => chatService.leaveRoom(postId),
        onSuccess: () => {
            toast.success('Left chat');
            navigation.goBack();
        },
        onError: (error: Error) => toast.error(error.message || 'Failed to leave'),
    });

    // =========================================================================
    // HANDLERS
    // =========================================================================
    const handleSend = useCallback(() => {
        const text = messageText.trim();
        if (!text) return;
        sendMutation.mutate(text);
    }, [messageText, sendMutation]);

    const handleAttachment = useCallback(async () => {
        // Request permission
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            toast.error('Permission to access photos is required');
            return;
        }

        // Launch media picker (images and videos)
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            quality: 0.8,
            videoMaxDuration: 60, // 60 seconds max
        });

        if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            const mimeType = asset.type === 'video' ? 'video/mp4' : (asset.mimeType || 'image/jpeg');
            sendMediaMutation.mutate({ uri: asset.uri, mimeType });
        }
    }, [sendMediaMutation, toast]);

    const handleCamera = useCallback(async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            toast.error('Permission to access camera is required');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
            const asset = result.assets[0];
            const mimeType = asset.mimeType || 'image/jpeg';
            sendMediaMutation.mutate({ uri: asset.uri, mimeType });
        }
    }, [sendMediaMutation, toast]);

    const handleViewParticipants = useCallback(() => {
        navigation.navigate('ChatParticipants', { postId });
    }, [navigation, postId]);

    const handleLongPress = useCallback((message: Message) => {
        // Only allow actions on own messages
        if (message.senderId === user?._id && !message.isDeleted) {
            setSelectedMessage(message);
            setShowActionMenu(true);
        }
    }, [user?._id]);

    const handleEdit = useCallback(() => {
        if (selectedMessage) {
            setEditText(selectedMessage.content?.text || '');
            setEditMode(true);
            setShowActionMenu(false);
        }
    }, [selectedMessage]);

    const handleSaveEdit = useCallback(() => {
        if (selectedMessage && editText.trim()) {
            editMutation.mutate({ messageId: selectedMessage._id, text: editText.trim() });
        }
    }, [selectedMessage, editText, editMutation]);

    const handleDelete = useCallback(() => {
        setShowActionMenu(false);
        setShowDeleteConfirm(true);
    }, []);

    const confirmDelete = useCallback(() => {
        if (selectedMessage) {
            deleteMutation.mutate(selectedMessage._id);
        }
        setShowDeleteConfirm(false);
    }, [selectedMessage, deleteMutation]);

    const handleLeaveChat = useCallback(() => {
        setShowLeaveConfirm(true);
    }, []);

    const confirmLeave = useCallback(() => {
        leaveMutation.mutate();
        setShowLeaveConfirm(false);
    }, [leaveMutation]);

    // Media handlers
    const handleVideoPress = useCallback((url: string) => {
        setVideoUrl(url);
    }, []);

    const handleImagePress = useCallback((url: string) => {
        setImageUrl(url);
    }, []);

    const closeVideoPlayer = useCallback(() => {
        setVideoUrl(null);
    }, []);

    const closeImageViewer = useCallback(() => {
        setImageUrl(null);
    }, []);

    // =========================================================================
    // RENDER MESSAGE
    // =========================================================================
    const renderMessage = useCallback(({ item }: { item: Message }) => {
        const isOwn = item.senderId === user?._id;
        return (
            <MessageBubble
                message={item}
                isOwn={isOwn}
                colors={colors}
                onLongPress={() => handleLongPress(item)}
                onVideoPress={handleVideoPress}
                onImagePress={handleImagePress}
            />
        );
    }, [user?._id, colors, handleLongPress, handleVideoPress, handleImagePress]);

    // =========================================================================
    // RENDER
    // =========================================================================
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 8, backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.headerContent} onPress={handleViewParticipants}>
                    <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                        {postTitle}
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                        Tap to see participants
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleViewParticipants} style={styles.headerBtn}>
                    <Ionicons name="people" size={22} color={colors.primary} />
                </TouchableOpacity>

                <TouchableOpacity onPress={handleLeaveChat} style={styles.headerBtn}>
                    <Ionicons name="exit-outline" size={22} color={colors.error} />
                </TouchableOpacity>
            </View>

            {/* Messages */}
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={0}
            >
                {isLoading ? (
                    <View style={styles.centered}>
                        <LoadingSpinner size="lg" />
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        keyExtractor={(item, index) => item._id || `msg-${index}`}
                        renderItem={renderMessage}
                        contentContainerStyle={styles.messagesList}
                        inverted
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.emptyMessages}>
                                <Ionicons name="chatbubble-ellipses-outline" size={48} color={colors.textTertiary} />
                                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                    No messages yet. Start the conversation!
                                </Text>
                            </View>
                        }
                    />
                )}

                {/* Typing Indicator */}
                {typingText && (
                    <View style={[styles.typingIndicator, { backgroundColor: colors.surface }]}>
                        <Text style={[styles.typingText, { color: colors.textSecondary }]}>
                            {typingText}
                        </Text>
                    </View>
                )}

                {/* Edit Mode Input */}
                {editMode ? (
                    <View style={[styles.inputBar, { backgroundColor: colors.card, paddingBottom: insets.bottom + 8 }]}>
                        <TextInput
                            style={[styles.textInput, { backgroundColor: colors.surface, color: colors.text }]}
                            placeholder="Edit message..."
                            placeholderTextColor={colors.textTertiary}
                            value={editText}
                            onChangeText={setEditText}
                            multiline
                            autoFocus
                        />
                        <TouchableOpacity
                            style={[styles.sendBtn, { backgroundColor: colors.textTertiary }]}
                            onPress={() => { setEditMode(false); setSelectedMessage(null); }}
                        >
                            <Ionicons name="close" size={20} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.sendBtn, { backgroundColor: editText.trim() ? colors.primary : colors.surface }]}
                            onPress={handleSaveEdit}
                            disabled={!editText.trim() || editMutation.isPending}
                        >
                            <Ionicons name="checkmark" size={20} color={editText.trim() ? '#fff' : colors.textTertiary} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    /* Normal Input Bar */
                    <View style={[styles.inputBar, { backgroundColor: colors.card, paddingBottom: insets.bottom + 8 }]}>
                        {/* Attachment buttons */}
                        <TouchableOpacity
                            style={styles.attachBtn}
                            onPress={handleCamera}
                            disabled={sendMediaMutation.isPending}
                        >
                            <Ionicons name="camera" size={22} color={colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.attachBtn}
                            onPress={handleAttachment}
                            disabled={sendMediaMutation.isPending}
                        >
                            <Ionicons name="image" size={22} color={colors.primary} />
                        </TouchableOpacity>

                        {/* Text input */}
                        <TextInput
                            style={[styles.textInput, { backgroundColor: colors.surface, color: colors.text }]}
                            placeholder="Type a message..."
                            placeholderTextColor={colors.textTertiary}
                            value={messageText}
                            onChangeText={(text) => { setMessageText(text); handleTyping(); }}
                            multiline
                            maxLength={1000}
                        />

                        {/* Send button */}
                        <TouchableOpacity
                            style={[
                                styles.sendBtn,
                                { backgroundColor: messageText.trim() ? colors.primary : colors.surface },
                            ]}
                            onPress={handleSend}
                            disabled={!messageText.trim() || sendMutation.isPending || sendMediaMutation.isPending}
                        >
                            {(sendMutation.isPending || sendMediaMutation.isPending) ? (
                                <LoadingSpinner size="sm" color="#fff" />
                            ) : (
                                <Ionicons
                                    name="send"
                                    size={20}
                                    color={messageText.trim() ? '#fff' : colors.textTertiary}
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                )}
            </KeyboardAvoidingView>

            {/* Action Menu Modal */}
            <Modal
                visible={showActionMenu}
                transparent
                animationType="fade"
                onRequestClose={() => setShowActionMenu(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowActionMenu(false)}
                >
                    <View style={[styles.actionMenu, { backgroundColor: colors.card }]}>
                        <TouchableOpacity style={styles.actionItem} onPress={handleEdit}>
                            <Ionicons name="pencil" size={20} color={colors.primary} />
                            <Text style={[styles.actionText, { color: colors.text }]}>Edit</Text>
                        </TouchableOpacity>
                        <View style={[styles.actionDivider, { backgroundColor: colors.border }]} />
                        <TouchableOpacity style={styles.actionItem} onPress={handleDelete}>
                            <Ionicons name="trash" size={20} color={colors.error} />
                            <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                visible={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={confirmDelete}
                title="Delete Message"
                message="Are you sure you want to delete this message? This action cannot be undone."
                confirmText="Delete"
                type="danger"
                icon="trash-outline"
                loading={deleteMutation.isPending}
            />

            {/* Leave Chat Confirmation Modal */}
            <ConfirmationModal
                visible={showLeaveConfirm}
                onClose={() => setShowLeaveConfirm(false)}
                onConfirm={confirmLeave}
                title="Leave Chat"
                message="Are you sure you want to leave this chat? You can rejoin later."
                confirmText="Leave"
                type="warning"
                icon="exit-outline"
                loading={leaveMutation.isPending}
            />

            {/* Video Player Modal */}
            <Modal
                visible={!!videoUrl}
                transparent={false}
                animationType="fade"
                onRequestClose={closeVideoPlayer}
                statusBarTranslucent
            >
                <View style={styles.videoPlayerContainer}>
                    <StatusBar hidden />
                    <Video
                        ref={videoRef}
                        source={{ uri: videoUrl || '' }}
                        style={styles.videoPlayer}
                        useNativeControls
                        resizeMode={ResizeMode.CONTAIN}
                        shouldPlay
                        isLooping={false}
                    />
                    <TouchableOpacity
                        style={styles.videoCloseBtn}
                        onPress={closeVideoPlayer}
                    >
                        <Ionicons name="close" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
            </Modal>

            {/* Image Viewer Modal */}
            <Modal
                visible={!!imageUrl}
                transparent
                animationType="fade"
                onRequestClose={closeImageViewer}
                statusBarTranslucent
            >
                <View style={styles.imageViewerContainer}>
                    <TouchableOpacity
                        style={styles.imageCloseBtn}
                        onPress={closeImageViewer}
                    >
                        <Ionicons name="close" size={28} color="#fff" />
                    </TouchableOpacity>
                    <Image
                        source={{ uri: imageUrl || '' }}
                        style={styles.fullImage}
                        resizeMode="contain"
                    />
                </View>
            </Modal>
        </View>
    );
};

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
    container: { flex: 1 },
    flex: { flex: 1 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backBtn: { padding: 4 },
    headerContent: { flex: 1 },
    headerTitle: { fontSize: 17, fontWeight: '600' },
    headerSubtitle: { fontSize: 12, marginTop: 2 },
    headerBtn: { padding: 8 },

    // Messages - WhatsApp Style
    messagesList: { padding: 12, paddingTop: 8 },
    messageRow: { marginBottom: 4, maxWidth: '85%' },
    messageRowOwn: { alignSelf: 'flex-end' },
    messageMeta: { marginBottom: 4 },
    senderName: { fontSize: 13, fontWeight: '600', marginBottom: 4 },

    // Bubble styles
    messageBubble: {
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 12,
        minWidth: 80,
    },
    bubbleOwn: {
        borderTopRightRadius: 4,
        borderBottomRightRadius: 16,
    },
    bubbleOther: {
        borderTopLeftRadius: 4,
        borderBottomLeftRadius: 16,
    },
    mediaBubble: {
        padding: 4,
        overflow: 'hidden',
    },

    // Media styles
    mediaWrapper: { position: 'relative' },
    messageMedia: {
        width: 240,
        height: 180,
        borderRadius: 10,
    },
    messageMediaFull: {
        borderRadius: 8,
    },

    // Video overlay
    videoPlayOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    playCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.8)',
    },
    durationBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
    },
    durationText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
    },

    // Text and time
    textRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
    },
    messageText: { fontSize: 15, lineHeight: 20, marginRight: 4 },
    deletedText: { fontStyle: 'italic', opacity: 0.6 },
    timeInline: {
        fontSize: 11,
        marginLeft: 'auto',
        alignSelf: 'flex-end',
    },
    messageTime: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },

    // Media time overlay
    mediaTimeContainer: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    mediaTime: {
        color: '#fff',
        fontSize: 11,
    },

    // Legacy compatibility
    messageImage: { width: 200, height: 150, borderRadius: 8, marginBottom: 8 },
    mediaContainer: { position: 'relative' },
    playButtonOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 8,
    },
    playButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(0,0,0,0.6)',
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Empty state
    emptyMessages: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        transform: [{ scaleY: -1 }],
    },
    emptyText: { fontSize: 15, marginTop: 12, textAlign: 'center' },

    // Input
    inputBar: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        paddingTop: 12,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    textInput: {
        flex: 1,
        minHeight: 44,
        maxHeight: 100,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 22,
        fontSize: 15,
    },
    attachBtn: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    sendBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionMenu: {
        borderRadius: 16,
        minWidth: 180,
        overflow: 'hidden',
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        gap: 12,
    },
    actionText: { fontSize: 16, fontWeight: '500' },
    actionDivider: { height: 1 },

    // Typing indicator
    typingIndicator: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        marginHorizontal: 16,
        marginBottom: 4,
    },
    typingText: {
        fontSize: 13,
        fontStyle: 'italic',
    },

    // Video Player Modal
    videoPlayerContainer: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    videoPlayer: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
    videoCloseBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },

    // Image Viewer Modal
    imageViewerContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.95)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageCloseBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    fullImage: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height * 0.8,
    },
});

export default ChatRoomScreen;
