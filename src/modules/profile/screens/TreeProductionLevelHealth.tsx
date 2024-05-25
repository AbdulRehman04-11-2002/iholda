import { View, Text, ScrollView, FlatList, Pressable } from 'react-native';
import React, { useEffect } from 'react';
import Entypo from 'react-native-vector-icons/Entypo';
import { text } from '../../../theme/text';
import Api from '../../../services/Api';
import Toast from 'react-native-toast-message';
import { useRoute } from '@react-navigation/native';

const TreeProductionLevelHealth = ({ navigation }: any) => {
  const { params }: any = useRoute();
  const { treeId }: any = params || {};
  const [list, setList] = React.useState<number | null>(null);
console.log('treeeId',treeId)
  useEffect(() => {
    // Fetch tree level data when component mounts
    getTreeLevelData();
  }, []); // Empty dependency array to ensure it runs only once on mount

  const handleList = (id: number) => {
    setList(id);
  };

  const data = [
    { "ID": 1, "Level": 0, "Health": '<1000', "Production": '0/h' },
    { "ID": 2, "Level": 1, "Health": '1000', "Production": '60/h' },
    { "ID": 3, "Level": 2, "Health": '2300', "Production": '120/h' },
    { "ID": 4, "Level": 3, "Health": '3300', "Production": '180/h' },
    { "ID": 5, "Level": 4, "Health": '4300', "Production": '240/h' },
    { "ID": 6, "Level": 5, "Health": '5300', "Production": '300/h' },
    { "ID": 7, "Level": 6, "Health": '6300', "Production": '360/h' },
    { "ID": 8, "Level": 7, "Health": '7300', "Production": '420/h' },
    { "ID": 9, "Level": 8, "Health": '8300', "Production": '480/h' },
    { "ID": 10, "Level": 9, "Health": '9300', "Production": '540/h' },
    { "ID": 11, "Level": 10, "Health": '10k+', "Production": '750/h' }
  ];

  const getTreeLevelData = async () => {
    try {
      const response: any = await Api.GetTreesLevel(); // UC
      console.log("🚀 ~ getTreeData ~ response:", response);
      if (response && response.statusCode === 200 && response.data) {
        const tree = response.data.find((tree: any) => tree._id === treeId);
        console.log(tree._id,treeId)
        if (tree) {
          setList(tree.level); 
        }
      }
    } catch (error) {
      // Toast.show({
      //   type: 'error',
      //   text1: 'Something went wrong, try again.',
      // });
    }
  };

  return (
    <View className="flex-1 bg-[#3b3b3b]">
      <View className="pt-8 pb-3 px-5">
        <Entypo name="cross" size={30} color={'#fff'} onPress={() => navigation.goBack()} />
      </View>
      <ScrollView className="flex-1">
        <View className="flex-1">
          <Text className={`${text({ type: 'b20' })} font-[600] text-white text-center`}>
            Tree Level
          </Text>
          <View className="mt-5 px-6">
            <View className="flex-row justify-between items-center bg-[#4e4e4e] px-4 py-4 rounded-full">
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Level</Text>
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Tree Health</Text>
              <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>Production</Text>
            </View>
            <View className="mt-5">
              <FlatList
                data={data}
                keyExtractor={item => item.ID.toString()}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handleList(item.ID)}
                    className={`flex-row justify-between items-center ${
                      item.Level === list ? 'bg-[#7a6728]' : 'bg-[#4e4e4e]'
                    } px-4 py-4 mb-2 rounded-full`}>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>{item.Level}</Text>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>
                      {item.Health}
                    </Text>
                    <Text className={`${text({ type: 'r14' })} font-[500] text-white`}>
                      {item.Production}
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          </View>

          <View className="px-2 mt-4 items-center">
            <Text className={`${text({ type: 'b12' })} font-[600] text-white text-center`}>
              Tree production is determined by the health of your friend tree. Tap below to see how
              to improve your tree health.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('IncreaseTreeHealth')}
              className="bg-[#ff0000] items-center w-1/2 py-3 px-8 rounded-full my-3">
              <Text className={`${text({ type: 'b16' })} text-white font-black`}>Learn More</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default TreeProductionLevelHealth;
