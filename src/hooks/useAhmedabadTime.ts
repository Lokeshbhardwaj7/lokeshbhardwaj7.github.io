import { useEffect, useState } from 'react';

export function useAhmedabadTime() {
  const formatIST = () =>
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());

  const [timeStr, setTimeStr] = useState<string>(formatIST);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeStr(formatIST());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return timeStr;
}
