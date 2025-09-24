export function getDayNumberAr(dataString){
    const days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
    const date = new Date(dataString);
    const dayIndex = date.getDay()
    return days[dayIndex]
}

export function getLoadsByDateRange(client, startDate, endDate) {
  const start = new Date(startDate.toDateString());
  const end = new Date(endDate.toDateString());

  if (!client) return [];
  let loads = client.loads.sort((a, b)=> new Date(a.date) - new Date(b.date))

  return loads.filter(load => {
    const loadDate = new Date(load.date);
    return loadDate >= start && loadDate <= end;
  });

}



export function getDayIndex(date){
  const day = date.getDay();
  return (day + 1)%7
}







