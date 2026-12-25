import React,{useCallback,useMemo,useRef,useState} from 'react';
import {Animated,Platform,Pressable,ScrollView,useWindowDimensions,View} from 'react-native';
import {C} from '../shared/theme';
import {Avatar,I,T} from '../shared/ui';
import {DEMO_DATE,DEMO_USER,money} from '../shared/challenge';
import {DEMO_DAYS,DEMO_FITNESS} from '../fitness/demo';
import {Month} from '../fitness/screens';
import {Pop,Reveal,ScrollContext,useMove,useReducedMotion,useSeen} from './motion';

// What people see before they sign in. Everyone on this page is made up.
type Props={onSignUp:()=>void;onSignIn:()=>void;onExample:()=>void;onGoals:()=>void;onTheme:()=>void};
const PEOPLE=['Avery','Jordan','You','Morgan'];
const STORY=[
 {title:'Who can earn the most on the side?',text:'Start a private money or fitness challenge with your friends, and watch the podium change as everyone logs their wins.',totals:[900,1450,600,480]},
 {title:'Log what you earn',text:'Made $250 fixing a website? Add it in a few seconds, with a receipt if you like.',totals:[900,1450,850,480],added:'+$250'},
 {title:'Pass your friends',text:'Every win makes your block taller. You just passed Jordan.',totals:[1100,1500,1700,900],added:'+$850'},
 {title:'Finish on top',text:'Your group picks the dates, the rules and the prizes. Anyone can suggest a change, and the majority decides.',totals:[2100,2900,3200,1500]},
];
const look=()=>C.classic?{stage:C.dark,soft:C.onDarkSoft,button:C.mint,onButton:C.onMint,end:C.mint,onEnd:C.onMint}:{stage:C.stage,soft:C.onStageSoft,button:C.yellow,onButton:C.ink,end:C.yellow,onEnd:C.ink};
const personColor=(i:number)=>i===2?(C.classic?C.mint:C.you):C.people[[1,0,0,2][i]];
function Title({children,size,color}:{children:React.ReactNode;size:number;color:string}){return <T display accessibilityRole="header" style={{color,fontSize:size,lineHeight:Math.round(size*1.06),letterSpacing:-.6,fontWeight:C.classic?'900':undefined}}>{children}</T>;}
function BigButton({title,onPress,color,text,outline,disabled}:{disabled?:boolean;title:string;onPress:()=>void;color:string;text:string;outline?:boolean}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({pressed})=>({backgroundColor:outline?'transparent':color,borderWidth:2,borderColor:color,borderRadius:14,paddingHorizontal:20,paddingVertical:12,opacity:pressed?.75:1,alignItems:'center'})}><T style={{color:text,fontWeight:'700',fontSize:17}}>{title}</T></Pressable>;}
function Example({text='Example',dark=false}:{text?:string;dark?:boolean}){return <View style={{alignSelf:'flex-start',borderRadius:8,paddingHorizontal:10,paddingVertical:5,backgroundColor:dark?(C.classic?'#FFFFFF':C.navy):C.light}}><T style={{fontSize:13,fontWeight:'700',color:dark&&!C.classic?'#FFFFFF':C.accent}}>{text}</T></View>;}

function Block({name,color,total,max,rank,room,added,reduced}:{name:string;color:string;total:number;max:number;rank:number;room:number;added?:string;reduced:boolean}){
 const height=useMove(Math.max(62,total/max*room),{duration:750,reduced,layout:true}),last=useRef(added);if(added)last.current=added;
 return <View style={{flex:1,maxWidth:150,minWidth:0}}>
  <View style={{alignItems:'center',gap:4,paddingBottom:8}}><View style={{height:30,justifyContent:'flex-end'}}><Pop show={!!added} delay={250} reduced={reduced}><View style={{backgroundColor:'#FFFFFF',borderRadius:9,paddingHorizontal:9,paddingVertical:3}}><T style={{color:C.ink,fontWeight:'800',fontSize:15}}>{last.current??'+$0'}</T></View></Pop></View><Avatar name={name} color={color} size={42} ring={name==='You'}/><T numberOfLines={1} style={{color:'#FFFFFF',fontWeight:'700',fontSize:15}}>{name}</T></View>
  <Animated.View style={{height,backgroundColor:color,borderTopLeftRadius:14,borderTopRightRadius:14,alignItems:'center',paddingTop:8,overflow:'hidden'}}><T display style={{fontSize:28,lineHeight:30,fontWeight:C.classic?'900':undefined,color:C.ink}}>{rank}</T><T style={{fontWeight:'700',fontSize:14,color:C.ink}}>{money(total*100)}</T></Animated.View></View>;
}
function Blocks({step,height,reduced}:{step:number;height:number;reduced:boolean}){
 const {totals,added}=STORY[step],max=Math.max(...totals);
 return <View accessible accessibilityLabel={'Example podium with made-up people: '+PEOPLE.map((n,i)=>n+' '+money(totals[i]*100)).join(', ')} style={{height,flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:8}}>{PEOPLE.map((n,i)=><Block key={n} name={n} color={personColor(i)} total={totals[i]} max={max} rank={totals.filter(t=>t>totals[i]).length+1} room={height-112} added={n==='You'?added:undefined} reduced={reduced}/>)}</View>;
}
function StepText({step,active,wide,reduced,children}:{step:number;active:boolean;wide:boolean;reduced:boolean;children?:React.ReactNode}){
 const v=useMove(active?1:0,{duration:active?420:180,delay:active?140:0,reduced}),{soft}=look(),{title,text}=STORY[step];
 return <Animated.View aria-hidden={!active} pointerEvents={active?'auto':'none'} style={{position:step?'absolute':'relative',top:0,left:0,right:0,gap:wide?18:12,opacity:v,transform:[{translateY:v.interpolate({inputRange:[0,1],outputRange:[24,0]})}]}}><Title size={wide?62:step?42:40} color="#FFFFFF">{title}</Title><T style={{color:soft,fontSize:wide?20:17,lineHeight:wide?29:24}}>{text}</T>{children}</Animated.View>;
}

// The first screen stays put while you scroll, and the podium plays out the race.
function Story({step,height,moving,wide,reduced,...p}:Props&{step:number;height:number;moving:boolean;wide:boolean;reduced:boolean}){
 const {stage,soft,button,onButton}=look(),podium=wide?Math.min(640,height*.7):Math.min(640,Math.max(250,height-372));
 const buttons=(live:boolean)=><><View style={{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:4}}><BigButton disabled={live&&step>0} title="Sign up free" onPress={p.onSignUp} color={button} text={onButton}/><BigButton title="See an example" onPress={p.onExample} color="#FFFFFF" text="#FFFFFF" outline disabled={live&&step>0}/></View>{live&&<View style={{flexDirection:'row',alignItems:'center',gap:6}}><I name="arrow-down" size={17} color={soft}/><T style={{color:soft,fontSize:15}}>Scroll to see how it works</T></View>}</>;
 const blocks=(at:number)=><View style={{flex:wide?1:undefined,gap:4}}><View style={{alignSelf:wide?'flex-end':'flex-start'}}><Example dark text="Example group, made-up people"/></View><Blocks step={at} height={podium} reduced={reduced}/></View>;
 if(!moving)return <View style={{backgroundColor:stage,paddingHorizontal:wide?56:20,paddingTop:wide?56:26,gap:30}}><View style={{flexDirection:wide?'row':'column',gap:30,alignItems:wide?'flex-end':'stretch'}}><View style={{flex:wide?1:undefined,paddingBottom:wide?40:0}}><StepText step={0} active wide={wide} reduced>{buttons(false)}</StepText></View>{blocks(2)}</View><View style={{gap:22,paddingBottom:34}}>{STORY.slice(1).map(x=><View key={x.title} style={{gap:5}}><T accessibilityRole="header" style={{color:'#FFFFFF',fontWeight:'800',fontSize:22}}>{x.title}</T><T style={{color:soft,fontSize:17,lineHeight:24}}>{x.text}</T></View>)}</View></View>;
 return <View style={{height:height*3.4,backgroundColor:stage}}><View style={[{height,paddingHorizontal:wide?56:20,paddingTop:wide?0:22,flexDirection:wide?'row':'column',justifyContent:'space-between',alignItems:wide?'flex-end':'stretch',gap:wide?48:10,maxWidth:1320,width:'100%',alignSelf:'center',overflow:'hidden'},{position:'sticky',top:0} as any]}>
  <View style={wide?{flex:1,height,justifyContent:'center'}:undefined}><View>{STORY.map((x,i)=><StepText key={x.title} step={i} active={i===step} wide={wide} reduced={reduced}>{i===0&&buttons(true)}</StepText>)}</View></View>
  {blocks(step)}</View></View>;
}
function Section({title,text,visual,wide,flip,delay=140}:{title:string;text:string;visual:React.ReactNode;wide:boolean;flip?:boolean;delay?:number}){return <View style={{flexDirection:wide?(flip?'row-reverse':'row'):'column',gap:wide?72:22,alignItems:wide?'center':'stretch'}}><Reveal style={wide?{flex:1}:undefined}><View style={{gap:12}}><Title size={wide?48:36} color={C.ink}>{title}</Title><T style={{fontSize:wide?19:17,lineHeight:wide?28:25,color:C.muted}}>{text}</T></View></Reveal><Reveal delay={delay} style={wide?{flex:1.1}:undefined}><View style={{gap:10}}><Example/>{visual}</View></Reveal></View>;}
function CheckedIn(){
 const {ref,seen,reduced}=useSeen(),names=['Jordan','Avery','Morgan','You','Riley'];
 return <View ref={ref} collapsable={false} style={{backgroundColor:C.classic?C.light:C.yellow,borderRadius:18,padding:22,gap:14}}><T style={{fontWeight:'800',fontSize:21}}>Check-in 5</T><T style={{fontSize:16,lineHeight:23}}>Everyone’s in except Riley. It closes Mar 11.</T><View style={{flexDirection:'row',gap:8}}>{names.map((n,i)=><Pop key={n} show={seen} delay={250+i*170} reduced={reduced}><Avatar name={n} size={46} color={n==='You'?'#FFFFFF':C.people[i%C.people.length]} pending={n==='Riley'}/></Pop>)}</View></View>;
}
function Wins(){return <View>{[['Jordan','Brand design','Freelance','$1,100',0,''],['You','Website project','Freelance','$575',-1,'“Love this! How did you find your first client?”'],['Avery','Weekend tutoring','Tutoring','$180',1,'']].map(([name,title,kind,amount,color,comment],i)=><Reveal key={String(title)} delay={i*130}><View style={{flexDirection:'row',gap:13,paddingVertical:14,borderBottomWidth:1,borderColor:C.line}}><Avatar name={String(name)} color={Number(color)<0?C.you:C.people[Number(color)]} size={42}/><View style={{flex:1,gap:3}}><T style={{fontWeight:'700',fontSize:17}}>{title}</T><T style={{color:C.muted}}>{name}, {kind}</T>{!!comment&&<T style={{lineHeight:21,marginTop:3}}>{comment}</T>}</View><T style={{fontWeight:'800',fontSize:20}}>+{amount}</T></View></Reveal>)}</View>;}

export function Welcome(p:Props){
 const {width}=useWindowDimensions(),wide=width>=860,reduced=useReducedMotion(),[height,setHeight]=useState(0),[step,setStep]=useState(0);
 const [listeners]=useState(()=>new Set<()=>void>()),listen=useCallback((f:()=>void)=>{listeners.add(f);return()=>{listeners.delete(f);};},[listeners]);
 const scroll=useMemo(()=>({listen,height,reduced}),[listen,height,reduced]);
 // Short screens and the phone apps get the same story as a plain page.
 const moving=Platform.OS==='web'&&!reduced&&width>=375&&height>=(wide?520:620),{stage,button,onButton,end,onEnd}=look();
 const onScroll=(y:number)=>{setStep(Math.max(0,Math.min(STORY.length-1,Math.floor(y/(height*2.4)*STORY.length+.15))));listeners.forEach(f=>f());};
 return <View style={{flex:1,backgroundColor:C.bg}}>
  <View style={{backgroundColor:stage,flexDirection:'row',alignItems:'center',gap:wide?22:16,paddingHorizontal:wide?56:20,paddingVertical:12}}><T display accessibilityLabel="SideQuest" style={{flex:1,color:'#FFFFFF',fontSize:25,fontWeight:C.classic?'900':undefined}}>sidequest</T><Pressable accessibilityRole="button" hitSlop={10} onPress={p.onSignIn}><T style={{color:'#FFFFFF',fontWeight:'700',fontSize:16}}>Sign in</T></Pressable><Pressable accessibilityRole="button" onPress={p.onSignUp} style={{backgroundColor:button,borderRadius:11,paddingHorizontal:15,paddingVertical:9}}><T style={{color:onButton,fontWeight:'700',fontSize:16}}>Sign up</T></Pressable></View>
  <ScrollView style={{flex:1}} scrollEventThrottle={16} onLayout={e=>setHeight(e.nativeEvent.layout.height)} onScroll={e=>onScroll(e.nativeEvent.contentOffset.y)}>{height>0&&<ScrollContext.Provider value={scroll}>
   <Story {...p} step={step} height={height} moving={moving} wide={wide} reduced={reduced}/>
   <View style={{paddingHorizontal:wide?56:20,paddingVertical:wide?120:64,gap:wide?150:84,maxWidth:1320,width:'100%',alignSelf:'center'}}>
    <Section wide={wide} title="Everyone sees the wins" text="Each win shows up for your group, and friends can cheer or ask how you did it. Only people in your group can see it." visual={<Wins/>}/>
    <Section wide={wide} flip title="Race on steps too" text="Run a Steps + Core challenge next to your money one. Log your steps and core each day, and both count equally." visual={<Month preview challenge={DEMO_FITNESS} days={DEMO_DAYS} ranks={[]} me={DEMO_USER} now={DEMO_DATE} desktop={wide} wide={wide} colorOf={()=>C.you} nameOf={()=>'You'} onLog={()=>{}}/>}/>
    <Section wide={wide} title="Check in every two weeks" text="In a money challenge, check-ins keep everyone in the race. You can always see who’s still missing." visual={<CheckedIn/>}/>
   </View>
   <View style={{backgroundColor:end}}><View style={{paddingHorizontal:wide?56:20,paddingVertical:wide?90:56,gap:20,maxWidth:1320,width:'100%',alignSelf:'center'}}><Reveal><View style={{gap:14,maxWidth:640}}><Title size={wide?62:42} color={onEnd}>Start your own race</Title><T style={{fontSize:18,lineHeight:26,color:onEnd}}>Sign up, create a challenge, and send your friends the code. Already have a code? Sign up first, then enter it.</T><View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}><BigButton title="Sign up free" onPress={p.onSignUp} color={C.navy} text="#FFFFFF"/><BigButton title="See an example" onPress={p.onExample} color={C.navy} text={C.navy} outline/></View></View></Reveal></View></View>
   <View style={{backgroundColor:C.classic?C.dark:C.navy,paddingHorizontal:wide?56:20,paddingVertical:26,gap:16}}><View style={{flexDirection:'row',flexWrap:'wrap',gap:26}}><Pressable accessibilityRole="button" hitSlop={8} onPress={p.onGoals}><T style={{color:'#FFFFFF',fontWeight:'600'}}>Features and goals</T></Pressable><Pressable accessibilityRole="button" accessibilityLabel={'Theme, switch to '+(C.classic?'Podium':'Classic')} hitSlop={8} onPress={p.onTheme} style={{flexDirection:'row',gap:7,alignItems:'center'}}><I name="color-palette-outline" size={19} color="#FFFFFF"/><T style={{color:'#FFFFFF',fontWeight:'600'}}>Theme</T></Pressable></View><T style={{color:C.classic?C.onDarkSoft:C.onNavy,fontSize:14,lineHeight:20}}>SideQuest keeps score. It never holds or pays out prize money.</T></View>
  </ScrollContext.Provider>}</ScrollView></View>;
}
