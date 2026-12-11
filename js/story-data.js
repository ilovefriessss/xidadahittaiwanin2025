// Galgame 剧本数据与结局音视频常量

export const URL_AUDIO_JAPAN_DEFEAT = 'assets/audio/xi win.mp3';
export const URL_AUDIO_CHINA_DEFEAT = 'assets/audio/xi lose.mp3';

        export const gameData = {
            'scene_greeting': {
                speaker: "习主席 ",
                text: "哼，{name}是吧？虽然名字听起来很蠢，但我勉强记在小本本上了。",
                char: "assets/images/photo.png", 
                voice: "assets/audio/1.mp3", 
                next: "scene_school_walk"
            },

            'scene_school_walk': {
                speaker: "旁白",
                text: "【走廊，人声嘈杂】你和习主席并排走在中南海附属中学的走廊上。突然，前方传来了沉重的脚步声。",
                bg: "assets/images/school.jpg",
                char: "", 
                next: "scene_school_bullies"
            },
            'scene_school_bullies': {
                speaker: "普京 (班霸)",
                text: "哟，这不是平子吗？今天的保护费准备好了吗？我的小弟金正恩说他饿了，想吃蛋炒饭。",
                bg: "https://placehold.co/800x450/500/000?text=Putin+&+Kim",
                voice: "assets/audio/putin.mp3", 
                next: "scene_school_trump"
            },
            'scene_school_trump': {
                speaker: "特朗普 (金毛情敌)",
                text: "（突然出现，一把拽住习的手腕，声音不高却带着狠劲）",
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_2"
            },
            'scene_school_trump_2': {
                speaker: "特朗普",
                text: "Xi，又想躲我？再躲，我就把你所有出口货加到60%，让你哭都没地方哭。",
                voice: "assets/audio/tp1.mp3", 
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_3"
            },
            'scene_school_trump_3': {
                speaker: "习主席",
                text: "（皱眉抽手，没抽开，声音很轻）：你放手...",
                bg: "https://placehold.co/800x450/gold/000?text=Trump+Tower",
                voice: "assets/audio/2.mp3", 
                bg: "assets/images/frist01.png",
                char: "", 
                next: "scene_school_trump_4"
            },
            'scene_school_trump_4': {
                speaker: "特朗普",
                text: "（俯身，几乎贴到习主席耳边，笑得恶劣）",
                bg: "assets/images/frist04.png",
                char: "", 
                next: "scene_school_trump_5"
            },
            'scene_school_trump_5': {
                speaker: "特朗普",
                text: "不放。除非你说一句‘我愿意跟你喝咖啡’",
                voice: "assets/audio/tp2.mp3", 
                bg: "assets/images/frist04.png",
                char: "", 
                next: "scene_school_trump_6"
            },
            'scene_school_trump_6': {
                speaker: "习主席",
                text: "（抬头，冷冷看他一眼）：做梦",
                bg: "assets/images/frist01.png",
                char: "", 
                voice: "assets/audio/3.mp3", 
                next: "scene_school_trump_7"
            },
            'scene_school_trump_7': {
                speaker: "特朗普",
                text: "（手指收紧，嗓音低哑）：那就试试看，是你的经济先崩溃，还是我先松手",
                bg: "assets/images/frist01.png",
                char: "", 
                voice: "assets/audio/tp3.mp3", 
                next: "scene_xi_scared"
            },
            'scene_xi_scared': {
                speaker: "习主席 ",
                text: "{name}...（看向你的眼神像是遇见了救命稻草）",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                shake: true,
                next: "scene_school_choice"
            },
            'scene_school_choice': {
                type: "choice",
                options: [
                    { label: "1. 挡在习主席面前：滚开！", target: "scene_school_run_next" },
                    { label: "2. 拉着习主席跑路", target: "scene_school_run" }
                ]
            },
            'scene_school_run_next': {
                speaker: "特朗普 ",
                text: "……（盯着你挡在习前面的身影，咬了下牙）",
                bg: "assets/images/frist03.png",
                char: "", 
                next: "scene_school_hero_next2"
            },
            'scene_school_hero_next2': {
                speaker: "特朗普 ",
                text: "呵，有意思。（突然笑了，转身就走）{name}，这笔账我迟早跟你算。",
                voice: "assets/audio/tp4.mp3", 
                bg: "assets/images/frist03.png",
                char: "", 
                next: "scene_school_hero"
            },
            'scene_school_hero': {
                speaker: "习主席 ",
                text: "（耳根微微发红，别过脸轻咳了一声）……你居然为了我，哼!多管闲事（脸颊微红）不过，谢谢你了。",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                voice: "assets/audio/4.mp3", 
                next: "scene_night"
            },
            'scene_school_run': {
                speaker: "{name} ",
                text: "（一把拽住习主席的手）快走！",
                bg: "assets/images/frist02.png",
                char: "", 
                next: "scene_school_run_2"
            },
            'scene_school_run_2': {
                speaker: "特朗普 ",
                text: "Xi！（声音突然拔高）我说到做到！！",
                voice: "assets/audio/tp5.mp3", 
                bg: "assets/images/frist02.png",
                char: "", 
                next: "scene_school_run_3"
            },
            'scene_school_run_3': {
                speaker: "  ",
                text: "（特朗普站在原地没追，耳根却红得发烫，拳头攥得死紧）",
                bg: "assets/images/787878.png",
                char: "",
                next: "scene_school_run_4"
            },
            'scene_school_run_4': {
                speaker: "习主席 ",
                text: "呼... 呼... 跑得好快... 以后不许丢下我一个人！",
                char: "assets/images/girl.png", 
                bg: "assets/images/school.jpg",
                voice: "assets/audio/5.mp3", 
                next: "scene_night"
            },
            'scene_night': {
                speaker: "旁白",
                text: "（此处省略一些内容，总之习主席对你的表现非常满意...）",
                bg: "assets/images/night_censored.jpg",
                char: "",
                next: "scene_morning_president"
            },
            'scene_morning_president': {
                speaker: "习主席 ",
                text: "早安，{name}。既然你昨天表现这么好，朕决定封你为‘一日国家主席’！今天你想做什么都可以哦~",
                bg: "assets/images/morning_bedroom.jpg",
                char: "assets/images/photo.png",
                voice: "assets/audio/6.mp3", 
                next: "scene_president_menu"
            },
            'scene_president_menu': {
                speaker: "系统提示",
                text: "请选择今日的治国方针：",
                type: "choice",
                options: [
                    { label: "[着重军事建设]", target: "route_pres_military" },
                    { label: "[关心教育事业]", target: "route_pres_education" },
                    { label: "[心系祖国统一]", target: "route_pres_unification" },
                    { label: "[加强治安建设]", target: "route_pres_security" },
                    { label: "[推动经济发展]", target: "route_pres_economy" }
                ]
            },
            'route_pres_military': {
                speaker: "旁白",
                text: "你选择了军事！于是你紧急召开了全国优秀女兵表彰检阅大会。会场设在了封闭的中南海怀仁堂...",
                next: "route_pres_military_2"
            },
            'route_pres_military_2': {
                speaker: "旁白",
                text: "面对成千上万的女兵，你鞠躬尽瘁，日以继夜地检阅... 最终，你的身体透支了。",
                next: "end_bad_exhaustion"
            },
            'route_pres_education': {
                speaker: "张又侠委员",
                text: "根据您的指示，‘山河四省籍民不得参加中考、高考、研究生学位以及一切国家考试’已编入宪法！附加条款：‘谁乱改谁死全家’。执行完毕！",
                next: "scene_takaichi_intro"
            },
            'route_pres_unification': {
                speaker: "旁白",
                text: "你手持身份证，站在主席台上录制视频：“本人实名向尊敬的中华民国大总统赖清德让位，与台湾合并为中华汉族共和国...”",
                next: "route_pres_unification_2"
            },
            'route_pres_unification_2': {
                speaker: "中南海保镖",
                text: "！！！！！！！！！",
                next: "route_pres_unification_3"
            },
            'route_pres_unification_3': {
                speaker: "中南海保镖",
                text: "你被从主席台一脚踢飞！目标：柬埔寨生物实验室！",
                next: "end_bad_cambodia"
            },
            'route_pres_security': {
                speaker: "DickSuck AI🤖",
                text: "系统已上线。东三省居民电子脚镣已激活。dicksuckAI连坐大数据系统接入中.......",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot01.mp3", 
                next: "route_pres_security_2"
            },
            'route_pres_security_2': {
                speaker: "DickSuck AI🤖",
                text: "接入成功🖇️全国各省份东北狗电子脚镣已激活。每有一个东北人因犯罪被抓，全体东北人就会被脚镣电一下...",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot02.mp3", 
                next: "route_pres_security_3"
            },
            'route_pres_security_3': {
                speaker: "DickSuck AI🤖",
                text: "滴 ~💡 检测到海南省份有一起东北籍居民偷窃芒果行为，开始对全体东北人进行电击...滋滋滋滋滋⚡⚡⚡",
                char: "🤖", 
                bg: "",
                voice: "assets/audio/bot03.mp3", 
                next: "scene_takaichi_intro"
            },
            'route_pres_economy': {
                speaker: "旁白",
                text: "你公开拍卖了广场上的腊肉。要求使用USDT结算，资金统一汇入某个神秘地址。正当你准备辞职跑路时，被习主席微笑着拦下了。",
                next: "scene_takaichi_intro"
            },

            // --- 高市早苗支线 ---
            'scene_takaichi_intro': {
                speaker: "旁白",
                text: "正在你沉浸在治国理政的快感中时，电视机里突然插播了一条紧急新闻。",
                bg: "https://placehold.co/800x450/000/fff?text=TV+News:+Breaking",
                char: "", 
                next: "scene_takaichi_speech"
            },
            'scene_takaichi_speech': {
                speaker: "高市早苗",
                text: "“台巴子有事，就是大日本帝国有事，如果某位‘旧日支配者’敢动手，大和民族的武士刀将不再沉默！”",
                next: "scene_takaichi_reaction"
            },
            'scene_takaichi_reaction': {
                speaker: "舆论 (旁白)",
                text: "如此坚决的气场！这样正面碰撞的勇气，大和民族的武士刀真地再次出鞘了！",
                next: "scene_xi_furious"
            },
            'scene_xi_furious': {
                speaker: "习主席 ",
                text: "气死我了！一个个都针对我！那个女人... 竟敢说我是旧日支配者？！{name}，你说我该怎么办？",
                char: "assets/images/photo.png",
                voice: "assets/audio/7.mp3", 
                bg: "https://placehold.co/800x450/1a0b14/222?text=Zhongnanhai+Bedroom",
                shake: true,
                next: "scene_takaichi_choice_main"
            },

            // --- 高市早苗支线：关键选择 ---
            'scene_takaichi_choice_main': {
                type: "choice",
                options: [
                    { label: "[强硬回应] 操你妈倭狗，直接东风导弹洗地！", target: "route_takaichi_hard" },
                    { label: "[和平手段] 尝试通过外交途径化解风波", target: "route_takaichi_soft" }
                ]
            },

            // ------ 强硬线 (指令4: 重构[绝望]和[不甘]逻辑) ------
            'route_takaichi_hard': {
                speaker: "习主席",
                text: "好！说得对！我也早就看那群倭寇不爽了！传我命令，火箭军全体出动！",
                voice: "assets/audio/8.mp3", 
                next: "scene_takaichi_hard_war"
            },
            'scene_takaichi_hard_war': {
                speaker: "旁白",
                text: "你以为是一场闪电战，然而... 日本动漫里的EVA机甲、死亡笔记、电锯人居然都是真的！大日本帝国在21世纪再次以平推的方式占领了东北三省！！",
                next: "scene_takaichi_hard_war_2"
            },

            'scene_takaichi_hard_war_2': {
                speaker: "高市早苗",
                text: "从今天开始，满洲十四省的居民护照统一换成大日本帝国特别居住证！恭喜满洲人民重迎王师！でございます",
                next: "scene_takaichi_hard_war_3"
            },

            'scene_takaichi_hard_war_3': {
                speaker: "沈阳街头(旁白)",
                text: "(一片热闹)こっち街へ行け行け、街へ行けて。",
                next: "scene_takaichi_hard_choice"
            },
            
            // 指令4 修改部分开始:
            'scene_takaichi_hard_choice': { 
                type: "choice", 
                options: [ 
                    { label: "[绝望] 没办法了,只能下跪道歉了...", target: "scene_hard_despair" } 
                ] 
            },
            'scene_hard_despair': {
                speaker: "{name}",
                text: "这...这下真的完了吗...?难道就这样认输...",
                next: "scene_hard_unwilling_choice"
            },
            'scene_hard_unwilling_choice': { 
                type: "choice", 
                options: [ 
                    { label: "[不甘] 难道这就结束了吗！！", target: "scene_hard_defeat_video" } 
                ] 
            },
            // 指令4 修改部分结束

            // --- 隐藏支线 ---
            'scene_ajing_1': {
                speaker: "旁白",
                text: "就在万念俱灰之时，你突然想起了在肠粉店里认识的小偷阿晶。他自述仅凭一张表情包就把敌方论坛永封，也是个淡泊名利的战术大师！",
                bg: "https://placehold.co/800x450/000/333?text=Guangdong+Village",
                char: "",
                next: "scene_ajing_2"
            },
            'scene_ajing_2': {
                speaker: "旁白",
                text: "你连夜赶到广东某个城中村的老楼，咚咚咚砸着那破旧的铁门。",
                next: "scene_ajing_3"
            },
            'scene_ajing_3': {
                speaker: "小偷阿晶",
                text: "（门缝里传来声音）谁啊？大半夜的...",
                next: "scene_ajing_4"
            },
            'scene_ajing_4': {
                speaker: "{name}",
                text: "阿晶先生！国家危亡！习主席都准备穿和服签降书了!",
                next: "scene_ajing_5"
            },
            'scene_ajing_5': {
                speaker: "小偷阿晶",
                text: "……你说真的？习主席要投降？",
                next: "scene_ajing_6"
            },
            'scene_ajing_6': {
                speaker: "{name}",
                text: "阿晶先生，您是最后的希望！求您出山吧！",
                next: "scene_ajing_7"
            },
            'scene_ajing_7': {
                speaker: "小偷阿晶",
                text: "既然如此我就献出一计，你听好了",
                next: "scene_ajing_12"
            },
            'scene_ajing_12': {
                speaker: "{name}",
                text: "...这...？国家危急，也顾不得那么多了！阿晶先生，拜托您亲自部署！",
                next: "scene_yinmen_array"
            },
            'scene_yinmen_array': {
                speaker: "旁白",
                text: "一段时间后",
                next: "scene_yinmen_array_1"
            },
            // 魔法攻击
            'scene_yinmen_array_1': {
                speaker: "小偷阿晶（指挥现场）",
                text: "李强同志已经安排妥当，现在就等美日韩台联合舰队上钩，一旦他们进入台湾海峡，我们立刻动手！",
                next: "scene_yinmen_array_2"
            },
            'scene_yinmen_array_2': {
                speaker: "李强（技术支持）",
                text: "主席，根据小偷阿晶先生的建议，我们已经利用大数据锁定了所有滞日支的家属。只要一声令下，他们在国内的父母、妻子、儿女会在同一时间、同一地点被‘处理’。无人机投毒名单也已生成，精确到门牌号。",
                next: "scene_yinmen_array_3"
            },
            'scene_yinmen_array_3': {
                speaker: "习主席",
                text: "中华民族的败类.....死不足惜，美日韩台联军已逼近南海。尽快动手吧...让他们看看，什么叫真正的‘人民战争’。",
                voice: "assets/audio/9.mp3", 
                next: "scene_yinmen_array_4"
            },
            'scene_yinmen_array_4': {
                speaker: "小偷阿晶（发狂地狞笑）",
                text: "《掰阴噬界门阵》—— 用女性的阴穴、怨气、秽潮，撕开现实，让漢族的真正母亲 -- 伟大阴母(人类的器官无法念出她的真实名字)！！！降临！！！她自人类出现后就知道所有人类子宫里淌出来的血，所有肥臀压过的土地，她可以把整个太平洋舰队掀翻吞进子宫深渊，这群白皮猪们永世不得超生！",
                bgm: "assets/audio/mountains.mp3",
                next: "scene_yinmen_array_5"
            },

            'scene_yinmen_array_5': {
                speaker: "小偷阿晶",
                text: "号召全国1-30岁所有女性（处女优先级最高，处女阴气最纯、最毒），总计三亿两千万。抗拒者——全家暴毙,已经准备好无人机投毒名单）",
                next: "scene_yinmen_array_6"
            },

            'scene_yinmen_array_6': {
                speaker: "小偷阿晶",
                text: "所有目标女性全部紧急空运、高铁运、货轮运至东海沿岸。从辽宁到海南，四千五百公里的海岸线，被三亿两千万个女人的身体填满。她们的乳房高低起伏，像连绵的山丘；她们的肥臀压在沙滩上，像大地本身在喘息。处女的腿根还紧闭着，经产妇的阴户已经松软下垂，像被生活反复耕过的田。海水拍打着她们的大腿内侧，盐分混着汗，有些敏感的身体已经渗出了咸液。",
                next: "scene_yinmen_teshu01"
            },

            'scene_yinmen_teshu01': {
                speaker: "",
                text: "无数幼儿园到大学的学校大门被破开，穿着小裙子的幼女被武警抱上军车，父母被枪托砸倒 。临时征集的卡车一辆接一辆，引擎轰鸣，运向最近的海边。",
                next: "scene_yinmen_teshu02"
            },


            'scene_yinmen_teshu02': {
                speaker: "小女孩",
                text: "叔叔我们要去哪里呀..",
                next: "scene_yinmen_teshu03"
            },


            'scene_yinmen_teshu03': {
                speaker: "武警",
                text: "（面色平静）去救中国。",
                next: "scene_yinmen_array_7"
            },

            'scene_yinmen_array_7': {
                speaker: "小偷阿晶",
                text: "让她们吃下发情药利尿剂还有经血催发剂！统一姿势：全裸、M字开腿、双手掰开阴唇，面向大海。每一个阴蒂、每一寸阴唇、每一滴体液，都给我对准第一岛链。处女破膜的血必须第一时间混入秽潮。",
                next: "scene_yinmen_teshu04"
            },

            'scene_yinmen_teshu04': {
                speaker: "小偷阿晶（声音发颤，裤裆湿了）",
                text: "准备好！所有1-12岁处女跪趴翘臀，双手掰开菊穴！处子后庭最纯，最秽，最能取悦古神！让她们把肛门和阴道同时对准海面，快点！！",
                next: "scene_yinmen_array_8"
            },

            'scene_yinmen_array_8': {
                speaker: "",
                text: "各处子阵眼排成一个个巨型篆体“滅”字（卫星视角可见），中心在上海外滩外海，是一个巨大的“絶”字，一些体弱的阵基滴落出的经血将下方的礁石都染成了暗红色",
                next: "scene_yinmen_array_9"
            },

            'scene_yinmen_array_9': {
                speaker: "小偷阿晶（冷笑）",
                text: "只需等待联军舰队进入台湾海峡...我们的秽潮就越浓。他们越会以为那是普通的雾气和潮汐",
                next: "scene_yinmen_array_10"
            },

            'scene_yinmen_array_10': {
                speaker: "旁白",
                text: "荷枪实弹的解放军及特别征召的安徽河南老农民工在阵眼守护，死一般地寂静",
                next: "scene_yinmen_array_11"
            },

            'scene_yinmen_array_11': {
                speaker: "习近平🔈",
                text: "中华民族到了最危险的时刻——姐妹们，掰开发射！",
                bg: "",
                char: "assets/images/tatakai.jpg",
                shake: true,
                voice: "assets/audio/10.mp3", 
                next: "scene_yinmen_array_12"
            },

            'scene_yinmen_array_12': {
                speaker: "",
                text: "三亿女性同时高潮喷射（处女破膜的血+爱液+尿液+经血）混合成百米高的“秽潮海啸”。那潮水不是普通的液体，它带着怨气和古神的低语，覆盖了整个东海海面。海水被染成暗沉的紫红色，空气里弥漫着血腥、腥甜和某种无法描述的腐臭。",
                char: "",
                next: "scene_yinmen_array_13"
            },

            'scene_yinmen_array_13': {
                speaker: "美军少校",
                text: "长官！！我们联系不到其它舰队群了。电子设备全部失灵！是否集体撤退。中国大陆架就在前方，距离不到—",
                char: "",
                next: "scene_yinmen_array_14"
            },

            'scene_yinmen_array_14': {
                speaker: "联合舰队首长（眯眼观察）",
                text: "(颤抖)不...那不是陆地",
                char: "",
                next: "scene_yinmen_array_15"
            },

            'scene_yinmen_array_15': {
                speaker: "",
                text: "所有敌舰、敌机进入秽潮范围，瞬间被“阴秽腐蚀”，钢铁一经接触经血就瞬间生锈溶解，士兵们穿上最高级别的防护服也无法阻止被秽液渗透——皮肤起泡、溃烂，阳具从根部开始腐烂，像被无形的嘴咬住一样肿胀、爆裂。有人试图用水冲洗，却发现水本身也变成了秽潮的一部分。",
                char: "",
                next: "scene_yinmen_array_16"
            },

            'scene_yinmen_array_16': {
                speaker: "",
                text: "太平洋舰队士兵透过无人机、望远镜看到大陆海岸线那条“万里掰阴长城”，三亿个阴穴同时张开、收缩、喷射。幸存者描述：“它们就像是一个整体一样在呼吸。”",
                char: "",
                next: "scene_yinmen_array_17"
            },

            'scene_yinmen_array_17': {
                speaker: "",
                text: "所有男性士兵集体阴茎爆开→精神错乱→抓挠下体→跳海求死，海水里漂浮着无数肿胀、腐烂的肢体，有人还在水面挣扎时，下体已经变成一滩烂肉。",
                char: "",
                next: "scene_yinmen_array_18"
            },

            'scene_yinmen_array_18': {
                speaker: "",
                text: "女性士兵更惨，直接被怨气入侵，变成阵法的“新阵眼”，在舰上开始自发掰阴，成为新的传染源。有人哭着求人杀了自己，却无法控制自己的身体继续动作。",
                char: "",
                next: "scene_yinmen_array_19"
            },

            'scene_yinmen_array_19': {
                speaker: "小偷阿晶（带着期待）",
                text: "我们引起她的注意了！",
                char: "",
                next: "scene_yinmen_array_20"
            },

            'scene_yinmen_array_20': {
                speaker: "",
                text: "三百万处女破膜的鲜血+怨气撕裂现实，太平洋海底升起一个不可名状的“伟大阴门”——比人类历史还古老的黑色子宫古神，无数触手是子宫颈，无数眼睛是阴道壁，嘴巴是巨型阴裂。整个联军舰队（包括航母、核潜艇、护卫舰）被触手拖入阴门裂隙，钢铁被压扁、扭曲，最终消失在无尽的黑暗与湿润之中。永远消失。",
                char: "",
                next: "scene_yinmen_array_21"
            },

            'scene_yinmen_array_21': {
                speaker: "习主席",
                text: "....",
                char: "",
                next: "scene_yinmen_array_22"
            },

            'scene_yinmen_array_22': {
                speaker: "",
                text: "(纵是见多识广的习主席也难免惊出一身冷汗，那裂隙没有立刻合上，只是静静地、沉重地呼吸着，像一个刚刚分娩完的、巨大的、永远不会满足的母亲。)",
                char: "",
                bgm: "stop",
                next: "sscene_yinmen_array_23"
            },

            'sscene_yinmen_array_23': {
                speaker: "习近平",
                text: "（愣神片刻）{name}，我要求的你都准备好了吗",
                char: "",
                voice: "assets/audio/11.mp3", 
                next: "sscene_yinmen_array_24"
            },


            'sscene_yinmen_array_24': {
                speaker: "{name}",
                text: "总书记，所有做空共和国的滞日支的坐标均已定位",
                char: "",
                next: "sscene_ailunxigeer_array_25"
            },


            'sscene_ailunxigeer_array_25': {
                speaker: "小偷阿晶",
                text: "习主席，请您出手吧。",
                char: "",
                next: "sscene_ailunxigeer_array_26"
            },

            'sscene_ailunxigeer_array_26': {
                speaker: "",
                text: "你看见习主席上前一步，然后你的视野突然一黑，像被谁从后面拽住后脑勺往地底拖。",
                bg: "assets/images/black.png",
                char: "",
                next: "sscene_ailunxigeer_wow"
            },

            'sscene_ailunxigeer_wow': {
                speaker: "",
                text: "...........",
                bg: "assets/images/2333.png",
                char: "",
                next: "sscene_ailunxigeer_array_27"
            },

            'sscene_ailunxigeer_array_27': {
                speaker: "",
                text: "再睁眼，你站在一条发着白光的路上",
                bg: "assets/images/555.png",
                char: "",
                next: "sscene_ailunxigeer_array_28"
            },


            'sscene_ailunxigeer_array_28': {
                speaker: "",
                text: "抬头望去是高耸如山的习近平主席,对面跪着一片片望不到头的人。",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_29"
            },


            'sscene_ailunxigeer_array_29': {
                speaker: "",
                text: "整个坐标空间安静得能听见自己的心跳。所有光之路都指向习主席",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_30"
            },


            'sscene_ailunxigeer_array_30': {
                speaker: "所有人（同时，声音却发不出来）",
                text: "（喉咙像被水泥封死，只能听见自己脑子里的尖叫）",
                bg: "assets/images/45454.png",
                char: "",
                next: "sscene_ailunxigeer_array_31"
            },


            'sscene_ailunxigeer_array_31': {
                speaker: "",
                text: "那尊巨型光影终于把视线压了下来。",
                bg: "assets/images/45454.png",
                bgEffect: "lean-zoom",
                char: "",
                next: "sscene_ailunxigeer_array_32"
            },


            'sscene_ailunxigeer_array_32': {
                speaker: "习主席",
                text: "「你们曾经是我的一部分。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/12.mp3", 
                next: "sscene_ailunxigeer_array_33"
            },


            'sscene_ailunxigeer_array_33': {
                speaker: "习主席",
                text: "「你们背叛了血脉。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/13.mp3", 
                next: "sscene_ailunxigeer_array_34"
            },

            'sscene_ailunxigeer_array_34': {
                speaker: "习主席",
                text: "「现在，我要收回。」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/14.mp3", 
                next: "sscene_ailunxigeer_array_35"
            },

            'sscene_ailunxigeer_array_35': {
                speaker: "习主席",
                text: "「从最近的高楼，头朝下，跳下去，不跳死全家」",
                bg: "assets/images/45454.png",
                char: "",
                voice: "assets/audio/15.mp3", 
                shake: true,
                next: "sscene_ailunxigeer_array_36"
            },

            'sscene_ailunxigeer_array_36': {
                speaker: "",
                text: "(所有人同时被踢出坐标)",
                bg: "assets/images/black.png",
                char: "",
                next: "sscene_ailunxigeer_array_37"
            },

            'sscene_ailunxigeer_array_37': {
                speaker: "",
                text: "当天，仅仅是东京一座城市，恶臭血污便蔓延所有街头，血肉砸在柏油路上的声音，像不停在下雨。",
                char: "",
                next: "sscene_ailunxigeer_array_38"
            },

            'sscene_ailunxigeer_array_38': {
                speaker: "东京原住民",
                text: "哪儿的楼顶都能看见聚集的支那人.....还能听见他们的忏悔和咒骂声，接着就都跟中邪似的往下跳，有的人跳之前还朝这边喊了句什么，话没说完就没了。",
                char: "",
                next: "sscene_ailunxigeer_array_39"
            },

            'sscene_ailunxigeer_array_39': {
                speaker: "小偷阿晶（颤音）",
                char: "",
                text: "当血肉开始降解....就可以刺激沉睡在富士山的地底恶龙",
                next: "sscene_ailunxigeer_array_40"
            },

            'sscene_ailunxigeer_array_40': {
                speaker: "小偷阿晶（瞳孔放大，声音亢奋）",
                char: "",
                text: "最后由习主席在坐标中驱使同化的地底恶龙，地底魔龙摧毁日本列岛，让高市早苗提头求饶！",
                next: "sscene_ailunxigeer_array_41"
            },

            'sscene_ailunxigeer_array_41': {
                speaker: "",
                text: "(地底魔龙在东京湾上空盘旋)",
                char: "",
                next: "sscene_ailunxigeer_array_42"
            },

            'sscene_ailunxigeer_array_42': {
                speaker: "",
                text: "(伟大阴母轻哼着沉闷沙哑的曲调，似乎在满足地、缓慢地呼吸。)",
                char: "",
                next: "sscene_ailunxigeer_array_43"
            },

            'sscene_ailunxigeer_array_43': {
                speaker: "小偷阿晶",
                text: "习主席，我们赢了。",
                char: "",
                next: "scene_ajing_victory_video"
            },

            // 指令3: 添加缺失的视频结局场景
            'scene_ajing_victory_video': {
                type: "video_ending",
                video: "assets/videos/xi win.mp4",
                audio: URL_AUDIO_JAPAN_DEFEAT,
                next: "scene_post_victory_bridge"
            },
            'scene_post_victory_bridge': {
                speaker: "习主席",
                text: "呵呵呵！汉族这一次真的崛起了...可是消耗了太多国运，我现在感觉身体被掏空...{name} 扶我回去休息。",
                voice: "assets/audio/forget1.mp3", 
                next: "scene_complaint_intro"
            },

            // 强硬失败
            'scene_hard_defeat_video': {
                type: "video_ending",
                video: "assets/videos/xi lose.mp4",
                audio: URL_AUDIO_CHINA_DEFEAT, 
                next: "scene_post_defeat_bridge"
            },
            'scene_post_defeat_bridge': {
                speaker: "习主席",
                text: "奇耻大辱... 奇耻大辱啊！虽然丢了东北，但好在保住了皇位... 算了，回去工作吧。",
                voice: "assets/audio/forget2.mp3", 
                next: "scene_complaint_intro"
            },

            // ------ 谈判线 (软弱) ------
            'route_takaichi_soft': {
                speaker: "习主席",
                text: "嗯... 打打杀杀确实不好，毕竟我们是礼仪之邦。那就派你去谈判吧。",
                voice: "assets/audio/forget3.mp3", 
                next: "scene_takaichi_soft_choice"
            },
            'scene_takaichi_soft_choice': {
                type: "choice",
                options: [
                    { label: "[强硬谈判] 谴责日本，煽动民族情绪", target: "route_soft_fail" },
                    { label: "[文科救国] 用文采和人格魅力征服她", target: "route_soft_success" }
                ]
            },
            'route_soft_fail': {
                speaker: "",
                text: "谈判破裂。经过媒体煽动，支那人见到洋人就杀，英文日文的店铺直接砸烧。外企跑路，受到严重制裁，断网断电...",
                next: "route_soft_fail_1"
            },
            'route_soft_fail_1': {
                speaker: "",
                text: "三个月后，习主席终于肯跟外界联系，整个中国大陆已是狼藉一片",
                next: "scene_soft_defeat_video"
            },
            // 指令3: 添加缺失的视频结局场景
            'scene_soft_defeat_video': {
                type: "video_ending",
                video: "assets/videos/xi lose.mp4", 
                audio: URL_AUDIO_CHINA_DEFEAT, 
                next: "scene_complaint_intro"
            },

            // 文科生救国 (指令6: 更新视频链接)
            'route_soft_success': {
                speaker: "旁白",
                text: "你拿出了作为文科生亲自编写的小本本递给习主席。习主席在演讲台上念出了那些充满哲理与力量的文字...",
                next: "scene_soft_success_video"
            },


            'scene_soft_success_video': {
                type: "video_ending",
                video: "assets/videos/xi place.mp4", // 修正为指令要求的视频
                audio: null, // 指令要求 audio 为 null
                next: "end_good_pink"
            },

            'test000': {
                speaker: "",
                text: "(end_good)",
                next: "end_good_pink"
            },

            // --- 回归主线：抱怨 (伏笔回收) ---
            'scene_complaint_intro': {
                speaker: "习主席 ",
                text: "呼... 真是漫长的一天啊。当主席真的很累，{name}，你说对吧？",
                char: "assets/images/photo.png",
                voice: "assets/audio/16.mp3", 
                next: "scene_complaint_1"
            },
            'scene_complaint_1': {
                speaker: "习主席 ",
                text: "唉... 工资只有8000块，每天还要被穷傻逼支那猪翻墙瞎骂，男人累",
                voice: "assets/audio/17.mp3", 
                next: "scene_yumenglong_start"
            },

            // --- 于朦胧支线 (检查阿晶Flag) ---
            'scene_yumenglong_start': {
                speaker: "{name}",
                text: "那个... 习主席，听说您最近牵扯进了一个叫「于朦胧」的事件？",
                next: "scene_yumenglong_xi_reply"
            },
            'scene_yumenglong_xi_reply': {
                speaker: "习主席 ",
                text: "不关包包的事哦！都是谣言！都是境外势力！",
                voice: "assets/audio/18.mp3", 
                shake: true,
                next: "scene_yumenglong_complaint"
            },
            'scene_yumenglong_complaint': {
                speaker: "习主席 ",
                text: "最近有个叫「小偷阿晶」的烦人网友，经常因为这件事给我打骚扰电话，真是气死我了！",
                voice: "assets/audio/19.mp3", 
                next: "scene_yumenglong_complaint_2"
            },
            'scene_yumenglong_complaint_2': {
                speaker: "习主席 ",
                text: "气死我了！要是让我抓到他，我非得让他好看！💢",
                voice: "assets/audio/20.mp3", 
                next: "scene_yumenglong_slip"
            },
            'scene_yumenglong_slip': {
                speaker: "习主席 ",
                text: "再说了，我根本没有下令去害于朦胧... 我只是随口跟国安说了一句“让他消失”，谁知道他们... 呃！🙊",
                voice: "assets/audio/21.mp3", 
                shake: true,
                next: "scene_yumenglong_choice"
            },
            'scene_yumenglong_choice': {
                type: "choice",
                options: [
                    { label: "1. 习主席万岁！反贼真讨厌！谣言终止！", target: "route_sycophant" },
                    { label: "2. (发现漏洞) 习猪头受死！我要给于朦胧偿命！", target: "route_rebel" }
                ]
            },
            'route_sycophant': {
                speaker: "习主席 ",
                text: "呼... 看来你很懂事嘛。误会解开了，那我们就来说点正事吧",
                voice: "assets/audio/22.mp3", 
                next: "scene_maid_reveal"
            },
            'route_rebel': {
                speaker: "旁白",
                text: "你怒吼着冲向了主席，但是你作为一个长期家里蹲，动作太慢了...",
                next: "route_rebel_2"
            },
            'route_rebel_2': {
                speaker: "旁白",
                text: "中南海保镖破门而入，还没等你反应过来，就被按在地上摩擦。",
                next: "end_bad_cambodia"
            },

            // --- K签证 & 结局 ---
            'scene_maid_reveal': {
                speaker: "习主席 ",
                text: "我将颁布「K签」引入国外优质男性来解决我日益增长的需求。",
                voice: "assets/audio/23.mp3", 
                next: "scene_choice_final"
            },
            'scene_choice_final': {
                type: "choice",
                options: [
                    { label: "A. 坚决拥护！我愿用一生守护主席！", target: "route_good" },
                    { label: "B. 【道具】使用跳蛋，让习主席在全国人民面前读错字出丑", target: "route_bad_xi" }
                ]
            },
            // HE
            'route_good': {
                speaker: "习主席 ",
                text: "诶？你... 你说真的吗？既然这样，那我就允许你加入「人类命运共同体」的伟大计划吧！",
                voice: "assets/audio/24.mp3", 
                next: "end_good"
            },
            // BE1
            'route_bad_xi': {
                speaker: "习主席（讲话）",
                text: "我宣布！为了促进穷傻逼支猪生育，K签证宜早不宜迟，试行鲶鱼效.....呃！",
                bg: "assets/images/use0001.jpg",
                char: "",
                voice: "assets/audio/25.mp3", 
                shake: true,
                next: "route_bad_xi_1"
            },
            'route_bad_xi_1': {
                speaker: "跳蛋遥控器 ",
                text: "习主席的身体微微一颤，脸上闪过一丝不易察觉的红晕。他清了清嗓子，试图保持镇定，但声音听起来有些不太自然",
                bg: "assets/images/use0002.jpg",
                char: "",
                shake: true,
                next: "route_bad_xi_2"
            },

            'route_bad_xi_2': {
                speaker: "跳蛋遥控器 ",
                text: "遥控器启动，习主席的表情瞬间僵硬，讲话开始结巴，开始读错字，引起现场一片困惑和低语。他试图保持镇定，但无意间的粗喘和裤裆的湿渍再难掩饰他的难堪",
                bg: "assets/images/use0003.jpg",
                char: "",
                shake: true,
                next: "route_bad_xi_3"
            },

            'route_bad_xi_3': {
                speaker: "习主席 ",
                text: "{name}，你怎么把它带出...？不、不要按那个——呜哇！！！⚡⚡ う阔え地......终身难ふ....啊啊啊！",
                voice: "assets/audio/26.mp3", 
                shake: true,
                next: "end_bad_xi"
            },
        };
