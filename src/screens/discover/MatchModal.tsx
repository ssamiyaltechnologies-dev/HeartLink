import React, { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, View } from 'react-native';
import { Button } from '../../components/Button';
import { Photo } from '../../components/Photo';
import { Muted, Text } from '../../components/Text';
import { Profile } from '../../data/types';
import { colors, radius, spacing } from '../../theme';

export function MatchModal({ me, them, onMessage, onClose }: { me: Profile; them?: Profile; onMessage: () => void; onClose: () => void }) {
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!them) return;
    scale.setValue(0.9); opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 7 }),
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [them]);
  if (!them) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
          <View style={styles.photos}>
            {me.photos[0] !== undefined && <Photo source={me.photos[0]} style={[styles.photo, { transform: [{ rotate: '-6deg' }], marginRight: -24 }]} />}
            <Photo source={them.photos[0]} style={[styles.photo, { transform: [{ rotate: '5deg' }] }]} />
          </View>
          <Text variant="label" color={colors.primaryDeep} center>It’s mutual</Text>
          <Text variant="title" center style={{ marginTop: 4 }}>You and {them.name} liked each other</Text>
          <Muted center style={{ marginTop: spacing.xs, fontSize: 14 }}>Start with something from their profile. It beats “hi”.</Muted>
          <View style={{ gap: spacing.sm, marginTop: spacing.lg, alignSelf: 'stretch' }}>
            <Button title={`Message ${them.name}`} icon="send" onPress={onMessage} />
            <Button title="Keep exploring" kind="ghost" onPress={onClose} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg },
  card: { backgroundColor: colors.background, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center' },
  photos: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.lg },
  photo: { width: 120, height: 156, borderRadius: radius.lg, borderWidth: 4, borderColor: colors.card },
});
