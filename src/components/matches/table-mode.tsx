import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Undo2, Volume2, VolumeX, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthButton } from '@/components/auth/auth-button';
import { Brand, Spacing } from '@/constants/theme';
import { useVoiceCoach } from '@/hooks/use-voice-coach';
import type { LiveMatchState } from '@/services/matches.service';
import { setsWon } from '@/utils/scoring';

const SET_POINT_SCORE = 10;

type TableModeProps = {
  state: LiveMatchState;
  opponentName: string;
  player1IsMe: boolean;
  busy: boolean;
  onPoint: () => void;
  onUndo: () => void;
  onClose: () => void;
};

type Snapshot = { revision: number; sets: number; mine: number; rival: number };

function perspective(state: LiveMatchState, player1IsMe: boolean) {
  const won = setsWon(state.completedSets);
  return {
    mine: player1IsMe ? state.scorePlayer1 : state.scorePlayer2,
    rival: player1IsMe ? state.scorePlayer2 : state.scorePlayer1,
    mySets: player1IsMe ? won.player1 : won.player2,
    rivalSets: player1IsMe ? won.player2 : won.player1,
  };
}

function announcement(state: LiveMatchState, player1IsMe: boolean, previous: Snapshot, opponentName: string) {
  const { mine, rival, mySets, rivalSets } = perspective(state, player1IsMe);
  const sets = state.completedSets;

  if (sets.length > previous.sets) {
    const last = sets[sets.length - 1];
    const myScore = player1IsMe ? last.scorePlayer1 : last.scorePlayer2;
    const rivalScore = player1IsMe ? last.scorePlayer2 : last.scorePlayer1;
    const setWinner = myScore > rivalScore ? 'Set para ti' : `Set para ${opponentName}`;
    if (state.finished) {
      return `${setWinner}, ${myScore} a ${rivalScore}. Partido terminado, ${mySets > rivalSets ? 'ganaste' : 'perdiste'} ${mySets} a ${rivalSets}.`;
    }
    return `${setWinner}, ${myScore} a ${rivalScore}. Vas ${mySets} a ${rivalSets} en sets.`;
  }

  if (mine === previous.mine && rival === previous.rival) return null;
  const leader = Math.max(mine, rival);
  const setPoint = leader >= SET_POINT_SCORE && mine !== rival ? (mine > rival ? '. Punto de set para ti' : `. Punto de set para ${opponentName}`) : '';
  return `${mine} a ${rival}${setPoint}`;
}

export function TableMode({ state, opponentName, player1IsMe, busy, onPoint, onUndo, onClose }: TableModeProps) {
  useKeepAwake();
  const [voiceOn, setVoiceOn] = useState(true);
  const { announce } = useVoiceCoach(null, voiceOn);
  const previous = useRef<Snapshot | null>(null);
  const { mine, rival, mySets, rivalSets } = perspective(state, player1IsMe);
  const canUndo = !busy && !state.finished && state.lastPointBy === (player1IsMe ? 1 : 2);

  useEffect(() => {
    const last = previous.current;
    previous.current = { revision: state.revision, sets: state.completedSets.length, mine, rival };
    if (!last || state.revision === last.revision) return;
    const message = announcement(state, player1IsMe, last, opponentName);
    if (state.completedSets.length > last.sets) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (rival > last.rival) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (message) announce(message);
  }, [announce, mine, opponentName, player1IsMe, rival, state]);

  const addPoint = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onPoint();
  };

  const undo = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onUndo();
  };

  return (
    <Modal visible animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text accessibilityRole="header" style={styles.title}>Modo mesa</Text>
            <Text style={styles.subtitle}>Set {state.completedSets.length + Number(!state.finished)} · Sets {mySets}–{rivalSets}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={voiceOn ? 'Silenciar marcador' : 'Activar voz del marcador'}
            onPress={() => setVoiceOn((value) => !value)} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            {voiceOn ? <Volume2 size={22} color={Brand.cyan} /> : <VolumeX size={22} color={Brand.textSecondary} />}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Salir del modo mesa" onPress={onClose}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <X size={24} color={Brand.text} />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sumar un punto propio. Vas ${mine} a ${rival}`}
          accessibilityHint="Toca en cualquier parte del recuadro"
          disabled={busy || state.finished}
          onPress={addPoint}
          style={({ pressed }) => [styles.pad, pressed && styles.padPressed, (busy || state.finished) && styles.padBusy]}>
          <Text style={styles.padLabel}>Tú</Text>
          <Text accessibilityLiveRegion="polite" style={styles.myScore}>{mine}</Text>
          <Text style={styles.hint}>{state.finished ? 'Partido terminado' : 'Toca en cualquier parte para sumar tu punto'}</Text>
        </Pressable>

        <View style={styles.rival}>
          <Text style={styles.rivalName} numberOfLines={1}>{opponentName}</Text>
          <Text style={styles.rivalScore}>{rival}</Text>
        </View>

        {state.finished ? (
          <AuthButton label="Revisar marcador" onPress={onClose} />
        ) : (
          <AuthButton label="Deshacer mi último punto" icon={Undo2} variant="secondary" disabled={!canUndo} onPress={undo} />
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.background, padding: Spacing.three, gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { color: Brand.text, fontSize: 22, fontWeight: '900', fontStyle: 'italic' },
  subtitle: { color: Brand.cyan, fontWeight: '700', fontVariant: ['tabular-nums'] },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: Brand.border },
  pressed: { opacity: 0.7 },
  pad: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two, borderRadius: 24, borderWidth: 1, borderColor: '#71333C', backgroundColor: '#241419', padding: Spacing.three },
  padPressed: { backgroundColor: '#3A1A21', transform: [{ scale: 0.98 }] },
  padBusy: { opacity: 0.6 },
  padLabel: { color: Brand.text, fontSize: 20, fontWeight: '800' },
  myScore: { color: '#FF5B66', fontSize: 168, lineHeight: 180, fontWeight: '900', fontVariant: ['tabular-nums'] },
  hint: { color: Brand.textSecondary, fontSize: 14, textAlign: 'center' },
  rival: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderRadius: 16, borderWidth: 1, borderColor: '#2A535D', backgroundColor: '#101F25', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  rivalName: { flex: 1, color: Brand.text, fontWeight: '700' },
  rivalScore: { color: Brand.cyan, fontSize: 40, fontWeight: '900', fontVariant: ['tabular-nums'] },
});
