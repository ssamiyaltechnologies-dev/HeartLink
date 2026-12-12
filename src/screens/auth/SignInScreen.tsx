import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Header } from '../../components/Header';
import { Screen } from '../../components/Screen';
import { Muted } from '../../components/Text';
import { RootStackParamList } from '../../navigation/types';
import { spacing } from '../../theme';

export function SignInScreen() {
  const nav = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'SignIn'>>();
  const isPhone = params.method === 'phone';
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const submit = () => {
    const v = value.trim();
    if (isPhone && !/^[6-9]\d{9}$/.test(v.replace(/\s/g, ''))) return setError('Enter a valid 10-digit Indian mobile number.');
    if (!isPhone && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return setError('Enter a valid email address.');
    setError(undefined);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      nav.navigate('Otp', { method: params.method, contact: isPhone ? `+91 ${v.replace(/\s/g, '')}` : v.toLowerCase() });
    }, 700);
  };

  return (
    <Screen keyboard footer={<Button title="Send code" onPress={submit} loading={loading} disabled={!value.trim()} />}>
      <Header back title={isPhone ? 'What’s your number?' : 'What’s your email?'} subtitle={isPhone ? 'We’ll text you a 6-digit code. Your number is never shown on your profile.' : 'We’ll email you a 6-digit code to sign in.'} large />
      <View style={{ gap: spacing.md, marginTop: spacing.md }}>
        <Field
          label={isPhone ? 'Mobile number' : 'Email'}
          prefix={isPhone ? '+91' : undefined}
          value={value}
          onChangeText={(t) => { setValue(t); setError(undefined); }}
          keyboardType={isPhone ? 'phone-pad' : 'email-address'}
          autoCapitalize="none"
          autoComplete={isPhone ? 'tel' : 'email'}
          placeholder={isPhone ? '98480 12345' : 'you@example.com'}
          maxLength={isPhone ? 11 : 80}
          error={error}
          autoFocus
          onSubmitEditing={submit}
        />
        <Muted>Prototype: no message is actually sent. Any 6-digit code will work on the next step.</Muted>
      </View>
    </Screen>
  );
}
