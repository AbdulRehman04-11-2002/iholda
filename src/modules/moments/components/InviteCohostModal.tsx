import React from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import Animated, { SlideInUp } from 'react-native-reanimated';

type Props = {
  visible: boolean;
  onClose: () => void;
  inviterName: string;
  inviterPhoto: string;
  userPhoto: string;
  onAccept: () => void;
  onDecline: () => void;
};

const InviteCohostModal = ({
  visible,
  onClose,
  inviterName,
  inviterPhoto,
  userPhoto,
  onAccept,
  onDecline,
}: Props) => {
  return (
    <Modal visible={visible} onRequestClose={onClose} transparent animationType="fade">
      <View className="flex-1 justify-end bg-black-o-50">
        <Animated.View
          entering={SlideInUp.duration(300)}
          style={{
            backgroundColor: '#2C2C2E',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingHorizontal: 24,
            paddingTop: 28,
            paddingBottom: 36,
            alignItems: 'center',
          }}
        >
          {/* Heading */}
          <Text
            style={{
              fontSize: 18,
              fontWeight: '700',
              color: '#FFFFFF',
              marginBottom: 20,
            }}
          >
            Join Live
          </Text>

          {/* Overlapping avatars */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 16 }}>
            <Image
              source={{ uri: inviterPhoto }}
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                borderWidth: 2,
                borderColor: '#2C2C2E',
              }}
              resizeMode="cover"
            />
            <Image
              source={{ uri: userPhoto }}
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                borderWidth: 2,
                borderColor: '#2C2C2E',
                marginLeft: -16,
              }}
              resizeMode="cover"
            />
          </View>

          {/* Message */}
          <Text
            style={{
              fontSize: 14,
              color: '#FFFFFF',
              textAlign: 'center',
              lineHeight: 20,
              marginBottom: 4,
            }}
          >
            <Text style={{ fontWeight: '700' }}>@{inviterName}</Text> wants you to join their live
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: '#A0A0A0',
              textAlign: 'center',
              lineHeight: 18,
              marginBottom: 24,
            }}
          >
            Your followers will be notified that you are going live
          </Text>

          {/* Buttons */}
          <View style={{ flexDirection: 'row', width: '100%', gap: 12 }}>
            <Pressable
              onPress={onDecline}
              style={{
                flex: 1,
                backgroundColor: '#636366',
                borderRadius: 22,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                Reject
              </Text>
            </Pressable>
            <Pressable
              onPress={onAccept}
              style={{
                flex: 1,
                backgroundColor: '#30C04F',
                borderRadius: 22,
                paddingVertical: 12,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                Accept
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default InviteCohostModal;
