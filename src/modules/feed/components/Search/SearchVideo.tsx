import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import { text } from '../../../../theme/text';
import { Text } from 'react-native';

export default function SearchVideo({ postMedia, postUsers, post, navigation }: any) {
  return (
    <TouchableOpacity
      className="w-[49.8%] mb-1"
      onPress={() => {
        const users = postUsers?.map((e: any) => ({
          user: e,
        }));
        const met = !post?.met
          ? undefined
          : {
              _id: post?.met ? post?.met : null,
              users: postUsers,
            };
        const data = {
          users: users,
          bookmark: {
            post: { ...post, users: users, met },
            met,
            users,
            createdBy: post?.createdBy,
          },
        };
        navigation.navigate('FeedDetailView', { item: data });
      }}>
      <View className="relative w-[100%] h-[240px]">
        {postMedia[0]?.mediaType?.includes('video') ? (
          <Image
            source={{
              uri: getImageLink(post?.thumbnail?.mediaId),
            }}
            resizeMode="cover"
            className="w-[100%] h-[240px]"
          />
        ) : (
          <Image
            source={{
              uri: getImageLink(postMedia[0]?.mediaId),
            }}
            resizeMode="cover"
            className="w-[100%] h-[240px]"
          />
        )}
        <Text
          className={
            text({ type: 'r12' }) + ' absolute bottom-2 left-0.5 p-1 bg-opacity-50 text-white'
          }>
          @{postUsers ? postUsers[0]?.userName : ''}
        </Text>
      </View>
      {/* <Text className={text({ type: 'r12' })}>{post.metTitle}</Text>
      <View className="flex-row justify-between mt-1">
        <Text className={text({ type: 'r12' })} style={{ fontWeight: 'bold' }}>
          @{postUsers ? postUsers[0]?.userName : ''}
        </Text>
        <Text className={text({ type: 'r12' })}>{post?.likes?.length} likes</Text>
      </View> */}
    </TouchableOpacity>
  );
}
