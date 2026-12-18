// 网站公开信息。项目热度按简历记录，单位为万。
export const profile = {
  name: '周奉凯',
  email: '2359166595@qq.com',
  portfolio: 'https://dcn3efvh0lf4.feishu.cn/wiki/JdbowDIUTiUXfsk4glycJ2nJnpf',
  year: '2026',
  // 简历中的职业数据独立于当前展示的项目数量。
  dramaHits: 2, peakHeat: 1479,
  roles: ['视觉设计师', 'AI 设计师', '品牌设计师'],
  intro: '我是周奉凯，有软件技术背景，专注于 AI 影像创作。从短剧到电视晚会，我把剧本拆成一个个镜头，为角色定妆、搭建场景，再通过剪辑把表演和情绪串起来。',
  experience: [
    { time: '2026.09 — 2026.10', org: '昆邑文化创意', role: 'AI 生成师' },
    { time: '2026.04 — 2026.09', org: '杭州千岛星辰', role: 'AI 生成师 → AI 短剧组长' },
    { time: '2020 — 2023', org: '济南职业学院', role: '软件技术' },
  ]
}

export const projects = [
  {
    title: '星噬', format: 'scope', action: '观看先导片', type: '科幻先导片', duration: '03:03', seconds: 183.47,
    image: 'star-cover.webp', hero: 'star-hero.webp', video: 'hls/star/index.m3u8', preview: 'star-preview.mp4', background: 'hls/star-web/index.m3u8', mobile: 'star-mobile.mp4',
    alt: '《星噬》先导片中，身着白色战甲的才舒宁回望身后',
    description: '2522 年，星际移居计划启动。人类把新发现的星球命名为「绿洲-7」。从 SOS 空间到这片陌生的土地，才舒宁穿越赤色荒原，在巨大的菌伞下与异兽狭路相逢。'
  },
  {
    title: '长安魔种', type: '王者荣耀二创', duration: '10:09', action: '观看第一集',
    image: 'changan.webp', video: 'hls/changan/index.m3u8', preview: 'changan-preview.mp4',
    alt: '上元夜，云缨在大殿中以枪迎敌',
    description: '上元佳节，长安灯火如昼。李元芳和云缨还在席间争一只鸡腿，转眼间，藩王起兵，魔种现身。狄仁杰与二人联手迎敌，誓要守住这满城灯火。'
  },
  {
    title: '五十岁被弃，我捕鱼兴家带全村人致富', type: '都市短剧', format: 'portrait', action: '观看短剧', duration: '02:01',
    image: 'fish.webp', video: 'hls/fish/index.m3u8', preview: 'fish-preview.mp4',
    alt: '宋乘风身着旧衣来到儿子宋青山的婚宴',
    description: '为给儿子宋青山买房成家，渔王宋乘风变卖了全部家产。婚礼当天，他穿着旧衣、提着蛇皮袋来贺喜，却遭儿媳林婉清一家当众羞辱。亲生儿子的一句“浪费席位”，更让他寒了心。'
  },
  {
    title: 'Freedom and Love', type: '海外短剧', format: 'portrait', action: '观看短剧', duration: '02:10',
    image: 'freedom.webp', video: 'hls/freedom/index.m3u8', preview: 'freedom-preview.mp4',
    alt: '宴席上的艾琳娜抬手轻抚脸颊',
    description: '富商之女艾琳娜嫁给了阿德里安伯爵。华服与珠宝掩盖着丈夫的暴力，也掩盖着他与塞拉菲娜的私情。直到一场家宴上，阿德里安当着所有宾客的面羞辱了她。'
  },
  {
    title: '海尔冰箱', type: '产品广告', duration: '01:03', action: '观看广告',
    image: 'fridge.webp', video: 'hls/fridge/index.m3u8', preview: 'fridge-preview.mp4',
    alt: '小企鹅在冰雪世界里品尝一片草莓',
    description: '一只小企鹅困在浮冰上，一场救援把它带进了奇妙的冰雪世界。草莓挂着露珠，鲜鱼在水中穿梭。镜头拉远，才发现这片天地藏在一台冰箱里。'
  },
  {
    title: '异形', type: '科幻惊悚短片', duration: '02:05',
    image: 'alien.webp', video: 'hls/alien/index.m3u8', preview: 'alien-preview.mp4',
    alt: '四人小队降落在废弃工厂的屋顶',
    description: '四人小队乘直升机抵达一座被异形占领的废弃工厂。他们从屋顶的检修口潜入，沿着昏暗的金属走廊搜索。手电光扫过空荡的厂房，一道黑影却从队员身后掠过。'
  },
  {
    title: '青岛市 AI 中秋晚会', type: '青岛电视台', date: '2026.09 — 2026.10',
    image: 'moon.webp', alt: '圆月映照青岛海岸和栈桥的概念画面',
    description: '晚会让古代名人穿越到青岛，与现实中的主持人、演员同台过中秋。我根据剧本大纲设计虚拟角色和表演，完成主持人及演员定妆、场景搭建，并参与舞台主持段落、先导片制作和后期剪辑。'
  }
]

export const strengths = [
  { name: '角色与场景设计', en: 'Visual Design', text: '从剧本里提取人物的时代背景、性格和动作，为主持人、演员及虚拟角色定妆，设计他们同台表演的场景。' },
  { name: 'AI 影像制作', en: 'AI Filmmaking', text: '把剧本拆成分镜，用 AI 绘图确定画面，再生成动态镜头。剪辑时逐镜检查人物动作、镜头衔接和叙事节奏。' },
  { name: '短剧团队统筹', en: 'Team Direction', text: '带组制作短剧时，我按镜头安排脚本、生成与后期任务，整理共用提示词库，跟进制作进度并审核成片。' }
]



