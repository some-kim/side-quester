// The iPhone and Android apps are already installed, so there is nothing to offer.
export type InstallMode='none'|'ios'|'android';
export function useInstall():{mode:InstallMode;hintHidden:boolean;hideHint:()=>void;install:()=>Promise<boolean>}{
 return {mode:'none',hintHidden:true,hideHint:()=>{},install:async()=>false};
}
