// The colors of both themes. Change one here and it changes everywhere.
export const PODIUM={
 classic:false,avatarSize:42,
 bg:'#FBF3E4',card:'#FFFBF3',field:'#FFFFFF',ink:'#1B1740',muted:'#5F5A80',placeholder:'#7C7899',line:'#E3D8C3',
 accent:'#2B3FD8',onAccent:'#FFFFFF',light:'#E6E7FB',lightLine:'#C7CBF5',selected:'#DDE0FC',gold:'#2B3FD8',
 track:'#E9DFCB',bar:'#A9B1F0',alert:'#FF7F66',red:'#B3261E',backdrop:'#1B1740AA',
 // You are always one color. Everyone else gets one from the list.
 you:'#FFD84A',people:['#FF7F66','#7FE0B5','#F6A8DC','#9FD4FF','#C9B6FF','#FFB067','#B9E769'],
 // Only used by Podium.
 stage:'#2B3FD8',onStage:'#FFFFFF',onStageSoft:'#DCE0FF',stageLine:'#5467E8',navy:'#1B1740',onNavy:'#B9BCEB',yellow:'#FFD84A',up:'#17713C',
 // Only used by Classic.
 selectedLine:'#9AC794',mint:'#C9F094',onMint:'#163E30',dark:'#163E30',darkMid:'#315747',darkLine:'#496A58',onDark:'#FFFFFF',onDarkSoft:'#C4D7C9',
};
export type Palette=typeof PODIUM;
export const CLASSIC:Palette={...PODIUM,
 classic:true,avatarSize:37,
 bg:'#F4F7F4',card:'#FFFFFF',field:'#F8FAF7',ink:'#142D25',muted:'#5F7167',placeholder:'#98A59D',line:'#E0E8E1',
 accent:'#266448',light:'#E7F2E8',lightLine:'#CEE4C8',selected:'#E0F2DC',gold:'#A77929',
 track:'#E9EEE9',bar:'#9CB4A2',alert:'#D98B3E',red:'#AF3E40',backdrop:'#142D2588',
 you:'#DDEEDB',people:['#E6DAF2','#F7DEB7','#DCE9F4','#F5DEDB','#DDEEDB'],
};
export const THEMES={podium:PODIUM,classic:CLASSIC};
export type ThemeId=keyof typeof THEMES;
