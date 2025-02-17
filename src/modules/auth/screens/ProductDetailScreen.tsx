import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import Bag from '../../../../assets/svg/Bag.svg';


import AntIcon from 'react-native-vector-icons/AntDesign'
import Icon from 'react-native-vector-icons/Feather';
import IonIcon from 'react-native-vector-icons/Ionicons';
import Favourite from '../../../../assets/svg/Favourite'
import  { ProductCard } from './ProductGrid';
import ProductModal from './ProductModal';
import TickCircle from '../../../../assets/svg/TickCircle';
import Join2SaveModal from './Join2SaveModal';

const ProductDetailScreen = () => {
  const [selectedColor, setSelectedColor] = useState('Blue');
  const [quantity, setQuantity] = useState(1);
  const [selectedDelivery, setSelectedDelivery] = useState('NotUrgent');
  const [selectedSize, setSelectedSize] = useState('M');
  const [isVideoPlaying, setIsVideoPlaying] = useState<{ [key: number]: boolean }>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [isJoin2SaveModalVisible, setIsJoin2SaveModalVisible] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const colors = [
    { name: 'Blue', code: '#0000FF' },
    { name: 'Black', code: '#000000' },
    { name: 'White', code: '#FFFFFF' },
    { name: 'Red', code: '#FF0000' },
    { name: 'Green', code: '#008000' },
    { name: 'Pink', code: '#FFC0CB' },
  ];
  const [activeTab, setActiveTab] = useState('recommended');
  const sizes = ['S', 'XS', 'M', 'L', 'XL', 'XXL', 'XXXL'];

  const reviews = [
    { id: 1, rating: 4.0, videoUrl: 'video1.mp4', thumbnail: 'https://picsum.photos/200' },
    { id: 2, rating: 4.0, videoUrl: 'video2.mp4', thumbnail: 'https://picsum.photos/201' },
    { id: 3, rating: 4.0, videoUrl: 'video3.mp4', thumbnail: 'https://picsum.photos/202' },
  ];

  const recommendedProducts = [
    {
      id: 1,
      name: 'Nivea Body milk shea smooth',
      price: '4500',
      rating: '4.0',
      image: 'https://picsum.photos/203'
    },
    {
      id: 2,
      name: 'Nivea Body milk shea smooth',
      price: '4500',
      rating: '4.0',
      image: 'https://picsum.photos/204'
    },
    {
      id: 2,
      name: 'Nivea Body milk shea smooth',
      price: '4500',
      rating: '4.0',
      image: 'https://picsum.photos/204'
    },
  ];

  const sampleProduct = {
    name: "Fresh Bananas",
    price: "1500",
    image: "https://picsum.photos/204"
  };

  const sellerProducts = [
    {
      id: 3,
      name: 'Nivea Body milk shea smooth',
      price: '4500',
      rating: '4.0',
      image: 'https://picsum.photos/205'
    },
    {
      id: 4,
      name: 'Nivea Body milk shea smooth',
      price: '4500',
      rating: '4.0',
      image: 'https://picsum.photos/206'
    },
  ];

  const toggleVideoPlay = (videoId: number) => {
    setIsVideoPlaying(prev => ({
      ...prev,
      [videoId]: !prev[videoId]
    }));
  };

  const renderColorItem = ({ item }: { item: { name: string; code: string } }) => (
    <TouchableOpacity
      key={item.name}
      onPress={() => setSelectedColor(item.name)}
      className={`mr-2 border-2 ${selectedColor === item.name ? 'border-blue-500' : 'border-gray-300'}`}>
      <Image source={{uri: 'https://picsum.photos/203'}} className="w-12 h-16 flex-1" />
      <Text className="text-xs text-center mt-1">{item.name}</Text>
    </TouchableOpacity>
  );

  const renderSizeItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      key={item}
      onPress={() => setSelectedSize(item)}
      className={`mx-1 px-4 py-2 rounded-lg justify-center ${selectedSize === item ? 'bg-[#156319]' : 'bg-gray-200'}`}>
      <Text className={`${selectedSize === item ? 'text-white' : 'text-black'}`}>{item}</Text>
    </TouchableOpacity>
  );

  const renderReviewItem = ({ item }: { item: { id: number; rating: number; videoUrl: string; thumbnail: string } }) => (
    <TouchableOpacity
      key={item.id}
      className="mr-3 relative"
      onPress={() => toggleVideoPlay(item.id)}>
      <Image
        source={{ uri: item.thumbnail }}
        className="w-32 h-48 rounded-lg"
      />
      <View className="absolute top-2 right-2 bg-white rounded-full px-2 py-1">
        <Text>{item.rating} ★</Text>
      </View>
      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-white text-4xl">
          {isVideoPlaying[item.id] ? '⏸️' : '▶️'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderRecommendedProductItem = ({ item }: { item: { id: number; image: string; price: string } }) => (
    <View key={item.id} className="w-[48%]">
      <Image
        source={{ uri: item.image }}
        className="w-full h-48 rounded-lg"
      />
      <Text className="mt-1 font-semibold">{item.price}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 bg-white">
          {/* Existing main product image section */}
          <View className="relative bg-gray- z-0">
            <Image source={{ uri: 'https://picsum.photos/200' }} className="w-full h-96 object-cover" />
            <View className="absolute top-[5%] flex-row space-x-2 z-10">
              <View className="flex-row justify-between w-full px-4">
                <TouchableOpacity className="rounded-full p-1 bg-gray-500 opacity-80">
                  <AntIcon name='close' size={35} color={'white'} />
                </TouchableOpacity>
                <TouchableOpacity className="rounded-full">
                  <Bag />
                </TouchableOpacity>
              </View>
            </View>
            <View className="absolute bottom-[6%] right-4">
              <TouchableOpacity className="rounded-full self-start p-1 bg-gray-500 opacity-80">
                <IonIcon name='arrow-redo-outline' color={'white'} size={35} />
              </TouchableOpacity>
              <Text className=" font-bold text-white self-start ml-2">42</Text>
              <TouchableOpacity className="rounded-full mt-6  self-start p-1 bg-gray-500 opacity-80">
                <Icon name='bookmark' color='white' size={30} />
              </TouchableOpacity>
              <Text className="font-bold text-white self-start ml-2">42</Text>
            </View>
            <View className="absolute bottom-2 left-2">
              <TouchableOpacity className="rounded-full bg-white px-4 py-1">
                <Text className="font-bold text-black">Color: blue</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Discount Banner */}
          <TouchableOpacity onPress={()=>setIsJoin2SaveModalVisible(true)} className="bg-[#035244] px-4 py-2 flex-row items-center justify-between">
            <Text className="text-[#FFD000]">Join2Save 50%</Text>
            <AntIcon name='caretright' size={15} color={'#FFD000'} />
          </TouchableOpacity>

          {/* Color Options */}
          <FlatList
            horizontal
            data={colors}
            renderItem={renderColorItem}
            keyExtractor={item => item.name}
            showsHorizontalScrollIndicator={false}
            className="px-2 py-2 h-20"
          />

          {/* Product Details */}
          <View className="w-full px-4 mt-2">
            <View className="flex-row justify-between">
              <Text className="text-xl font-semibold flex-shrink pr-4">Men's Multi-coloured Nike sneakers</Text>
              <Text className="text-xl font-bold">1000CFA</Text>
            </View>
            {/* Description Section */}
            <View className="mt-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg">Description</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity
                    onPress={() => quantity > 1 && setQuantity(quantity - 1)}
                    className="">
                    <Icon name='minus-circle' size={25} />
                  </TouchableOpacity>
                  <Text className="mx-3 text-lg">{quantity}</Text>
                  <TouchableOpacity onPress={() => setQuantity(quantity + 1)} className="">
                   <Icon name='plus-circle' size={25} />
                  </TouchableOpacity>
                </View>
              </View>
              <Text className="text-gray-600 mt-4">
                Culinary spice of dried fruit from SriLanka. It is obtained from the inner bark of
                several tree...
              </Text>
            </View>

            {/* Delivery Options */}
            <View className="mt-4">
              <TouchableOpacity
                onPress={() => setSelectedDelivery('NotUrgent')}
                className="flex-row items-center justify-between mb-2 border-t-[1px] border-b-[1px] border-gray-200 py-2">
                <Text>Delivered in 1-3 Days · FREE</Text>
                <View className="bg-white rounded-full px-4">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center
                      ${selectedDelivery === 'NotUrgent' ? 'border-green-500' : 'border-gray-300'}`}>
                    {selectedDelivery === 'NotUrgent' && (
                      <View className="w-4 h-4 rounded-full bg-green-500" />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSelectedDelivery('Urgent')}
                className="flex-row items-center justify-between mb-2 border-gray-200">
                <Text>Delivered Next day: 3000CFA</Text>
                <View className="bg-white rounded-full px-4">
                  <View
                    className={`w-6 h-6 rounded-full border-2 items-center justify-center
                      ${selectedDelivery === 'Urgent' ? 'border-green-500' : 'border-gray-300'}`}>
                    {selectedDelivery === 'Urgent' && (
                      <View className="w-4 h-4 rounded-full bg-green-500" />
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Quantity Selector */}
          </View>

          {/* Size Measurement */}
          <View className='flex-row items-center pl-4'>
            <View className='bg-[#F6F6F6] p-2 rounded-full justify-center mr-3'>
              <Text className='text-black font-bold'>Measurement</Text>
            </View>
            <FlatList
              horizontal
              data={sizes}
              renderItem={renderSizeItem}
              keyExtractor={item => item}
              showsHorizontalScrollIndicator={false}
              className="py-3"
            />
          </View>

          {/* About the Seller */}
          <View className="px-4 py-2 border-t border-gray-200">
          <View className='bg-[#F6F6F6] p-2 px-3 rounded-full self-start'>
              <Text className='text-black font-bold text-xs'>About the seller</Text>
            </View>
            <View className="flex-row items-center justify-between mt-2">
              <View className="flex-row items-center">
                <Image
                  source={{ uri: 'https://picsum.photos/50' }}
                  className="w-10 h-10 rounded-full"
                />
                <View className="ml-2">
                  <Text className="font-semibold">Cartpo seller name here</Text>
                  <View className="flex-row items-center">
                    <Text>4.0 ★</Text>
                    <Text className="text-gray-500 ml-1">(6)</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity>
                <Text className="text-blue-500">View more</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Security and Privacy */}
            <View className="px-4 py-2 border-t border-gray-200">
            <View className='bg-[#F6F6F6] p-2 px-3 rounded-full self-start'>
              <Text className='text-black font-bold'>Security and Privacy</Text>
            </View>
            <View className='flex-row justify-between py-1'>
              <View className="flex-1">
              <View className="flex-row items-center flex-shrink py-1">
                <Text className='text-xs'>On time Delivery</Text>
                <TickCircle />
              </View>
              <View className="flex-row items-center flex-shrink py-1">
                <Text className='text-xs'>Safe and secure payment</Text>
                <TickCircle />
              </View>
              </View>
              <View className="flex-1">
              <View className="flex-row items-center flex-shrink py-1">
                <Text className='text-xs'>Free return if item damaged</Text>
                <TickCircle />
              </View>
              <View className="flex-row items-center flex-shrink py-1">
                <Text className='text-xs'>100% Transparent reviews and ratings</Text>
                <TickCircle />
              </View>
              </View>
            </View>
            </View>

          {/* Reviews with Videos */}
          <View className="px-4 py-2 border-t border-gray-200">
            <TouchableOpacity onPress={() => setShowReviews(!showReviews)} className="flex-row items-center justify-between mb-2">
              <Text className="text-lg font-semibold">Reviews</Text>
              <View className="flex-row items-center">
                <Text className="font-bold">4.0 ★</Text>
                <Text className="text-gray-500 ml-1">(6)</Text>
                <View className={`pl-3 ${!showReviews && 'rotate-180 pr-3 pl-0'}`}>
                  <Icon name='chevron-up' size={25} />
                </View>
              </View>
            </TouchableOpacity>
            {showReviews && (
              <FlatList
                horizontal
                data={reviews}
                keyExtractor={(item) => item.id.toString()}
                showsHorizontalScrollIndicator={false}
                renderItem={renderReviewItem}
              />
            )}
          </View>

          {/* Tabs and Products Section */}
        <View className="px-4 py-2 border-t border-gray-200 pb-12">
          {/* Tab Headers */}
          <View className="flex-row border-b border-gray-200">
            <TouchableOpacity 
              onPress={() => setActiveTab('recommended')}
              className={`mr-4 flex-1 items-center pb-2 ${activeTab === 'recommended' ? 'border-b-2 border-black' : ''}`}
            >
              <Text className={`${activeTab === 'recommended' ? 'font-bold' : ''}`}>
                Recommended
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setActiveTab('seller')}
              className={`pb-2 flex-1 items-center ${activeTab === 'seller' ? 'border-b-2 border-black' : ''}`}
            >
              <Text className={`${activeTab === 'seller' ? 'font-bold' : ''}`}>
                More from this seller
              </Text>
            </TouchableOpacity>
          </View>

          {/* Products Grid */}
          <View className="flex-row flex-wrap justify-between mt-4">
  <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
    {(activeTab === 'recommended' ? recommendedProducts : sellerProducts).map(item => (
      <ProductCard key={item.id} item={item} setModalVisible={setModalVisible}/>
    ))}
  </ScrollView>
</View>
        </View>
        <ProductModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        product={sampleProduct}
      />
      <Join2SaveModal 
      visible={isJoin2SaveModalVisible}
      onClose={() => setIsJoin2SaveModalVisible(false)} />
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View className="flex-row p-4 border-t border-gray-200 absolute bottom-0 left-0 right-0 bg-white">
        <TouchableOpacity className="px-4 border-[#FF04F2] border-[1px] mr-2 py-2 rounded-full items-center">
          <Favourite height={20} width={20} bgColor='white' borderColor='#FF04F2' innerColor='#FF04F2'/>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 bg-gray-200 mr-2 py-2 rounded-full items-center">
          <Text>Add to cart</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 bg-red-500 ml-2 py-2 rounded-full items-center">
          <Text className="text-white">Order now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ProductDetailScreen;
