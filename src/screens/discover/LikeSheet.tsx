import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Sheet } from '../../components/Sheet';
import { spacing } from '../../theme';

export function LikeSheet({ name, visible, onClose, onSend }: { name: string; visible: boolean; onClose: () => void; onSend: (note?: string) => void }) {
  const [note, setNote] = useState('');
  const send = (n?: string) => { onSend(n?.trim() || undefined); setNote(''); };
  return (
    <Sheet visible={visible} onClose={onClose} title={`Like ${name}`} subtitle="Add a note so they know what caught your eye. Optional, but it helps.">
      <View style={{ gap: spacing.md }}>
        <Field value={note} onChangeText={setNote} placeholder={`Ask ${name} about a prompt or interest…`} multiline maxLength={200} hint={`${note.length}/200`} autoFocus />
        <Button title={note.trim() ? 'Send like with note' : 'Send like'} icon="heart" onPress={() => send(note)} />
      </View>
    </Sheet>
  );
}
