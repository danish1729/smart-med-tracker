import React from 'react';
import { StyleSheet, ScrollView, View as RNView } from 'react-native';
import { Text } from '@/components/Themed';
import { useMedicationStore } from '@/store/useMedicationStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { format, subDays } from 'date-fns';
import { Activity, CheckCircle2, AlertCircle } from 'lucide-react-native';

export default function ReportsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { medications } = useMedicationStore();

  const today = new Date();
  const last7Days = Array.from({ length: 7 }, (_, i) => subDays(today, i));

  // Count total doses scheduled per day (all meds * all times)
  const totalDosesPerDay = medications.reduce((acc, med) => acc + (med.times?.length || (med.time ? 1 : 0)), 0);
  const totalScheduled7Days = totalDosesPerDay * 7;

  // Count taken doses in the last 7 days
  let totalTaken7Days = 0;
  medications.forEach(med => {
    med.takenHistory.forEach(historyItem => {
      const datePart = historyItem.split('_')[0]; // YYYY-MM-DD
      const isWithin7Days = last7Days.some(d => format(d, 'yyyy-MM-dd') === datePart);
      if (isWithin7Days) {
        totalTaken7Days++;
      }
    });
  });

  const adherenceRate = totalScheduled7Days === 0 ? 0 : Math.round((totalTaken7Days / totalScheduled7Days) * 100);

  // Today's summary
  const todayStr = format(today, 'yyyy-MM-dd');
  let todayTaken = 0;
  medications.forEach(med => {
    med.takenHistory.forEach(historyItem => {
      if (historyItem.startsWith(todayStr)) todayTaken++;
    });
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Adherence Report</Text>
      <Text style={styles.subtitle}>Your 7-day medication performance</Text>

      <RNView style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <RNView style={styles.cardHeader}>
          <Activity color={colors.tint} size={24} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Overview</Text>
        </RNView>
        
        <RNView style={styles.statsRow}>
          <RNView style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.tint }]}>{adherenceRate}%</Text>
            <Text style={styles.statLabel}>Adherence Rate</Text>
          </RNView>
          <RNView style={styles.statDivider} />
          <RNView style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.text }]}>{totalTaken7Days} / {totalScheduled7Days}</Text>
            <Text style={styles.statLabel}>Doses Taken</Text>
          </RNView>
        </RNView>
      </RNView>

      <RNView style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <RNView style={styles.cardHeader}>
          <CheckCircle2 color={colors.success} size={24} />
          <Text style={[styles.cardTitle, { color: colors.text }]}>Today's Progress</Text>
        </RNView>
        <RNView style={styles.statsRow}>
          <RNView style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.success }]}>{todayTaken}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </RNView>
          <RNView style={styles.statDivider} />
          <RNView style={styles.statBox}>
            <Text style={[styles.statValue, { color: colors.danger }]}>{totalDosesPerDay - todayTaken}</Text>
            <Text style={styles.statLabel}>Remaining</Text>
          </RNView>
        </RNView>
      </RNView>

      <Text style={[styles.pageTitle, { marginTop: 24, fontSize: 20 }]}>Medication Breakdown</Text>
      
      {medications.length === 0 ? (
        <RNView style={[styles.emptyContainer, { backgroundColor: 'transparent' }]}>
          <AlertCircle color="#718096" size={32} style={{ marginBottom: 12 }} />
          <Text style={styles.emptyText}>No medications added.</Text>
        </RNView>
      ) : (
        medications.map((med) => {
          const medDosesPerDay = med.times?.length || 1;
          const medScheduled7Days = medDosesPerDay * 7;
          
          let medTaken7Days = 0;
          med.takenHistory.forEach(historyItem => {
            const datePart = historyItem.split('_')[0];
            const isWithin7Days = last7Days.some(d => format(d, 'yyyy-MM-dd') === datePart);
            if (isWithin7Days) medTaken7Days++;
          });

          const rate = medScheduled7Days === 0 ? 0 : Math.round((medTaken7Days / medScheduled7Days) * 100);

          return (
            <RNView key={med.id} style={[styles.medCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <RNView>
                <Text style={[styles.medName, { color: colors.text }]}>{med.name}</Text>
                <Text style={styles.medDetail}>{med.dosage.amount} {med.dosage.unit} • {med.frequency.replace('_', ' ')}</Text>
              </RNView>
              <RNView style={styles.medRateBox}>
                <Text style={[styles.medRateValue, { color: rate >= 80 ? colors.success : rate >= 50 ? '#DD6B20' : colors.danger }]}>
                  {rate}%
                </Text>
              </RNView>
            </RNView>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 20,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E2E8F0',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#718096',
  },
  medCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  medDetail: {
    fontSize: 14,
    color: '#718096',
    textTransform: 'capitalize',
  },
  medRateBox: {
    backgroundColor: '#F7FAFC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  medRateValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
