import notifee, { TriggerType, RepeatFrequency } from '@notifee/react-native';

const dayToNumber = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export async function scheduleReminder(id, title, timeStr, repeatDays, notes) {
  await notifee.requestPermission();

  const channelId = await notifee.createChannel({
    id: 'reminders',
    name: 'Reminders Channel',
    sound: 'default',
  });

  // timeStr format: "08 30 AM" or "08:30 AM"
  // Let's normalize it
  let cleanTimeStr = timeStr.replace(':', ' ');
  let parts = cleanTimeStr.split(' ');
  if (parts.length < 3) return; // Invalid format

  let hour = parseInt(parts[0], 10);
  let min = parseInt(parts[1], 10);
  let period = parts[2];

  if (period.toUpperCase() === 'PM' && hour < 12) hour += 12;
  if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;

  // Cancel any existing notifications for this reminder id
  await cancelReminder(id);

  if (repeatDays && repeatDays.length > 0) {
    // Schedule for each selected day
    for (const day of repeatDays) {
      const targetDay = dayToNumber[day];
      
      let date = new Date();
      date.setHours(hour, min, 0, 0);

      // Find next occurrence of this day
      let currentDay = date.getDay();
      let diff = targetDay - currentDay;
      if (diff < 0 || (diff === 0 && date.getTime() <= Date.now())) {
        diff += 7;
      }
      date.setDate(date.getDate() + diff);

      const trigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: date.getTime(),
        repeatFrequency: RepeatFrequency.WEEKLY,
      };

      await notifee.createTriggerNotification({
        id: `${id}-${day}`,
        title: title || 'Reminder',
        body: notes || 'It is time for your reminder!',
        android: {
          channelId,
          smallIcon: 'ic_launcher', // Assume ic_launcher exists
          pressAction: {
            id: 'default',
          },
        },
      }, trigger);
    }
  } else {
    // One time reminder
    let date = new Date();
    date.setHours(hour, min, 0, 0);
    if (date.getTime() <= Date.now()) {
      date.setDate(date.getDate() + 1);
    }

    const trigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: date.getTime(),
    };

    await notifee.createTriggerNotification({
      id: id,
      title: title || 'Reminder',
      body: notes || 'It is time for your reminder!',
      android: {
        channelId,
        smallIcon: 'ic_launcher',
        pressAction: {
          id: 'default',
        },
      },
    }, trigger);
  }
}

export async function cancelReminder(id) {
  // Try to cancel single and all day variants
  const ids = [id];
  Object.keys(dayToNumber).forEach(day => ids.push(`${id}-${day}`));
  await notifee.cancelTriggerNotifications(ids);
}
