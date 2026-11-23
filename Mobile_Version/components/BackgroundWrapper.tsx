import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { ImageBackground } from 'react-native';

const libraryBg = require('../assets/librarydownload.jpg');

interface Props {
  children: React.ReactNode;
}

export default function BackgroundWrapper({ children }: Props) {
  // On web, just return children with no background
  if (Platform.OS === 'web') {
    return <View style={styles.webContainer}>{children}</View>;
  }

  // On mobile, use ImageBackground
  return (
    <ImageBackground source={libraryBg} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <View style={styles.content}>{children}</View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#0F172A',
  },
  bg: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,23,42,0.72)',
    zIndex: 1,
  },
  content: {
    flex: 1,
    zIndex: 2,
  },
});