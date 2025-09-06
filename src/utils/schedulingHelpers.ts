// Scheduling utility functions for the Pi VIP rideshare platform

export interface ScheduleValidation {
  isValid: boolean;
  error?: string;
  warning?: string;
}

export const validateScheduleTime = (scheduledTime: Date): ScheduleValidation => {
  const now = new Date();
  const timeDiff = scheduledTime.getTime() - now.getTime();
  const minutesDiff = timeDiff / (1000 * 60);
  const daysDiff = timeDiff / (1000 * 60 * 60 * 24);

  // Too soon (less than 30 minutes)
  if (minutesDiff < 30) {
    return {
      isValid: false,
      error: 'Rides must be scheduled at least 30 minutes in advance'
    };
  }

  // Too far (more than 30 days)
  if (daysDiff > 30) {
    return {
      isValid: false,
      error: 'Rides can only be scheduled up to 30 days in advance'
    };
  }

  // Warning for very early/late hours
  const hour = scheduledTime.getHours();
  if (hour < 5 || hour > 23) {
    return {
      isValid: true,
      warning: 'Limited driver availability during late night/early morning hours'
    };
  }

  return { isValid: true };
};

export const formatScheduleDisplay = (scheduledTime: Date): string => {
  const now = new Date();
  const timeDiff = scheduledTime.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  let dateStr = '';
  if (daysDiff === 1) {
    dateStr = 'Tomorrow';
  } else if (daysDiff === 0) {
    dateStr = 'Today';
  } else if (daysDiff < 7) {
    dateStr = scheduledTime.toLocaleDateString('en-US', { weekday: 'long' });
  } else {
    dateStr = scheduledTime.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: scheduledTime.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }

  const timeStr = scheduledTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return `${dateStr} at ${timeStr}`;
};

export const getTimeUntilRide = (scheduledTime: Date): string => {
  const now = new Date();
  const timeDiff = scheduledTime.getTime() - now.getTime();
  
  if (timeDiff <= 0) {
    return 'Ride time has passed';
  }

  const minutes = Math.floor(timeDiff / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) {
    return `${days} day${days > 1 ? 's' : ''} from now`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} from now`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''} from now`;
  }
};

export const canModifyScheduledRide = (scheduledTime: Date): boolean => {
  const now = new Date();
  const timeDiff = scheduledTime.getTime() - now.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  // Can modify if more than 1 hour before scheduled time
  return hoursDiff > 1;
};

export const getRecommendedBookingTimes = (): Date[] => {
  const recommendations: Date[] = [];
  const now = new Date();
  
  // Next hour (rounded up)
  const nextHour = new Date(now);
  nextHour.setMinutes(0, 0, 0);
  nextHour.setHours(nextHour.getHours() + 1);
  
  // Add 6 recommended times (next hour, +2h, +4h, tomorrow 9am, tomorrow 6pm, day after 9am)
  recommendations.push(nextHour);
  
  const plus2Hours = new Date(nextHour);
  plus2Hours.setHours(plus2Hours.getHours() + 2);
  recommendations.push(plus2Hours);
  
  const plus4Hours = new Date(nextHour);
  plus4Hours.setHours(plus4Hours.getHours() + 4);
  recommendations.push(plus4Hours);
  
  const tomorrow9am = new Date(now);
  tomorrow9am.setDate(tomorrow9am.getDate() + 1);
  tomorrow9am.setHours(9, 0, 0, 0);
  if (tomorrow9am > now) {
    recommendations.push(tomorrow9am);
  }
  
  const tomorrow6pm = new Date(now);
  tomorrow6pm.setDate(tomorrow6pm.getDate() + 1);
  tomorrow6pm.setHours(18, 0, 0, 0);
  if (tomorrow6pm > now) {
    recommendations.push(tomorrow6pm);
  }
  
  const dayAfter9am = new Date(now);
  dayAfter9am.setDate(dayAfter9am.getDate() + 2);
  dayAfter9am.setHours(9, 0, 0, 0);
  recommendations.push(dayAfter9am);
  
  return recommendations.filter(time => {
    const timeDiff = time.getTime() - now.getTime();
    return timeDiff > 30 * 60 * 1000; // At least 30 minutes from now
  });
};

export const generateScheduleNotificationText = (
  scheduledTime: Date, 
  vehicleType: string, 
  destination: string
): string => {
  const timeStr = formatScheduleDisplay(scheduledTime);
  return `Your ${vehicleType} to ${destination} is scheduled for ${timeStr}. We'll notify you when your driver is assigned.`;
};