import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet } from 'react-native';

/** The coloured sunburst used behind content on the choir's website. */
export function Sunburst({ children }: { children: ReactNode }) {
  return (
    <ImageBackground
      source={require('../../assets/images/sunburst.png')}
      resizeMode="cover"
      style={styles.fill}>
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
