// Password reset: small checks and plain-English messages.
export const MIN_PASSWORD=6;
export const cleanCode=(x:string)=>x.replace(/\s/g,'');
export function checkReset(code:string|null,password:string){
 if(code!==null&&!/^\d{6,10}$/.test(cleanCode(code)))return 'Enter the code from your email. It’s all numbers.';
 if(password.length<MIN_PASSWORD)return `Use at least ${MIN_PASSWORD} characters for your new password.`;
 return '';
}
const MESSAGES:Record<string,string>={
 otp_expired:'That code is wrong or has expired. Check it, or send a new one.',
 over_email_send_rate_limit:'Too many emails were sent. Wait a few minutes, then try again.',
 over_request_rate_limit:'Too many tries. Wait a few minutes, then try again.',
 email_address_not_authorized:'Reset emails aren’t turned on for this site yet. Ask the person who runs your group.',
 email_address_invalid:'Enter a valid email address.',validation_failed:'Enter a valid email address.',
 same_password:'That’s already your password. Choose a different one, or close this to keep it.',
};
export const resetError=(e:any)=>MESSAGES[e?.code]??e?.message??'Something went wrong. Try again.';
