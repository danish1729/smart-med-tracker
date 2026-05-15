import { StyleSheet, SectionList, Pressable, View as RNView } from 'react-native';
import { Text, View } from '@/components/Themed';
import { useMedicationStore } from '@/store/useMedicationStore';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { format } from 'date-fns';
import { CheckCircle2, Circle, Edit2 } from 'lucide-react-native';
import { Medication } from '@/types';
import { router } from 'expo-router';

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { medications, toggleDoseTaken } = useMedicationStore();

  const isTakenToday = (takenHistory: string[], doseIdentifier: string) => {
    return takenHistory.includes(doseIdentifier);
  };

  const timelineItems = medications
    .flatMap((med) =>
      (med.times || [med.time]).map((time) => ({
        ...med,
        time, // specific time for this dose card
        doseIdentifier: `${format(new Date(), 'yyyy-MM-dd')}_${time}`,
      }))
    )
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  const notTakenItems = timelineItems.filter((item) => !isTakenToday(item.takenHistory, item.doseIdentifier));
  const takenItems = timelineItems.filter((item) => isTakenToday(item.takenHistory, item.doseIdentifier));

  const sections = [];
  if (notTakenItems.length > 0) {
    sections.push({ title: 'To Take', data: notTakenItems });
  }
  if (takenItems.length > 0) {
    sections.push({ title: 'Completed', data: takenItems });
  }

  const handleToggleTaken = (id: string, doseIdentifier: string) => {
    toggleDoseTaken(id, doseIdentifier);
  };

  const formatDisplayTime = (time24: string) => {
    const [h, m] = time24.split(':');
    let hour = parseInt(h);
    const period = hour >= 12 ? 'PM' : 'AM';
    if (hour > 12) hour -= 12;
    if (hour === 0) hour = 12;
    return `${hour.toString().padStart(2, '0')}:${m} ${period}`;
  };

  const renderItem = ({ item }: { item: Medication & { doseIdentifier: string; time: string } }) => {
    const taken = isTakenToday(item.takenHistory, item.doseIdentifier);
    return (
      <RNView style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <RNView style={styles.cardHeader}>
          <Text style={[styles.time, { color: colors.secondary }]}>{formatDisplayTime(item.time)}</Text>
        </RNView>
        <RNView style={styles.cardBody}>
          <RNView style={styles.medInfo}>
            <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
            <Text style={styles.dosage}>{item.dosage.amount} {item.dosage.unit}</Text>
            <Text style={styles.frequency}>{item.frequency.replace('_', ' ')}</Text>
          </RNView>
          <RNView style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Pressable onPress={() => router.push({ pathname: '/edit/[id]', params: { id: item.id } })} style={[styles.checkButton, { marginRight: 8 }]}>
              <Edit2 color={colors.tabIconDefault} size={24} />
            </Pressable>
            <Pressable onPress={() => handleToggleTaken(item.id, item.doseIdentifier)} style={styles.checkButton}>
              {taken ? (
                <CheckCircle2 color={colors.success} size={32} />
              ) : (
                <Circle color={colors.tint} size={32} />
              )}
            </Pressable>
          </RNView>
        </RNView>
      </RNView>
    );
  };

  return (
    <RNView style={[styles.container, { backgroundColor: colors.background }]}>
      <SectionList
        sections={sections}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        )}
        keyExtractor={(item) => item.doseIdentifier}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <RNView style={[styles.emptyContainer, { backgroundColor: 'transparent' }]}>
            <Text style={styles.emptyText}>No upcoming medications.</Text>
            <Text style={styles.emptySubtext}>Head over to the Add Med tab to create a schedule.</Text>
          </RNView>
        }
      />
    </RNView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 8,
  },
  time: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medInfo: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dosage: {
    fontSize: 16,
    color: '#718096',
    marginBottom: 2,
  },
  frequency: {
    fontSize: 14,
    color: '#A0AEC0',
    textTransform: 'capitalize',
  },
  checkButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },
});
