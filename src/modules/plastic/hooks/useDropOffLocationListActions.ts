import { useEffect, useMemo, useState } from 'react';
import { Alert, Linking } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../../../hooks/useAppDispatch';
import { useMutation, useQuery } from '@tanstack/react-query';
import Api from '../../../services/Api';
import { setPlasticId } from '../../../store/plastic/plasticSlice';
import { DropOffLocationItemType } from '../../../types/PlasticTypes';

import { PlasticStackParamList } from '../PlasticStackNavigator';
import Geolocation from 'react-native-geolocation-service';

const useDropOffLocationListActions = (data: DropOffLocationItemType[]) => {
  const dispatch = useAppDispatch();
  const [searchKeyword, setSearchKeyword] = useState('');
  // const [location, setLocation] = useState<Location.LocationObjectCoords>();
  const { navigate } = useNavigation<NavigationProp<PlasticStackParamList>>();
  const [showClosedDropOffLocationPopup, setShowClosedDropOffLocationPopup] = useState(false);

  // const {
  //   data,
  //   isLoading,
  //   refetch: refetchAgents,
  // } = useQuery(['dropOffLocations'], () => {
  //   return Api.getDropOffLocations(location);
  // });

  const { mutate, isLoading } = useMutation({ mutationFn: Api.getDropOffLocations });

  const locationResult = useMemo(() => {
    if (!data || !searchKeyword) {
      return [];
    }

    const filteredLocations = data?.filter(
      location =>
        location.location_name?.toLocaleLowerCase().includes(searchKeyword.toLocaleLowerCase()) ||
        location?.location?.address?.town
          ?.toLocaleLowerCase()
          .includes(searchKeyword.toLocaleLowerCase())
    );

    return filteredLocations;
  }, [data, searchKeyword]);

  const onPressLocation = (item: DropOffLocationItemType) => () => {
    console.log(item._id);
    if (item.isAvailable === false) {
      return setShowClosedDropOffLocationPopup(true);
    }
    navigate('PlasticConfirmation', { locationId: item._id, location: item });
  };

  const getLocation = async () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve(position.coords);
        },
        error => {
          console.error(error);
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });

    // setLocation(location.coords);

    // refetchAgents();
  };
  useEffect(
    () => () => {
      dispatch(setPlasticId());
    },
    []
  );

  return {
    data,
    isLoading,
    searchKeyword,
    locationResult,
    onPressLocation,
    setSearchKeyword,
    showClosedDropOffLocationPopup,
    setShowClosedDropOffLocationPopup,
    getLocation,
    mutate,
  };
};

export default useDropOffLocationListActions;
