import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

export function RunStats({ distance, elapsedTime, pace }) {
  return (
    <View style={styles.statsContainer}>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{(distance / 1000).toFixed(2)}</Text>
        <Text style={styles.statLabel}>Distance (km)</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValue}>{elapsedTime}</Text>
        <Text style={styles.statLabel}>Total Time</Text>
      </View>
      <View style={styles.statBox}>
        <Text style={styles.statValueAccent}>{pace}</Text>
        <Text style={styles.statLabel}>Avg Pace</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsContainer: {
    backgroundColor: '#27272a',
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#3f3f46',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  statValueAccent: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#84cc16',
  },
  statLabel: {
    fontSize: 12,
    color: '#a1a1aa',
    marginTop: 4,
  },
});