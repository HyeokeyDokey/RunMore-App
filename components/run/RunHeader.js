import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

export function RunHeader({ onBackPress, isGhostMode }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBackPress} style={styles.iconButton}>
        <FontAwesome name="arrow-left" size={20} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{isGhostMode ? "Ghost Run" : "Live Run"}</Text>
      <View style={styles.iconButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#27272a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3f3f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  iconButton: {
    padding: 8,
    width: 40,
  },
});