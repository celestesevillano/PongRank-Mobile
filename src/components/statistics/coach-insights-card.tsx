import { Lightbulb, RotateCw, Sparkles } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { AuthButton } from '@/components/auth/auth-button';
import { ScreenState } from '@/components/common/screen-state';
import { Brand, Spacing } from '@/constants/theme';
import { useFetch } from '@/hooks/use-fetch';
import { coachInsightsService } from '@/services/coach-insights.service';
import { toApiError } from '@/utils/api-error';

/**
 * "Consejos de tu coach": muestra el resumen y los 3 tips que genera el backend a partir
 * de las últimas sesiones de Coach del jugador (IA cuando está disponible, reglas si no).
 * Solo se renderiza para jugadores con plan PRO o ENTERPRISE (mismo acceso que el Coach).
 */
export function CoachInsightsCard({ playerId }: { playerId: number }) {
  const insights = useFetch(async (signal) => {
    try {
      return await coachInsightsService.get(playerId, signal);
    } catch (error) {
      if (toApiError(error).status === 404) return null;
      throw error;
    }
  }, [playerId]);

  if (!insights.loading && !insights.error && !insights.data) {
    // Sin sesiones de Coach todavía: no tiene sentido mostrar la tarjeta.
    return null;
  }

  const data = insights.data;
  const lastSessionDate = data?.lastSessionAt
    ? new Date(data.lastSessionAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' })
    : null;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Lightbulb color={Brand.cyan} size={18} />
        </View>
        <Text accessibilityRole="header" style={styles.title}>Consejos de tu coach</Text>
      </View>

      <ScreenState
        loading={insights.loading && !data}
        error={insights.error}
        errorMessage="No pudimos cargar tus consejos. Intenta de nuevo."
        onRetry={insights.refetch}
        retryIcon={RotateCw}
      />

      {data ? (
        <>
          <Text style={styles.summary}>{data.summary}</Text>

          <View style={styles.tips}>
            {data.tips.map((tip, index) => (
              <View key={index} style={styles.tipRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

          {data.generatedBy === 'ai' ? (
            <View style={styles.aiBadge}>
              <Sparkles color={Brand.cyan} size={12} />
              <Text style={styles.aiBadgeText}>Generado por IA</Text>
            </View>
          ) : null}

          <View style={styles.footer}>
            {lastSessionDate ? <Text style={styles.lastSession}>Última sesión: {lastSessionDate}</Text> : <View />}
            <AuthButton
              label="Actualizar"
              variant="secondary"
              icon={RotateCw}
              loading={insights.loading}
              onPress={insights.refetch}
              style={styles.refreshButton}
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
    gap: Spacing.two,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  iconBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: Brand.background, alignItems: 'center', justifyContent: 'center' },
  title: { color: Brand.text, fontSize: 16, fontWeight: '800', flexShrink: 1 },
  summary: { color: Brand.textSecondary, fontSize: 14, lineHeight: 20 },
  tips: { gap: Spacing.one },
  tipRow: { flexDirection: 'row', gap: Spacing.one },
  bullet: { color: Brand.cyan, fontWeight: '800' },
  tipText: { flex: 1, color: Brand.text, fontSize: 14, lineHeight: 20 },
  aiBadge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Brand.background, borderRadius: 8, paddingHorizontal: Spacing.two, paddingVertical: 4 },
  aiBadgeText: { color: Brand.cyan, fontSize: 11, fontWeight: '700' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two, marginTop: Spacing.one },
  lastSession: { color: Brand.textSecondary, fontSize: 12 },
  refreshButton: { minHeight: 36, paddingVertical: Spacing.one, paddingHorizontal: Spacing.three },
});
