import {
    ScrollView,
    Text,
    View,
    Image,
    FlatList,
    TouchableOpacity,
    BackHandler,
  } from 'react-native';
  import {useNavigation} from '@react-navigation/native';
  import Header from '../../../components/Header/Header';
  import {text} from '../../../theme/text';

  import Icons from '../../../components/Icons';
  import {useQuery} from 'react-query';
  import Api from '../../../services/Api';
  import {useSelector} from 'react-redux';
  import {userSelector} from '../../../store/auth/userSelectors';
  import {PROFILE_PLACEHOLDER_IMG} from '../../../utils/constants';
  import {getImageLink} from '../../../modules/moments/helpers/imageHelpers';
  import {useEffect, useState} from 'react';
  import socketService from '../../../services/Socket';
  
  const PlasticRescue = () => {
    const navigation: any = useNavigation();
    const {user} = useSelector(userSelector);
    const [data, setData] = useState([])

    useEffect(() => {
       getData()
    }, [])
    
   const getData = async () => {
    const response : any = await Api.getPlasticRescued(1,10)
    console.log('response',response)
    setData(response?.data?.plastics)
   }

    const demo = [
        {
            _id:1,
            user:{
                userName: 'nono',
                photo:{
                    mediaId:''
                }
            },
            plastics: 12
        },
        {
            _id:1,
            user:{
                userName: 'nono'
            },
            plastics: 12
        }
    ]

    const [upcomingDropOff, setUpcomingDropOff] = useState<{data: any[]} | null>(
    //   null,
    );
    const [plasticCount, setPlasticCount] = useState({
      todaysCount: 0,
      totalCount: 0,
    });
  
    const _ = useQuery(
      'agentcount',
      () =>
        user?.plasticAgent?._id
          ? Api.checkUserIsAgent(user?.plasticAgent?._id)
          : null,
      {
        onSuccess: data => {
          setPlasticCount(data)
        },
        refetchOnMount: true,
      },
    );
  
    // const isFocused = useIsFocused();
  
    // const { data: upcomingDropOff, isLoading } = useQuery('upcommingDropOff', Api.getPlasticsFuture);
  
    const getPlasticCounts = (plastics: any) => {
      let count = 0;
  
      for (let i = 0; i < plastics.length; i++) {
        count += plastics[i].quantity;
      }
  
      return count;
    };
  
    const onUpcomingPlastics = (data: any) => setUpcomingDropOff(data.data);
  
    const onNewPlastic = (data: any) => {
      setUpcomingDropOff(prevDropOffs => ({
        data: [data.plastic, ...(prevDropOffs?.data ?? [])],
      }));
      setPlasticCount(data?.plasticCount);
    };

    const handleBottlePress = () => {
        navigation.navigate('PlasticConfirmation')
    }
  
    // useEffect(() => {
    //   const backAction = () => {
    //       navigation.goBack();
    //       return true;
    //   };
  
    //   const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
  
    //   return () => backHandler.remove();
    // }, []);
  
  
    // useEffect(() => {
    //   socketService.emit('getUpcomingPlastics', {
    //     userId: user?._id,
    //   });
  
    //   socketService.on(`getUpcomingPlastics/${user?._id}`, onUpcomingPlastics);
    //   socketService.on(`newPlastic/${user?._id}`, onNewPlastic);
  
    //   return () => {
    //     socketService.removeListener(
    //       `getUpcomingPlastics/${user?._id}`,
    //       onUpcomingPlastics,
    //     );
    //     socketService.removeListener(`newPlastic/${user?._id}`, onNewPlastic);
    //   };
    // }, []);
  
    return (
      <View className="flex-1 bg-white px-6">
        <Header
          onPressLeft={navigation.goBack}
          leftComponent={<Icons.CrossIcon />}
          title="Plastic Rescue"
        />
  
        <View style={{height: 70}} />
  
        <View
          style={{
            flexDirection: 'row',
            gap: 10,
            marginBottom: 50,
            paddingHorizontal: 10,
          }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: 'black',
              borderRadius: 10,
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: 10,
              paddingHorizontal: 5,
            }}>
            <Text style={{fontSize: 18, color: 'black'}}>This Week</Text>
            <Text style={{fontSize: 21, color: '#595959', fontWeight: '800'}}>
              {/* {plasticCount?.totalCount} */}
              0
            </Text>
          </View>
          <View
            style={{
              borderWidth: 1,
              borderColor: 'black',
              borderRadius: 10,
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: 10,
              paddingHorizontal: 5,
            }}>
            <Text style={{fontSize: 18, color: 'black'}}>All time</Text>
            <Text style={{fontSize: 21, color: '#595959', fontWeight: '800'}}>
              {/* {plasticCount?.todaysCount} */}
              1.2k
            </Text>
          </View>
        </View>
  
        <Text className={text({type: 'r15', class: 'mb-5'})}>
            Past rescues
        </Text>
  
        <FlatList
          data={data}
          //@ts-ignore
          keyExtractor={el => el._id}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <View
              style={{
                backgroundColor: '#f8f8f8',
                paddingVertical: 15,
                paddingHorizontal: 20,
                borderRadius: 15,
                flexDirection: 'row',
                marginBottom: 10,
                alignItems: 'center',
              }}>
              <Image
                style={{height: 45, width: 45, borderRadius: 50}}
                source={{
                  uri: item.user?.photo?.mediaId
                    ? getImageLink(item.user?.photo?.mediaId)
                    : PROFILE_PLACEHOLDER_IMG,
                }}
              />
  
              <View
                style={{
                  flexDirection: 'row',
                  flexShrink: 1,
                  alignItems: 'center',
                }}>
                <Text
                  className={text({
                    type: 'r15',
                    class: 'ml-4 flex-1 font-Medium',
                  })}
                  style={{color: '#595959'}}>
                  {item.user?.userName}
                </Text>
                <Text className={text({type: 'r15', class: 'ml-4'})}>
                  {getPlasticCounts(item.plastics)}x
                </Text>
                <TouchableOpacity onPress={handleBottlePress}>
                <Image
                  style={{height: 35, width: 30}}
                  resizeMode="contain"
                  source={require('../../../../assets/images/bottle.png')}
                  />
                  </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>
    );
  };
  
  export default PlasticRescue;
  