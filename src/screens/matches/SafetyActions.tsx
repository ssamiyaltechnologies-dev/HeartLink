import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../components/Button';
import { Field } from '../../components/Field';
import { Sheet, SheetOption } from '../../components/Sheet';
import { Muted, Text } from '../../components/Text';
import { Profile } from '../../data/types';
import { useApp } from '../../state/AppStore';
import { colors, spacing } from '../../theme';

const REASONS = [
  'Fake profile or impersonation',
  'Harassment or abusive messages',
  'Inappropriate photos',
  'Scam, money requests or spam',
  'Appears to be under 18',
  'Something else',
];

type Mode = 'menu' | 'report' | 'confirm-unmatch' | 'confirm-block' | 'done';

export function SafetyActions({ profile, visible, onClose, isMatch, onDone, onViewProfile }: { profile: Profile; visible: boolean; onClose: () => void; isMatch: boolean; onDone: () => void; onViewProfile?: () => void }) {
  const { actions } = useApp();
  const [mode, setMode] = useState<Mode>('menu');
  const [reason, setReason] = useState<string>();
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [doneText, setDoneText] = useState('');

  const close = () => { setMode('menu'); setReason(undefined); setDetails(''); onClose(); };
  const finish = (text: string) => { setDoneText(text); setMode('done'); };

  return (
    <Sheet visible={visible} onClose={mode === 'done' ? () => { close(); onDone(); } : close}
      title={mode === 'report' ? `Report ${profile.name}` : mode === 'confirm-unmatch' ? `Unmatch ${profile.name}?` : mode === 'confirm-block' ? `Block ${profile.name}?` : mode === 'done' ? 'Done' : undefined}
      subtitle={mode === 'report' ? 'Reports are confidential. They won’t know it was you.' : undefined}>
      {mode === 'menu' && (
        <View>
          {onViewProfile && <SheetOption icon="user" label="View profile" onPress={() => { close(); onViewProfile(); }} />}
          {isMatch && <SheetOption icon="user-minus" label="Unmatch" detail="The chat closes for both of you." onPress={() => setMode('confirm-unmatch')} />}
          <SheetOption icon="slash" label="Block" detail="You won’t see each other anywhere on Chemistry." onPress={() => setMode('confirm-block')} />
          <SheetOption icon="flag" label="Report" detail="Tell us if something isn’t right." danger onPress={() => setMode('report')} />
          <SheetOption icon="x" label="Cancel" onPress={close} />
        </View>
      )}
      {mode === 'report' && (
        <View style={{ gap: spacing.sm }}>
          {REASONS.map((r) => <SheetOption key={r} icon={reason === r ? 'check-circle' : 'circle'} label={r} onPress={() => setReason(r)} />)}
          <Field value={details} onChangeText={setDetails} placeholder="Details (optional)" multiline maxLength={500} />
          <SheetOption icon={alsoBlock ? 'check-square' : 'square'} label="Also block them" onPress={() => setAlsoBlock(!alsoBlock)} />
          <Button title="Submit report" kind="dark" disabled={!reason} onPress={() => {
            actions.report(profile.id);
            if (alsoBlock) actions.block(profile.id);
            finish(alsoBlock ? `Thanks. We’ve received your report and blocked ${profile.name}. Our team reviews every report.` : 'Thanks. We’ve received your report. Our team reviews every report.');
          }} />
        </View>
      )}
      {mode === 'confirm-unmatch' && (
        <View style={{ gap: spacing.md }}>
          <Muted style={{ fontSize: 15 }}>The conversation ends for both of you and {profile.name} won’t appear again. This can’t be undone.</Muted>
          <Button title="Unmatch" kind="danger" onPress={() => { actions.unmatch(profile.id); actions.passProfile(profile.id); finish(`You’ve unmatched with ${profile.name}.`); }} />
          <Button title="Cancel" kind="ghost" onPress={() => setMode('menu')} />
        </View>
      )}
      {mode === 'confirm-block' && (
        <View style={{ gap: spacing.md }}>
          <Muted style={{ fontSize: 15 }}>{profile.name} won’t be able to see you or message you, and any match or plan is cancelled. You can unblock from Settings.</Muted>
          <Button title="Block" kind="danger" onPress={() => { actions.block(profile.id); finish(`${profile.name} is blocked.`); }} />
          <Button title="Cancel" kind="ghost" onPress={() => setMode('menu')} />
        </View>
      )}
      {mode === 'done' && (
        <View style={{ gap: spacing.md }}>
          <Text variant="body">{doneText}</Text>
          <Text variant="small" color={colors.muted}>If you feel unsafe, call 112.</Text>
          <Button title="Close" onPress={() => { close(); onDone(); }} />
        </View>
      )}
    </Sheet>
  );
}
