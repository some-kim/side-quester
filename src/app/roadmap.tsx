import {ScrollView,StyleSheet,Text,useWindowDimensions,View,Pressable} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {router} from 'expo-router';

// Edit these lists as things ship. This page is public, so keep group details out of it.
const FEATURES=[
  {title:'Challenges',items:['Private groups with an invite code','Your own dates, rules and prizes','Majority vote to change dates, rules or prizes','Five formats: most earned, first to $1,000, five income streams, 90-day business, most consistent']},
  {title:'Earnings',items:['Log money earned outside your 9–5','Upload a receipt or screenshot and check the details it fills in','Receipts stay private to you','Charts of your earnings by week and in total','Income breakdown by category']},
  {title:'Competition',items:['Live leaderboard','Alerts when your rank changes while the app is open','Milestones and achievements on your profile','Best month each quarter']},
  {title:'Community',items:['Biweekly check-ins that show who is pending','Quarterly votes, like most creative side hustle','Activity feed with comments']},
];
const GOALS=[
  {title:'Website',icon:'globe-outline' as const,groups:[
    {when:'Next',items:['Email reminders before each check-in is due','Password reset by email','Share proof with your group when someone asks','Alerts for rank changes you missed while away']},
    {when:'Later',items:['Turn $100 into $1,000','Team vs. team','Highest percentage growth','Other currencies, like yen or euros','End-of-year recap for the reveal party','Delete your account and data']},
  ]},
  {title:'iPhone app',icon:'phone-portrait-outline' as const,groups:[
    {when:'Next',items:['Test the app on real iPhones','Private beta through TestFlight','Same account and groups as the website']},
    {when:'Later',items:['Push notifications when someone passes you','Push reminders for check-ins','Snap a receipt and have it filled in for you','Home Screen widget with your rank','App Store launch']},
  ]},
];
export default function Roadmap(){
  const wide=useWindowDimensions().width>=760;
  const back=()=>router.canGoBack()?router.back():router.replace('/');
  return <SafeAreaView style={s.root}><ScrollView contentContainerStyle={s.page}>
    <Pressable accessibilityRole="button" onPress={back} style={s.back}><Ionicons name="arrow-back" size={20} color={GREEN}/><Text style={s.backText}>Back to SideQuest</Text></Pressable>
    <Text accessibilityRole="header" style={s.h1}>Features and goals</Text>
    <Text style={s.lead}>What SideQuest does today, and what we want to build next.</Text>
    <Text accessibilityRole="header" style={s.h2}>What you can do now</Text>
    <View style={[s.grid,wide&&s.row]}>{FEATURES.map(f=><View key={f.title} style={[s.card,wide&&s.half]}><Text style={s.h3}>{f.title}</Text>{f.items.map(x=><View key={x} style={s.item}><Ionicons name="checkmark-circle" size={19} color={GREEN}/><Text style={s.text}>{x}</Text></View>)}</View>)}</View>
    <Text accessibilityRole="header" style={s.h2}>Upcoming goals</Text>
    <View style={[s.grid,wide&&s.row]}>{GOALS.map(g=><View key={g.title} style={[s.card,wide&&s.half]}><View style={s.item}><Ionicons name={g.icon} size={21} color={GREEN}/><Text style={s.h3}>{g.title}</Text></View>{g.groups.map(p=><View key={p.when} style={s.phase}><Text style={s.when}>{p.when}</Text>{p.items.map(x=><View key={x} style={s.item}><Ionicons name="ellipse-outline" size={17} color="#8CA294"/><Text style={s.text}>{x}</Text></View>)}</View>)}</View>)}</View>
    <Text style={s.note}>Goals can change based on what groups ask for. SideQuest never collects or pays out prize money.</Text>
  </ScrollView></SafeAreaView>;
}
const GREEN='#266448';
const s=StyleSheet.create({
  root:{flex:1,backgroundColor:'#F4F7F4'},page:{width:'100%',maxWidth:980,alignSelf:'center',padding:18,paddingBottom:50,gap:14},
  back:{flexDirection:'row',alignItems:'center',gap:7,paddingVertical:8,alignSelf:'flex-start'},backText:{color:GREEN,fontWeight:'700',fontSize:15},
  h1:{fontSize:34,fontWeight:'900',letterSpacing:-1.1,color:'#142D25'},lead:{fontSize:16,lineHeight:23,color:'#65776D'},h2:{fontSize:22,fontWeight:'800',color:'#142D25',marginTop:16},h3:{fontSize:17,fontWeight:'800',color:'#142D25'},
  grid:{gap:14},row:{flexDirection:'row',flexWrap:'wrap'},half:{flexBasis:'45%',flexGrow:1},card:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E0E8E1',borderRadius:16,padding:18,gap:11},
  item:{flexDirection:'row',gap:9,alignItems:'flex-start'},text:{flex:1,fontSize:15,lineHeight:21,color:'#142D25'},phase:{gap:9,paddingTop:12,borderTopWidth:1,borderColor:'#E0E8E1'},when:{fontSize:14,fontWeight:'800',color:GREEN},note:{fontSize:13,lineHeight:19,color:'#65776D',marginTop:8},
});
