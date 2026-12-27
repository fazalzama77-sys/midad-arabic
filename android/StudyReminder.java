package com.fazalzama.midad;

import android.app.*;
import android.content.*;
import java.util.Calendar;

public final class StudyReminder extends BroadcastReceiver {
    private static final String CHANNEL="study", FIRE="com.fazalzama.midad.STUDY";

    static boolean configure(Context context, int minute, int mask) {
        NotificationManager nm=context.getSystemService(NotificationManager.class);
        if(mask!=0){
            NotificationChannel channel=new NotificationChannel(CHANNEL,"Study reminders",NotificationManager.IMPORTANCE_LOW);
            channel.setSound(null,null);
            channel.enableVibration(false);
            nm.createNotificationChannel(channel);
            if(!nm.areNotificationsEnabled() || nm.getNotificationChannel(CHANNEL).getImportance()==NotificationManager.IMPORTANCE_NONE)mask=0;
        }
        context.getSharedPreferences(CHANNEL,0).edit().putInt("minute",minute).putInt("mask",mask).apply();
        if(mask==0)nm.cancel(1);
        schedule(context,minute,mask);
        return mask!=0;
    }

    private static void schedule(Context context, int minute, int mask) {
        AlarmManager alarms=context.getSystemService(AlarmManager.class);
        Intent intent=new Intent(context,StudyReminder.class).setAction(FIRE);
        PendingIntent alarm=PendingIntent.getBroadcast(context,1,intent,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        if(mask==0){alarms.cancel(alarm);return;}
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next(Calendar.getInstance(),minute,mask),alarm);
    }

    static long next(Calendar now, int minute, int mask) {
        Calendar next=(Calendar)now.clone();
        next.set(Calendar.SECOND,0);
        next.set(Calendar.MILLISECOND,0);
        for(int i=0;i<=7;i++){
            next.set(Calendar.HOUR_OF_DAY,minute/60);
            next.set(Calendar.MINUTE,minute%60);
            int bit=1<<((next.get(Calendar.DAY_OF_WEEK)+5)%7);
            if((mask&bit)!=0 && next.after(now))return next.getTimeInMillis();
            next.add(Calendar.DAY_OF_MONTH,1);
        }
        throw new IllegalArgumentException("No study day selected");
    }

    @Override public void onReceive(Context context,Intent intent){
        SharedPreferences plan=context.getSharedPreferences(CHANNEL,0);
        int mask=plan.getInt("mask",0),minute=plan.getInt("minute",0);
        if(mask==0)return;
        NotificationManager nm=context.getSystemService(NotificationManager.class);
        if(FIRE.equals(intent.getAction()) && nm.areNotificationsEnabled()){
            Intent open=new Intent(context,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            Notification message=new Notification.Builder(context,CHANNEL)
                .setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle("Time for Arabic practice")
                .setContentText("Open Midad to continue your lesson.").setAutoCancel(true)
                .setTimeoutAfter(7200000L)
                .setContentIntent(PendingIntent.getActivity(context,0,open,PendingIntent.FLAG_IMMUTABLE)).build();
            nm.notify(1,message);
        }
        schedule(context,minute,mask);
    }
}
