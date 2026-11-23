import { StyleProp, TextStyle, ViewStyle } from 'react-native';

/**
 * Helper to properly type inline style objects for SDK 58 compatibility
 * Fixes TypeScript errors with style prop assignments
 */
export const textStyle = (style: Record<string, any>): StyleProp<TextStyle> => {
  return style as StyleProp<TextStyle>;
};

export const viewStyle = (style: Record<string, any>): StyleProp<ViewStyle> => {
  return style as StyleProp<ViewStyle>;
};
