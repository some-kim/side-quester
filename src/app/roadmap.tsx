import {ScrollView,StyleSheet,useWindowDimensions,View,Pressable} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {router} from 'expo-router';
import {C,themed,useTheme} from '../../shared/theme';
import {T} from '../../shared/ui';

// Edit these lists as things ship. This page is public, so keep group details out of it.
const FEATURES=[
  {title:'Challenges',items:['Private groups with an invite code','Password reset with a code sent by email','Your own dates, rules and prizes','Majority vote to change dates, rules or prizes','Five formats: most earned, first to $1,000, five income streams, 90-day business, most consistent']},
  {title:'Fitness',items:['Steps + Core challenge with your own step target and core goal','Log steps and core each day, and fill in days you missed','Scores that count steps and core equally','A calendar of your month','Awards for steps, core days and planks','Kept separate from your money challenge']},
  {title:'Earnings',items:['Log money earned outside your 9–5','Upload a receipt or screenshot and check the details it fills in','Open receipts your group shares','Charts of your earnings by week and in total','Income breakdown by category']},
  {title:'Competition',items:['Podium with blocks that grow as people earn','Graph of the race over time','See how you compare with your closest rival','Alerts when your rank changes while the app is open','Milestones and achievements on your profile','Two themes to switch between: Podium and Classic','Add to your phone’s home screen and open it like an app','Best month each quarter']},
  {title:'Community',items:['Biweekly check-ins that show who is pending','Quarterly votes, like most creative side hustle','Activity feed with comments']},
];
const GOALS=[
  {title:'Website',icon:'globe-outline' as const,groups:[
    {when:'Next',items:['Email reminders before each check-in is due','Alerts for rank changes you missed while away']},
    {when:'Later',items:['Turn $100 into $1,000','Team vs. team','Highest percentage growth','Other currencies, like yen or euros','End-of-year recap for the reveal party','Delete your account and data']},
  ]},
  {title:'iPhone app',icon:'phone-portrait-outline' as const,groups:[
    {when:'Next',items:['Test the app on real iPhones','Private beta through TestFlight','Same account and groups as the website']},
    {when:'Later',items:['Push notifications when someone passes you','Push reminders for check-ins','Read your steps from Apple Health','Snap a receipt and have it filled in for you','Home Screen widget with your rank','App Store launch']},
  ]},
];
export default function Roadmap(){
  useTheme();const wide=useWindowDimensions().width>=760;
  const back=()=>router.canGoBack()?router.back():router.replace('/');
  return <SafeAreaView style={s.root}><ScrollView contentContainerStyle={s.page}>
    <Pressable accessibilityRole="button" onPress={back} style={s.back}><Ionicons name="arrow-back" size={20} color={C.accent}/><T style={s.backText}>Back to SideQuest</T></Pressable>
    <T accessibilityRole="header" style={s.h1}>Features and goals</T>
    <T style={s.lead}>What SideQuest does today, and what we want to build next.</T>
    <T accessibilityRole="header" style={s.h2}>What you can do now</T>
    <View style={[s.grid,wide&&s.row]}>{FEATURES.map(f=><View key={f.title} style={[s.card,wide&&s.half]}><T style={s.h3}>{f.title}</T>{f.items.map(x=><View key={x} style={s.item}><Ionicons name="checkmark-circle" size={19} color={C.accent}/><T style={s.text}>{x}</T></View>)}</View>)}</View>
    <T accessibilityRole="header" style={s.h2}>Upcoming goals</T>
    <View style={[s.grid,wide&&s.row]}>{GOALS.map(g=><View key={g.title} style={[s.card,wide&&s.half]}><View style={s.item}><Ionicons name={g.icon} size={21} color={C.accent}/><T style={s.h3}>{g.title}</T></View>{g.groups.map(p=><View key={p.when} style={s.phase}><T style={s.when}>{p.when}</T>{p.items.map(x=><View key={x} style={s.item}><Ionicons name="ellipse-outline" size={17} color={C.muted}/><T style={s.text}>{x}</T></View>)}</View>)}</View>)}</View>
    <T style={s.note}>Goals can change based on what groups ask for. SideQuest never collects or pays out prize money.</T>
  </ScrollView></SafeAreaView>;
}
const s=themed(()=>StyleSheet.create({
  root:{flex:1,backgroundColor:C.bg},page:{width:'100%',maxWidth:980,alignSelf:'center',padding:18,paddingBottom:50,gap:14},
  back:{flexDirection:'row',alignItems:'center',gap:7,paddingVertical:8,alignSelf:'flex-start'},backText:{color:C.accent,fontWeight:'700',fontSize:15},
  h1:{fontSize:34,fontWeight:'900',letterSpacing:-1.1,color:C.ink},lead:{fontSize:16,lineHeight:23,color:C.muted},h2:{fontSize:22,fontWeight:'800',color:C.ink,marginTop:16},h3:{fontSize:17,fontWeight:'800',color:C.ink},
  grid:{gap:14},row:{flexDirection:'row',flexWrap:'wrap'},half:{flexBasis:'45%',flexGrow:1},card:C.classic?{backgroundColor:C.card,borderWidth:1,borderColor:C.line,borderRadius:18,padding:18,gap:11}:{borderTopWidth:3,borderColor:C.ink,paddingTop:16,paddingBottom:10,gap:11},
  item:{flexDirection:'row',gap:9,alignItems:'flex-start'},text:{flex:1,fontSize:15,lineHeight:21,color:C.ink},phase:{gap:9,paddingTop:12,borderTopWidth:1,borderColor:C.line},when:{fontSize:14,fontWeight:'800',color:C.accent},note:{fontSize:13,lineHeight:19,color:C.muted,marginTop:8},
}));
