import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from './Icon';
import { useNavigation } from '@react-navigation/native';
import { useSocket } from '../context/SocketContext';

export default function NotificationIcon({ color, size = 26 }) {
  const navigation = useNavigation();
  const { unreadNotifications } = useSocket();

  return (
    <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.container}>
      <Icon name="bell" size={size} color={color} />
      {unreadNotifications > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadNotifications > 99 ? '99+' : unreadNotifications}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 14,
  },
});
