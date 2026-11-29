export type DemoPerson = {
  id: string;
  name: string;
  tagline: string;
  occupation: string;
  color: string;
  interests: string[];
  routine: string;
  bio: string;
  topics: { question: string; answer: string }[];
  chatReply: string;
};

export const demoPeople: DemoPerson[] = [
  { id: 'lin-xi', name: '林希', tagline: '夜貓子', occupation: '獨立書店店員', color: 'pink', interests: ['詩集與散文', '深夜散步', '手沖咖啡'], routine: '晚睡晚起，午後開始一天；打烊後喜歡沿著安靜的街道走回家。', bio: '比起熱鬧的聚會，更喜歡和一個人聊一本書、一段生活。正在練習把日子過得柔軟一點。', topics: [{ question: '最近讀到哪句喜歡的話？', answer: '「重要的不是抵達，而是沿途重新看見。」我把它抄在收銀台旁邊了。' }, { question: '你喜歡什麼樣的夜晚？', answer: '店打烊後買杯熱茶，沿著巷子慢慢走。沒有目的地也很好。' }, { question: '最近的小確幸是什麼？', answer: '有客人把看完的書還回來，說裡面那段話陪她度過很難的一週。' }, { question: '理想的週末怎麼過？', answer: '睡到自然醒，去市場買點菜，晚上在家看一部老電影。' }], chatReply: '聽起來很舒服，謝謝你分享這些日常。' },
  { id: 'zhou-yu', name: '周予安', tagline: '晨型人', occupation: '植物研究員', color: 'purple', interests: ['山林步道', '觀葉植物', '底片攝影'], routine: '習慣早起澆花，週末上午去郊外走步道，午後留給閱讀和休息。', bio: '喜歡觀察植物怎麼在不同環境裡找到自己的方式。希望遇見能分享好奇心，也尊重彼此步調的人。', topics: [{ question: '最近最喜歡哪一株植物？', answer: '窗邊那盆龜背芋長出新葉了，每次展開都像一個小小的驚喜。' }, { question: '你會怎麼安排休假？', answer: '找一條沒走過的步道，帶相機慢慢走，回家整理照片。' }, { question: '喜歡什麼季節？', answer: '春天吧。植物冒新芽時，整座山都像在重新開始。' }, { question: '最近學會什麼新事物？', answer: '學會辨認幾種常見蕨類，現在散步會忍不住一直停下來看。' }], chatReply: '聽你這麼說，我也想找時間去走走看。' },
  { id: 'chen-mo', name: '陳默', tagline: '慢熱系', occupation: '爵士樂手', color: 'blue', interests: ['爵士黑膠', '手作料理', '老街旅行'], routine: '工作日晚上排練，休息日喜歡煮一桌菜，邀請熟悉的朋友來家裡。', bio: '音樂讓我學會聽，也讓我更珍惜安靜的時刻。想認識一位可以自在聊天、也能安心沉默的夥伴。', topics: [{ question: '哪首歌最近常常重播？', answer: 'Bill Evans 的 Waltz for Debby，鋼琴像在很平靜地說故事。' }, { question: '最拿手的一道菜是？', answer: '番茄燉牛肉，通常會多煮一點，隔天更好吃。' }, { question: '旅行喜歡去哪裡？', answer: '有老街和小唱片行的地方，不排行程，走到哪裡算哪裡。' }, { question: '你喜歡怎樣的相處？', answer: '各自做喜歡的事，偶爾抬頭分享一下剛想到的事情。' }], chatReply: '我很喜歡這種不必趕著回答的聊天節奏。' },
  { id: 'xu-qing', name: '許晴', tagline: '好奇派', occupation: '陶藝工作者', color: 'gold', interests: ['陶土創作', '海邊看日落', '地方小吃'], routine: '白天在工作室做陶，傍晚收拾工具後去海邊散步，晚上聽 Podcast。', bio: '做陶讓我學會接受每件作品都有自己的樣子。期待一段真誠、願意一起探索生活的關係。', topics: [{ question: '做陶最喜歡哪個部分？', answer: '開窯的那一刻吧，完全不知道顏色會變成什麼，每次都像拆禮物。' }, { question: '最近發現什麼好地方？', answer: '一間巷口的豆花店，老闆會記得熟客喜歡加多少薑汁。' }, { question: '忙碌時怎麼放鬆？', answer: '去海邊看天色變暗，手機先收起來，讓腦袋也休息一下。' }, { question: '最近想嘗試什麼？', answer: '想去學攀岩，聽說那種專注感很像在做陶。' }], chatReply: '這個話題好有趣，之後也可以繼續聊下去。' },
];
