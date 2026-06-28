// ===== 营销流程数据 =====

export const directions = [
  {
    id: 'tech',
    label: 'A',
    title: '技术领先型',
    description: '以X7的L3级智驾为核心，突出技术参数和行业领先地位',
    channels: '抖音+懂车帝',
    effect: '专业人群，高转化',
    sellingPoints: ['L3智驾', 'NOA领航', '自动泊车'],
    recommended: true,
  },
  {
    id: 'scene',
    label: 'B',
    title: '场景体验型',
    description: '用真实场景展示智驾在日常通勤中的便利和安全感',
    channels: '小红书+微信视频号',
    effect: '家庭用户，高传播',
    sellingPoints: ['通勤解放', '安全守护', '家庭出行'],
  },
  {
    id: 'emotion',
    label: 'C',
    title: '情感共鸣型',
    description: '从用户视角讲述智驾带来的生活品质提升和自由感',
    channels: '小红书+微博',
    effect: '年轻群体，高互动',
    sellingPoints: ['自由感', '品质生活', '科技浪漫'],
  },
]

export const outline = {
  video: {
    items: [
      { index: '1', title: '开场', duration: '0-3s', content: '第一人称视角，手松方向盘', visual: '车内POV' },
      { index: '2', title: '智驾启动', duration: '3-8s', content: '一键开启NOA，中控屏显示智驾界面', visual: '中控屏特写' },
      { index: '3', title: '城市领航', duration: '8-20s', content: '自动变道、自动等红灯、避让行人', visual: '多角度混剪' },
      { index: '4', title: '自动泊车', duration: '20-28s', content: '到达目的地，一键自动泊入', visual: '俯拍泊车' },
      { index: '5', title: '结尾CTA', duration: '28-30s', content: '「X7智驾，让每一段路都值得期待」', visual: '品牌Logo+预约试驾' },
    ],
    bgm: '科技感电子轻音乐',
    tags: ['智驾', 'NOA', '自动泊车'],
  },
  image: {
    pages: [
      { index: '封面', title: '开了X7智驾后，我再也不想自己开车了', content: '', visual: '车内智驾视角' },
      { index: 'P2', title: '一键开启NOA，方向盘自己转', content: '通勤路上，按一下就解放双手', visual: '中控屏界面' },
      { index: 'P3', title: '自动变道+避让行人，安全感拉满', content: '城市道路也能放心用', visual: '行驶场景' },
      { index: 'P4', title: '到地儿自动泊车，再也不怕窄车位', content: '一把进，比老司机还稳', visual: '泊车俯拍' },
      { index: 'P5', title: '预约试驾→', content: '体验X7智驾，让通勤变享受', visual: '预约二维码' },
    ],
    style: '小红书种草风，暖色调，生活化',
    tags: ['智驾体验', '通勤神器', '自动泊车'],
  },
}

export const generatedContents = [
  {
    type: 'video',
    title: '智驾体验短视频',
    content: `【30秒抖音短视频脚本】

🎬 开场（0-3s）
画面：第一人称视角，手缓缓松开方向盘
字幕：「当你的车会自己开...」

🚗 智驾启动（3-8s）
画面：一键开启NOA，中控屏显示智驾界面
字幕：「X7 NOA领航辅助，一键开启」

🏙️ 城市领航（8-20s）
画面：自动变道、自动等红灯、避让行人
字幕：「城市道路也能放心用」

🅿️ 自动泊车（20-28s）
画面：到达目的地，一键自动泊入
字幕：「窄车位？一把进」

✨ 结尾CTA（28-30s）
画面：品牌Logo + 预约试驾
字幕：「X7智驾，让每一段路都值得期待」`,
  },
  {
    type: 'image',
    title: '小红书种草笔记',
    content: `【小红书图文笔记】

封面：开了X7智驾后，我再也不想自己开车了🚗✨

P2 一键开启NOA，方向盘自己转
通勤路上，按一下就解放双手，再也不用紧绷着神经开车了！方向盘自己转的时候真的会惊叹 😲

P3 自动变道+避让行人，安全感拉满
城市道路也能放心用！变道丝滑，遇到行人自动减速，比我自己开还稳 👍

P4 到地儿自动泊车，再也不怕窄车位
一把进，比老司机还稳！侧方位、倒车入库都不在话下 🅿️

P5 预约试驾→
体验X7智驾，让通勤变享受～
📍全国200+门店均可试驾`,
  },
]

export const distribution = {
  channels: [
    { name: '抖音', account: '@星耀汽车官方', scheduledTime: '今晚 19:00', status: 'pending' },
    { name: '小红书', account: '@星耀汽车', scheduledTime: '明早 8:30', status: 'pending' },
  ],
}

// ===== 销售流程数据 =====

export const leads = [
  {
    id: 'L001', name: '张伟', source: '抖音留资', intent: 5, temperature: 92,
    lastContact: '2天前', status: '待跟进', vehicle: '星耀X7 旗舰版', phone: '138****6721',
    tags: ['高意向', '智驾关注', '竞品对比中'],
  },
  {
    id: 'L002', name: '李娜', source: '官网预约', intent: 4, temperature: 78,
    lastContact: '1天前', status: '跟进中', vehicle: '星耀X7 豪华版', phone: '139****3847',
    tags: ['家庭用户', '空间需求', '已试驾'],
  },
  {
    id: 'L003', name: '王浩', source: '微信咨询', intent: 3, temperature: 65,
    lastContact: '3天前', status: '跟进中', vehicle: '星耀X7 标准版', phone: '136****9052',
    tags: ['价格敏感', '贷款咨询', '比价中'],
  },
  {
    id: 'L004', name: '陈思远', source: '懂车帝询价', intent: 5, temperature: 88,
    lastContact: '今天', status: 'AI外呼确认', vehicle: '星耀X7 旗舰版', phone: '137****2156',
    tags: ['高意向', '1个月内购车', '关注智驾', '看理想L7'],
  },
  {
    id: 'L005', name: '赵明辉', source: '车展留资', intent: 2, temperature: 18,
    lastContact: '22天前', status: '流失预警', vehicle: '星耀X7 豪华版', phone: '135****7890',
    tags: ['流失风险', '多次未联系', 'AI外呼已接通'],
  },
]

export const leadAlert = {
  leadId: 'L005',
  leadName: '赵明辉',
  type: 'churn_warning',
  temperatureHistory: [
    { date: '5/18', temp: 85, event: '车展留资' },
    { date: '5/20', temp: 72, event: '电话未接' },
    { date: '5/25', temp: 58, event: '微信未回' },
    { date: '6/5', temp: 32, event: '持续降温' },
    { date: '6/11', temp: 18, event: '预计流失线' },
  ],
  aiCallSummary: '之前一直忙没回，X7还是想看看',
  recommendation: '趁AI外呼刚接通，尽快电话跟进',
}

export const aiCallResult = {
  leadId: 'L004',
  leadName: '陈思远',
  callTime: '今天 10:32',
  duration: '3分28秒',
  intent: 5,
  keyPoints: ['1个月内购车', '关注智驾和空间', '在看理想L7', '如果智驾好用X7优先'],
  originalQuote: '「如果智驾真的好用，X7优先考虑」',
  recommendation: '趁热打铁，电话跟进邀约试驾',
  script: '陈先生您好，我是星耀汽车的。您之前在懂车帝咨询了X7的智驾功能，我们的L3级NOA领航辅助确实是目前同级最强——城市道路也能用，自动变道、自动泊车都有。这周六我们有个智驾专场试驾，您方便来体验一下吗？',
}

export const aiCallResultForAlert = {
  leadId: 'L005',
  leadName: '赵明辉',
  callTime: '今天 11:15',
  duration: '2分15秒',
  intent: 3,
  keyPoints: ['之前忙没回消息', 'X7还是想看看', '周末有空'],
  originalQuote: '「之前一直忙没回，X7还是想看看」',
  recommendation: '尽快电话跟进，邀约周末试驾',
  script: '赵先生您好，我是星耀汽车的。之前车展上您对X7很感兴趣，一直没联系上您。这周末我们有个专场试驾活动，智驾、空间都可以深度体验，您周六或周日方便来吗？',
}

export const followUpScripts: Record<string, { channel: string; script: string; tips: string }[]> = {
  L001: [
    { channel: '电话', script: '张先生您好，我是星耀汽车的。您之前在抖音关注了X7的智驾视频，我们的L3级NOA领航辅助确实很受关注。最近不少客户在对比问界M7，我建议您来实际体验一下X7的智驾，感受会有很大不同。这周末有空吗？', tips: '重点对比智驾功能，突出L3 vs L2差异' },
    { channel: '微信', script: '张先生，X7智驾专场试驾这周末开放，NOA城市领航+自动泊车都能体验。方便的话帮您约个时间？', tips: '简短有力，附试驾预约链接' },
  ],
  L004: [
    { channel: '电话', script: '陈先生您好，我是星耀汽车的。您之前在懂车帝咨询了X7的智驾功能，我们的L3级NOA领航辅助确实是目前同级最强——城市道路也能用，自动变道、自动泊车都有。这周六我们有个智驾专场试驾，您方便来体验一下吗？', tips: '趁热打铁，突出智驾优势' },
  ],
  L005: [
    { channel: '电话', script: '赵先生您好，我是星耀汽车的。之前车展上您对X7很感兴趣，一直没联系上您。这周末我们有个专场试驾活动，智驾、空间都可以深度体验，您周六或周日方便来吗？', tips: '温和语气，不提流失，以活动邀约为切入点' },
  ],
}
