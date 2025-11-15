import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

export function RunControls({ 
  status, 
  isConfirmingEnd, 
  onStart, 
  onPauseResume, 
  onEndRun, 
  onConfirmSave 
}) {
  return (
    <View style={styles.controlsContainer}>
      {!isConfirmingEnd ? (
        status === 'waiting' ? (
          <TouchableOpacity 
            style={[styles.button, styles.startButton]} 
            onPress={onStart}
          >
            <FontAwesome name="play" size={20} color="white" />
            <Text style={styles.buttonText}>START</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity 
              style={[styles.button, styles.pauseButton]} 
              onPress={onPauseResume}
            >
              {status === 'paused' ? (
                <>
                  <FontAwesome name="play" size={20} color="#84cc16" />
                  <Text style={[styles.buttonText, styles.pauseButtonText]}>Resume</Text>
                </>
              ) : (
                <>
                  <FontAwesome name="pause" size={20} color="#84cc16" />
                  <Text style={[styles.buttonText, styles.pauseButtonText]}>Pause</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.stopButton]} 
              onPress={onEndRun}
            >
              <FontAwesome name="stop" size={20} color="#ef4444" />
              <Text style={[styles.buttonText, styles.stopButtonText]}>End Run</Text>
            </TouchableOpacity>
          </>
        )
      ) : (
        <TouchableOpacity 
          style={[styles.button, styles.confirmButton]} 
          onPress={onConfirmSave}
        >
          <FontAwesome name="save" size={20} color="white" />
          <Text style={styles.buttonText}>Confirm Save</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  controlsContainer: {
    backgroundColor: '#27272a',
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#3f3f46',
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 2,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
    color: 'white',
  },
  startButton: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
  pauseButton: {
    backgroundColor: 'transparent',
    borderColor: '#84cc16',
  },
  pauseButtonText: {
    color: '#84cc16',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  stopButton: {
    backgroundColor: 'transparent',
    borderColor: '#ef4444',
  },
  stopButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  confirmButton: {
    backgroundColor: '#22c55e',
    borderColor: '#22c55e',
  },
});