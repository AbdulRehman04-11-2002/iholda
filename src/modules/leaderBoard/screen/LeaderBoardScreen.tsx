import {useState} from 'react';
import {Text, View} from 'react-native';
import Header from '../../../components/Header/Header';
import {text} from '../../../theme/text';

import LeaderBoardTabItem from '../components/LeaderBoardTabItem';
import Community from '../containers/Community';
import Meetups from '../containers/Meetups';
import TeamUp from '../containers/Teamup';

const LeaderBoardScreen = () => {
  const [tabIndex, setTabIndex] = useState(1);

  return (
    <View className="bg-black flex-1">
      <Header
        centerComponent={
          <Text className={text({type: 'm18', class: 'text-white'})}>
            Leaderboard
          </Text>
        }
      />
      <View className="flex-row justify-between items-center border-b-b1 border-white-o-30">
        <LeaderBoardTabItem
          title="Community points"
          isSelected={tabIndex === 0}
          // onPressTabItem={() => setTabIndex(0)}
          onPressTabItem={() => null}
        />
        <LeaderBoardTabItem
          title="Meetups"
          isSelected={tabIndex === 1}
          onPressTabItem={() => setTabIndex(1)}
        />
        <LeaderBoardTabItem
          title="Teamup"
          isSelected={tabIndex === 2}
          onPressTabItem={() => setTabIndex(2)}
        />
      </View>
      {tabIndex === 1 && <Meetups />}
      {tabIndex === 2 && <TeamUp />}
    </View>
  );
};

export default LeaderBoardScreen;
