import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, Pressable, ScrollView, View as RNView } from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useMedicationStore } from '@/store/useMedicationStore';
import { Frequency } from '@/types';
import { router, useLocalSearchParams } from 'expo-router';
import { scheduleMedicationNotification } from '@/utils/notifications';
import { Plus, Trash2 } from 'lucide-react-native';

interface TimeEntry {
  hour: string;
  minute: string;
  period: 'AM' | 'PM';
}

const formatTo24H = (t: TimeEntry) => {
  let h = parseInt(t.hour) || 0;
  if (t.period === 'PM' && h !== 12) h += 12;
  if (t.period === 'AM' && h === 12) h = 0;
  const hh = h.toString().padStart(2, '0');
  const mm = (parseInt(t.minute) || 0).toString().padStart(2, '0');
  return `${hh}:${mm}`;
};

const parseFrom24H = (time24: string): TimeEntry => {
  const [h, m] = time24.split(':');
  let hour = parseInt(h);
  const period = hour >= 12 ? 'PM' : 'AM';
  if (hour > 12) hour -= 12;
  if (hour === 0) hour = 12;
  return {
    hour: hour.toString().padStart(2, '0'),
    minute: m,
    period
  };
};

export default function EditMedicationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { medications, updateMedication } = useMedicationStore();
  
  const existingMed = medications.find(m => m.id === id);

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('pill');
  const [frequency, setFrequency] = useState<Frequency>('daily');
  const [times, setTimes] = useState<TimeEntry[]>([{ hour: '08', minute: '00', period: 'AM' }]);

  useEffect(() => {
    if (existingMed) {
      setName(existingMed.name);
      setAmount(existingMed.dosage.amount);
      setUnit(existingMed.dosage.unit);
      setFrequency(existingMed.frequency);
      if (existingMed.times && existingMed.times.length > 0) {
        setTimes(existingMed.times.map(parseFrom24H));
      } else if (existingMed.time) {
        setTimes([parseFrom24H(existingMed.time)]);
      }
    }
  }, [existingMed]);

  if (!existingMed) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Medication not found</Text>
      </View>
    );
  }

  const handleAddTime = () => {
    if (times.length < 3) {
      setTimes([...times, { hour: '12', minute: '00', period: 'PM' }]);
    }
  };

  const handleRemoveTime = (index: number) => {
    setTimes(times.filter((_, i) => i !== index));
  };

  const handleTimeChange = (index: number, field: keyof TimeEntry, value: string) => {
    const newTimes = [...times];
    newTimes[index] = { ...newTimes[index], [field]: value };
    setTimes(newTimes);
  };

  const handleSave = async () => {
    if (!name || !amount) {
      alert('Please fill in required fields: Name and Dosage amount.');
      return;
    }

    const parsedTimes = times.map(formatTo24H);

    updateMedication(id as string, {
      name,
      dosage: { amount, unit },
      times: parsedTimes,
      frequency,
    });
    
    // Simple way: just re-schedule all of them
    // (A complete system would cancel old notifications first)
    for (const timeStr of parsedTimes) {
      try {
        await scheduleMedicationNotification(name, timeStr);
      } catch (e) {
        console.log('Notification schedule failed', e);
      }
    }
    
    router.back();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Medication Name</Text>
      <TextInput
        style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
        placeholder="e.g., Aspirin"
        placeholderTextColor={colors.tabIconDefault}
        value={name}
        onChangeText={setName}
      />

      <RNView style={styles.row}>
        <RNView style={{ flex: 1, marginRight: 8 }}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
            placeholder="e.g., 200"
            placeholderTextColor={colors.tabIconDefault}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
        </RNView>
        <RNView style={{ flex: 1, marginLeft: 8 }}>
          <Text style={styles.label}>Unit</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.card }]}
            placeholder="e.g., mg"
            placeholderTextColor={colors.tabIconDefault}
            value={unit}
            onChangeText={setUnit}
          />
        </RNView>
      </RNView>

      <RNView style={styles.sectionHeader}>
        <Text style={styles.label}>Dose Times (up to 3)</Text>
        {times.length < 3 && (
          <Pressable onPress={handleAddTime} style={styles.addButton}>
            <Plus size={20} color={colors.tint} />
            <Text style={{ color: colors.tint, marginLeft: 4, fontWeight: '600' }}>Add Dose</Text>
          </Pressable>
        )}
      </RNView>

      {times.map((t, index) => (
        <RNView key={index} style={[styles.timeRow, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <TextInput
            style={[styles.timeInput, { color: colors.text, borderColor: colors.border }]}
            keyboardType="numeric"
            maxLength={2}
            value={t.hour}
            onChangeText={(val) => handleTimeChange(index, 'hour', val)}
            placeholder="HH"
          />
          <Text style={{ marginHorizontal: 4, fontSize: 20, color: colors.text }}>:</Text>
          <TextInput
            style={[styles.timeInput, { color: colors.text, borderColor: colors.border }]}
            keyboardType="numeric"
            maxLength={2}
            value={t.minute}
            onChangeText={(val) => handleTimeChange(index, 'minute', val)}
            placeholder="MM"
          />

          <RNView style={styles.periodToggle}>
            <Pressable
              style={[styles.periodButton, t.period === 'AM' && { backgroundColor: colors.tint }]}
              onPress={() => handleTimeChange(index, 'period', 'AM')}
            >
              <Text style={[styles.periodText, t.period === 'AM' && { color: '#FFF' }]}>AM</Text>
            </Pressable>
            <Pressable
              style={[styles.periodButton, t.period === 'PM' && { backgroundColor: colors.tint }]}
              onPress={() => handleTimeChange(index, 'period', 'PM')}
            >
              <Text style={[styles.periodText, t.period === 'PM' && { color: '#FFF' }]}>PM</Text>
            </Pressable>
          </RNView>

          {times.length > 1 && (
            <Pressable onPress={() => handleRemoveTime(index)} style={{ padding: 8, marginLeft: 'auto' }}>
              <Trash2 size={20} color={colors.danger} />
            </Pressable>
          )}
        </RNView>
      ))}

      <Text style={styles.label}>Frequency</Text>
      <RNView style={styles.frequencyContainer}>
        {['daily', 'weekly', 'as_needed'].map((f) => (
          <Pressable
            key={f}
            style={[
              styles.freqButton,
              { borderColor: colors.border },
              frequency === f && { backgroundColor: colors.tint, borderColor: colors.tint }
            ]}
            onPress={() => setFrequency(f as Frequency)}
          >
            <Text style={[styles.freqText, frequency === f && { color: '#FFF' }]}>
              {f.replace('_', ' ')}
            </Text>
          </Pressable>
        ))}
      </RNView>

      <Pressable
        style={[styles.saveButton, { backgroundColor: colors.tint }]}
        onPress={handleSave}
      >
        <Text style={styles.saveButtonText}>Update Medication</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, marginTop: 16 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  row: { flexDirection: 'row' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  addButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  timeRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 8, padding: 12, marginBottom: 12 },
  timeInput: { borderWidth: 1, borderRadius: 8, padding: 8, fontSize: 16, width: 48, textAlign: 'center' },
  periodToggle: { flexDirection: 'row', marginLeft: 16, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, overflow: 'hidden' },
  periodButton: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: 'transparent' },
  periodText: { fontWeight: '600', fontSize: 14, color: '#718096' },
  frequencyContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  freqButton: { borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16 },
  freqText: { textTransform: 'capitalize', fontWeight: '500' },
  saveButton: { marginTop: 32, marginBottom: 32, padding: 16, borderRadius: 8, alignItems: 'center' },
  saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});
