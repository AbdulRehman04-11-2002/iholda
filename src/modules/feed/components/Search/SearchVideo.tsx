import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import VideoWithLoader from '../../../../components/VideoWithLoader';
import { getImageLink } from '../../../moments/helpers/imageHelpers';
import { text } from '../../../../theme/text';
import { Text } from 'react-native';

export default function SearchVideo({ postMedia, postUsers, post, navigation }: any) {
  return (
    <TouchableOpacity
      className="w-[48%] mb-1"
      onPress={() => {
        if (!postMedia[0]?.mediaType?.includes('video')) return;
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
        // setVideoUri(item.post?.media[0]?.mediaId);
        // toggleModal();
      }}>
      {postMedia[0]?.mediaType?.includes('video') ? (
        <View className="rounded-md overflow-hidden w-[100%] h-[240px]">
          {/* <Video
                          paused={true}
                          resizeMode="cover"
                          source={{
                            uri: getVideoLink(item.post?.media[0]?.mediaId),
                          }}
                          style={{ borderRadius: 6, width: '100%', height: '100%' }}
                        /> */}
          <VideoWithLoader
            style={{ borderRadius: 6 }}
            mediaId={postMedia[0]?.mediaId}
            imageThumbnail={getImageLink(post?.thumbnail?.mediaId)}
            muted
            repeat={false}
          />
        </View>
      ) : (
        <Image
          source={{
            uri: getImageLink(postMedia[0]?.mediaId),
          }}
          resizeMode="cover"
          className="rounded-md w-[100%] h-[240px]"
        />
      )}
      <Text className={text({ type: 'r12' })}>{post.metTitle}</Text>
      <View className="flex-row justify-between mt-1">
        <Text className={text({ type: 'r12' })} style={{ fontWeight: 'bold' }}>
          @{postUsers ? postUsers[0]?.userName : ''}
        </Text>
        <Text className={text({ type: 'r12' })}>{post?.likes?.length} likes</Text>
      </View>
    </TouchableOpacity>
  );
}
