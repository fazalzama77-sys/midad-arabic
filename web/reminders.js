'use strict';
const nativeReminders=/MidadAndroid\/(1\.[2-9]|[2-9])/.test(navigator.userAgent);
const weekdays=['MO','TU','WE','TH','FR','SA','SU'];
function reminderControls(){
 if(isAndroidApp&&!nativeReminders)return '<h3>Study reminders</h3><p>Install Android version 1.2 or later to set local notifications.</p>';
 const plan=/^([01]\d|2[0-3]):[0-5]\d$/.test(S.reminder?.time)?S.reminder:{time:'19:00',mask:(1<<S.goal)-1};
 return '<section class="reminder"><h3>Study reminders</h3><p>'+(nativeReminders?'Choose when to receive a quiet notification. Android may delay it to save battery.':'Select your study days and import the downloaded event into your calendar. Your calendar controls alerts and cancellation.')+
 '</p><label>Local time <input type="time" id="when" required value="'+plan.time+'"></label><div class="weekdays">'+weekdays.map((name,i)=>'<label><input type="checkbox" value="'+(1<<i)+'" '+(plan.mask&(1<<i)?'checked':'')+'><span>'+name+'</span></label>').join('')+'</div>'+
 btn('scheduleStudy()',nativeReminders?'Save reminder':'Download calendar event','secondary')+
 (nativeReminders?btn('location.href=\'midad://reminder/off\'','Turn off','text'):'')+
 '<p id="reminderStatus" role="status">'+(nativeReminders?(plan===S.reminder?'Reminder scheduled for '+plan.time:'Off'):'')+'</p></section>'
}
function reminderResult(time,mask,status){
 if(status==='saved')S.reminder={time,mask};else delete S.reminder;
 save();
 const message=status==='saved'?'Reminder scheduled for '+time:status==='off'?'Reminders off':'Enable Midad notifications in Android settings and try again.';
 if($('#reminderStatus'))$('#reminderStatus').textContent=message;else toast(message)
}
function scheduleStudy(){
 const time=$('#when').value,mask=[...document.querySelectorAll('.weekdays input:checked')].reduce((sum,e)=>sum+Number(e.value),0);
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!mask){$('#reminderStatus').textContent='Select a time and at least one day.';return}
 if(nativeReminders){location.href='midad://reminder/'+time+'/'+mask;return}
 const first=new Date(),[h,m]=time.split(':').map(Number);
 first.setHours(h,m,0,0);
 while(first<=new Date()||!(mask&(1<<((first.getDay()+6)%7))))first.setDate(first.getDate()+1);
 const start=first.getFullYear()+pad(first.getMonth()+1,2)+pad(first.getDate(),2)+'T'+time.replace(':','')+'00';
 const days=weekdays.filter((_,i)=>mask&(1<<i)).join(',');
 const contents=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Midad//Arabic lessons//EN','BEGIN:VEVENT',
 'UID:'+Date.now()+'@midad-arabic','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
 'DTSTART:'+start,'DURATION:PT20M','RRULE:FREQ=WEEKLY;BYDAY='+days+';COUNT='+Math.max(1,course.filter(x=>!done(x)).length),
 'SUMMARY:Midad Arabic practice','URL:https://fazalzama77-sys.github.io/midad-arabic/',
 'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Time for Arabic practice','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([contents],{type:'text/calendar;charset=utf-8'}));a.download='Midad-study.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 S.reminder={time,mask};save();$('#reminderStatus').textContent='Open Midad-study.ics and confirm in your calendar. Avoid importing twice.'
}
if(!localStorage.getItem('midad-tour')&&!localStorage.getItem(stateKey)&&!dialog.open)tour(0);
