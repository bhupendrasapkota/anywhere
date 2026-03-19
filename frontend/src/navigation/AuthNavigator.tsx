import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types';
import { useTheme } from '../theme';
import {
    WelcomeScreen,
    LoginScreen,
    RegisterScreen,
    ForgotPasswordScreen,
    ResetPasswordScreen,
    VerifyEmailScreen,
} from '../screens/Auth';

// ============================================================================
// AUTH NAVIGATOR - Unauthenticated user flow
// ============================================================================
const AuthStack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator: React.FC = () => {
    const { colors } = useTheme();

    return (
        <AuthStack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'slide_from_right',
            }}
        >
            <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
            <AuthStack.Screen name="Login" component={LoginScreen} />
            <AuthStack.Screen name="Register" component={RegisterScreen} />
            <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} />
            <AuthStack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
        </AuthStack.Navigator>
    );
};
