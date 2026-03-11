import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';

type Props = {
  title?: string;
  description?: string;
};

export default function ChatEmptyState({
  title = 'No messages yet',
  description = 'All messages and chats with friends will appear here',
}: Props) {
  return (
    <View style={styles.container}>
      <Feather name="message-square" size={54} color="#A5A5A5" />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 36,
    paddingVertical: 24,
  },
  title: {
    marginTop: 18,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
  },
  description: {
    marginTop: 10,
    maxWidth: 280,
    fontSize: 14,
    lineHeight: 21,
    color: '#8A8A8A',
    textAlign: 'center',
  },
});
