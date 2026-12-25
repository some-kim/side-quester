import {Stack} from 'expo-router';
import {useFonts} from 'expo-font';
import {View} from 'react-native';
import {C} from '../../shared/theme';
import {FONTS} from '../../shared/ui';
export default function Layout(){
  const [loaded,failed]=useFonts(FONTS);
  // If the font can't load, carry on with the device's own font.
  return loaded||failed?<Stack screenOptions={{headerShown:false}}/>:<View style={{flex:1,backgroundColor:C.navy}}/>;
}
