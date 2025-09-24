// {"clients": [{"createdAt": "2025-09-21T21:25:16.067Z", "id": "1758489916067", "loads": [Array], "name": "محمد ناصر"}, {"createdAt": "2025-09-23T06:16:00.542Z", "id": "1758608160542", "loads": [Array], "name": "زيدناصر"}], "workers": [{"id": "1758487667772", "name": "محمد ناصر", "phoneNumber": "774708627"}, {"id": "1758487697986", "name": "هداف برك", "phoneNumber": "775336528"}, {"id": "1758487720131", "name": "رشاد فائز", "phoneNumber": "775866325"}, {"id": "1758567045018", "name": "احمد ناصر", "phoneNumber": "773659863"}, {"id": "1758567066943", "name": "راشد فائز", "phoneNumber": "775865525"}]}

// function getLoadsByDateRange(data, clientName, startDate, endDate) {
//   // تحويل التواريخ إلى كائن Date
//   const start = new Date(startDate);
//   const end = new Date(endDate);

//   // البحث عن العميل
//   const client = data.clients.find(c => c.name === clientName);
//   if (!client) return [];

//   // فلترة الـ loads حسب الفترة
//   return client.loads.filter(load => {
//     const loadDate = new Date(load.date);
//     return loadDate >= start && loadDate <= end;
//   });
// }

// الاستخدام:
// const result = getLoadsByDateRange(
//   data,                       // الكائن الكبير حقك
//   "محمد ناصر",               // اسم العميل
//   "2025-09-15",               // تاريخ البداية
//   "2025-09-20"                // تاريخ النهاية
// );

// console.log(result);