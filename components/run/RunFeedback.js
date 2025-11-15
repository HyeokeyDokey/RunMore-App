import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

export function RunFeedback({ feedbackText }) {
  return (
    <View style={styles.feedbackContainer}>
      <Text style={styles.feedbackText}>{feedbackText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  feedbackContainer: {
    padding: 16,
    backgroundColor: '#27272a',
    borderTopWidth: 1,
    borderTopColor: '#3f3f46',
  },
  feedbackText: {
    color: '#a7f3d0',
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
});