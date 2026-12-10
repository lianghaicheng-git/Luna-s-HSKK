/* 自编中越学习内容；独立于大纲词库。 */
(() => {
  const words = Object.fromEntries(`爱|爱家人；爱运动|我爱听音乐。|Wǒ ài tīng yīnyuè.|Tôi thích nghe nhạc.
在|在家；在学校|我在家看书。|Wǒ zài jiā kàn shū.|Tôi đọc sách ở nhà.
再|再说；再见|请你再说一遍。|Qǐng nǐ zài shuō yí biàn.|Bạn vui lòng nói lại một lần nữa.
学习|学习中文；努力学习|我每天学习中文。|Wǒ měitiān xuéxí Zhōngwén.|Tôi học tiếng Trung mỗi ngày.
今天|今天早上；今天下午|今天下午有课。|Jīntiān xiàwǔ yǒu kè.|Chiều nay có tiết học.
喜欢|喜欢唱歌；很喜欢|她喜欢喝茶。|Tā xǐhuan hē chá.|Cô ấy thích uống trà.
老师|中文老师；请教老师|王老师教我们中文。|Wáng lǎoshī jiāo wǒmen Zhōngwén.|Thầy Vương dạy chúng tôi tiếng Trung.
朋友|交朋友；好朋友|他是我的好朋友。|Tā shì wǒ de hǎo péngyou.|Anh ấy là bạn thân của tôi.
认识|认识朋友；互相认识|我认识她的哥哥。|Wǒ rènshi tā de gēge.|Tôi quen anh trai của cô ấy.
已经|已经到了；已经完成|我已经到家了。|Wǒ yǐjīng dào jiā le.|Tôi đã về đến nhà rồi.
机场|到机场；国际机场|他坐地铁去机场。|Tā zuò dìtiě qù jīchǎng.|Anh ấy đi tàu điện ngầm đến sân bay.
因为|因为下雨；因为太忙|因为下雨，我们没去。|Yīnwèi xiàyǔ, wǒmen méi qù.|Vì trời mưa nên chúng tôi không đi.
帮忙|请人帮忙；过来帮忙|谢谢你过来帮忙。|Xièxie nǐ guòlai bāngmáng.|Cảm ơn bạn đã đến giúp.
准备|准备考试；做好准备|你准备好了吗？|Nǐ zhǔnbèi hǎo le ma?|Bạn chuẩn bị xong chưa?
检查|检查作业；检查身体|请检查一下答案。|Qǐng jiǎnchá yíxià dá’àn.|Vui lòng kiểm tra lại đáp án.
解决|解决问题；解决困难|我们一起解决这个问题。|Wǒmen yìqǐ jiějué zhège wèntí.|Chúng ta cùng giải quyết vấn đề này.
提高|提高水平；提高效率|多听能提高听力。|Duō tīng néng tígāo tīnglì.|Nghe nhiều có thể nâng cao khả năng nghe.
影响|影响健康；受到影响|噪声会影响睡眠。|Zàoshēng huì yǐngxiǎng shuìmián.|Tiếng ồn ảnh hưởng đến giấc ngủ.
坚持|坚持练习；坚持到底|她坚持每天跑步。|Tā jiānchí měitiān pǎobù.|Cô ấy kiên trì chạy bộ mỗi ngày.
适应|适应环境；适应变化|我正在适应新的环境。|Wǒ zhèngzài shìyìng xīn de huánjìng.|Tôi đang thích nghi với môi trường mới.
经验|积累经验；工作经验|她有丰富的工作经验。|Tā yǒu fēngfù de gōngzuò jīngyàn.|Cô ấy có nhiều kinh nghiệm làm việc.
误会|产生误会；消除误会|沟通可以消除误会。|Gōutōng kěyǐ xiāochú wùhuì.|Trao đổi có thể xóa bỏ hiểu lầm.
普及|普及知识；逐渐普及|这本书是为了普及科学知识。|Zhè běn shū shì wèile pǔjí kēxué zhīshi.|Cuốn sách này nhằm phổ biến kiến thức khoa học.
制定|制定计划；制定规则|团队制定了新的计划。|Tuánduì zhìdìng le xīn de jìhuà.|Nhóm đã lập một kế hoạch mới.
志愿|填报志愿；志愿服务|她周末参加志愿服务。|Tā zhōumò cānjiā zhìyuàn fúwù.|Cuối tuần cô ấy tham gia hoạt động tình nguyện.
论证|严密论证；论证过程|这篇文章的论证很严密。|Zhè piān wénzhāng de lùnzhèng hěn yánmì.|Lập luận của bài viết này rất chặt chẽ.
权衡|权衡利弊；仔细权衡|他权衡利弊后才决定。|Tā quánhéng lìbì hòu cái juédìng.|Anh ấy chỉ quyết định sau khi cân nhắc lợi hại.
一举两得|一举两得的办法|骑车上班，一举两得。|Qí chē shàngbān, yìjǔ liǎngdé.|Đi làm bằng xe đạp, một công đôi việc.
有条不紊|有条不紊地推进|活动有条不紊地进行。|Huódòng yǒutiáobùwěn de jìnxíng.|Hoạt động diễn ra đâu ra đấy.
因地制宜|因地制宜地设计；因地制宜的方案|种植作物要因地制宜。|Zhòngzhí zuòwù yào yīndìzhìyí.|Trồng trọt phải phù hợp với điều kiện từng nơi.
一目了然|图示一目了然|这张图让人一目了然。|Zhè zhāng tú ràng rén yímùliǎorán.|Nhìn sơ đồ này là hiểu ngay.
循序渐进|循序渐进地学习|练口语要循序渐进。|Liàn kǒuyǔ yào xúnxùjiànjìn.|Luyện nói cần tiến dần từng bước.
相辅相成|两者相辅相成|阅读和写作相辅相成。|Yuèdú hé xiězuò xiāngfǔxiāngchéng.|Đọc và viết bổ trợ lẫn nhau.
不言而喻|意义不言而喻|团队合作的重要性不言而喻。|Tuánduì hézuò de zhòngyàoxìng bùyán’éryù.|Tầm quan trọng của làm việc nhóm là điều hiển nhiên.
兼顾|兼顾工作和学习；兼顾双方|她要兼顾学习和工作。|Tā yào jiāngù xuéxí hé gōngzuò.|Cô ấy phải lo cả việc học lẫn công việc.
斟酌|反复斟酌；斟酌用词|这一句还要仔细斟酌。|Zhè yí jù hái yào zǐxì zhēnzhuó.|Câu này còn cần cân nhắc kỹ.
可行|可行方案；切实可行|我们需要一个可行的方案。|Wǒmen xūyào yí ge kěxíng de fāng’àn.|Chúng ta cần một phương án khả thi.
宇宙|探索宇宙；浩瀚的宇宙|人类一直在探索宇宙。|Rénlèi yìzhí zài tànsuǒ yǔzhòu.|Loài người vẫn luôn khám phá vũ trụ.
安抚|安抚情绪；安抚孩子|她轻声安抚哭泣的孩子。|Tā qīngshēng ānfǔ kūqì de háizi.|Cô ấy nhẹ giọng dỗ đứa trẻ đang khóc.
犹豫不决|为此犹豫不决|面对两个选择，他犹豫不决。|Miànduì liǎng ge xuǎnzé, tā yóuyùbùjué.|Trước hai lựa chọn, anh ấy do dự mãi không quyết.
有的放矢|有的放矢地练习|先找出问题，练习才能有的放矢。|Xiān zhǎochū wèntí, liànxí cáinéng yǒudìfàngshǐ.|Phải tìm ra vấn đề trước thì luyện tập mới đúng trọng tâm.
引人入胜|情节引人入胜|小说开头就引人入胜。|Xiǎoshuō kāitóu jiù yǐnrénrùshèng.|Cuốn tiểu thuyết lôi cuốn ngay từ phần mở đầu.
心甘情愿|心甘情愿地付出|他心甘情愿地留下帮忙。|Tā xīngānqíngyuàn de liúxià bāngmáng.|Anh ấy tự nguyện ở lại giúp đỡ.
言简意赅|表达言简意赅|这份说明言简意赅。|Zhè fèn shuōmíng yánjiǎnyìgāi.|Bản hướng dẫn này ngắn gọn mà đầy đủ ý.
得不偿失|结果得不偿失|为了省时间而忽略检查，可能得不偿失。|Wèile shěng shíjiān ér hūlüè jiǎnchá, kěnéng débùchángshī.|Bỏ qua khâu kiểm tra để tiết kiệm thời gian có thể lợi bất cập hại.
事半功倍|做到事半功倍|找对方法，就能事半功倍。|Zhǎoduì fāngfǎ, jiù néng shìbàngōngbèi.|Tìm đúng phương pháp thì công sức bỏ ra ít mà hiệu quả lại cao.`.split('\n').map(line => {const [w, phrases, zh, p, vi] = line.split('|'); return [w,{phrases:phrases.split('；'),zh,p,vi}];}));
  const contrasts = [
    ['在','再','「在」表示位置或动作正在发生；「再」表示下一次或重复。','在 chỉ vị trí hoặc hành động đang diễn ra; 再 chỉ lần sau hoặc sự lặp lại.'],
    ['做','作','「做」常用于做饭、做作业；「作」常见于创作、作出判断。','做 thường chỉ việc làm cụ thể; 作 thường gặp trong 创作, 作出判断.'],
    ['制定','制订','均可用于计划；「制定」侧重确定规则、政策等，「制订」侧重拟订。','Cả hai có thể dùng với kế hoạch; 制定 nhấn mạnh xác lập, 制订 nhấn mạnh soạn thảo.'],
    ['意向','意象','「意向」是打算；「意象」是文学作品中寄托情感的形象。','意向 là ý định; 意象 là hình ảnh mang ý nghĩa hoặc cảm xúc trong văn học.'],
    ['效力','效率','「效力」指作用或效用，也可指为某方服务；「效率」指投入和产出的比率。','效力 là hiệu lực hoặc phục vụ; 效率 là hiệu suất.'],
    ['权衡','权利','「权衡」是比较利弊；「权利」是依法或依约享有的权益。','权衡 là cân nhắc lợi hại; 权利 là quyền được hưởng.'],
    ['休养','修养','「休养」指休息调养；「修养」指个人的涵养或通过学习获得的素养。','休养 là nghỉ ngơi, dưỡng sức; 修养 là sự tu dưỡng hoặc phẩm chất.'],
    ['泄漏','泄露','气体、液体通常说「泄漏」；秘密、消息通常说「泄露」。','泄漏 thường là rò rỉ khí/chất lỏng; 泄露 thường là tiết lộ thông tin.'],
    ['振动','震动','「振动」常指物体往复运动；「震动」还可指受消息冲击、内心震撼。','振动 thường chỉ dao động; 震动 còn chỉ sự chấn động về tinh thần.'],
    ['一举两得','事半功倍','「一举两得」强调同一行动的两种收益；「事半功倍」强调投入少、收效大。','一举两得 nhấn mạnh hai lợi ích; 事半功倍 nhấn mạnh ít công, hiệu quả cao.']
  ];
  const grammar = `1|是字句|主语 + 是 + 名词|用来说明身份或类别；形容词一般不直接接在「是」后。|Dùng để giới thiệu danh tính hoặc phân loại; thường không đặt tính từ trực tiếp sau 是.|她是我的老师。|Tā shì wǒ de lǎoshī.|Cô ấy là giáo viên của tôi.|他____我的朋友。|是|在|有
1|吗问句|陈述句 + 吗？|把「吗」放在句尾，询问是或不是。|Đặt 吗 cuối câu để hỏi có hay không.|你喜欢喝茶吗？|Nǐ xǐhuan hē chá ma?|Bạn thích uống trà không?|你明天去学校____？|吗|的|很
2|正在……呢|主语 + 正在 + 动词 +（呢）|表示动作正在进行。|Diễn tả hành động đang diễn ra.|她正在看书呢。|Tā zhèngzài kàn shū ne.|Cô ấy đang đọc sách.|别打电话，他____开会呢。|正在|从来|已经
2|比字句|A + 比 + B + 形容词|比较两者；常说「比我高」，不说「比我很高」。|So sánh hai đối tượng; nói 比我高, không nói 比我很高.|今天比昨天冷。|Jīntiān bǐ zuótiān lěng.|Hôm nay lạnh hơn hôm qua.|这件衣服____那件贵。|比|把|被
3|把字句|主语 + 把 + 宾语 + 动词 + 结果/位置|突出对已知事物的处理及其结果。|Nhấn mạnh cách xử lý một đối tượng đã biết và kết quả.|请把书放在桌上。|Qǐng bǎ shū fàng zài zhuō shàng.|Hãy đặt sách lên bàn.|请____门关上。|把|比|从
3|一边……一边……|主语 + 一边 + 动作一 + 一边 + 动作二|表示两个动作同时进行。|Diễn tả hai hành động diễn ra đồng thời.|她一边听歌，一边做饭。|Tā yìbiān tīng gē, yìbiān zuò fàn.|Cô ấy vừa nghe nhạc vừa nấu ăn.|她一边走路，____听音乐。|一边|尽管|一旦
4|虽然……但是……|虽然 + 情况 A，但是 + 情况 B|后半句与前半句引起的预期相反。|Vế sau trái với điều người nghe có thể dự đoán từ vế trước.|虽然下雨，但是比赛照常举行。|Suīrán xiàyǔ, dànshì bǐsài zhàocháng jǔxíng.|Tuy trời mưa nhưng trận đấu vẫn diễn ra như thường.|虽然任务很难，____大家没有放弃。|但是|因此|比如
4|不仅……还……|不仅 + A，还 + B|在前一层意思上进一步补充。|Bổ sung thêm một ý theo quan hệ tăng tiến.|这里不仅安静，还很方便。|Zhèlǐ bùjǐn ānjìng, hái hěn fāngbiàn.|Nơi này không chỉ yên tĩnh mà còn rất tiện lợi.|这本书不仅有课文，____有练习。|还|才|却
5|与其……不如……|与其 + 方案 A，不如 + 方案 B|对比两种选择，强调 B 更合适。|So sánh hai lựa chọn và cho rằng B thích hợp hơn.|与其抱怨，不如想办法。|Yǔqí bàoyuàn, bùrú xiǎng bànfǎ.|Thay vì phàn nàn, chi bằng nghĩ cách.|与其一直等，____主动联系。|不如|无论|以免
5|即使……也……|即使 + 假设条件，也 + 结果|即便条件成立，结果也不变。|Dù giả thiết xảy ra thì kết quả cũng không thay đổi.|即使有困难，我们也会坚持。|Jíshǐ yǒu kùnnan, wǒmen yě huì jiānchí.|Dù gặp khó khăn, chúng tôi vẫn kiên trì.|即使没拿到第一名，她____不会后悔。|也|才|就
6|除非……否则……|除非 + 条件，否则 + 结果|没有前项条件，就会出现后项结果。|Nếu không đáp ứng điều kiện ở vế trước thì sẽ xảy ra kết quả ở vế sau.|除非你提前预约，否则没法参观。|Chúfēi nǐ tíqián yùyuē, fǒuzé méi fǎ cānguān.|Trừ khi đặt lịch trước, nếu không bạn không thể tham quan.|除非确认了时间，____先不要订票。|否则|此外|反之
6|之所以……是因为……|之所以 + 结果，是因为 + 原因|先说结果，再强调原因。|Nêu kết quả trước, sau đó nhấn mạnh nguyên nhân.|我们之所以迟到，是因为路上堵车。|Wǒmen zhīsuǒyǐ chídào, shì yīnwèi lùshang dǔchē.|Chúng tôi đến muộn là vì đường tắc.|活动之所以取消，____场地临时关闭了。|是因为|以便|更何况
7|以免|行为 + 以免 + 不利结果|说明采取某项行动是为了避免坏结果。|Nêu hành động được thực hiện để tránh kết quả không mong muốn.|请提前出发，以免错过火车。|Qǐng tíqián chūfā, yǐmiǎn cuòguò huǒchē.|Hãy đi sớm để khỏi lỡ tàu.|请保留原件，____需要核对时找不到。|以免|以致|况且
7|有鉴于此|上文理由 + 有鉴于此 + 决策或行动|书面用语，根据前述情况提出后续做法。|Căn cứ vào tình hình đã nêu để đưa ra cách xử lý tiếp theo, thường dùng trong văn viết.|旧流程效率较低，有鉴于此，我们决定简化手续。|Jiù liúchéng xiàolǜ jiào dī, yǒujiànyúcǐ, wǒmen juédìng jiǎnhuà shǒuxù.|Quy trình cũ kém hiệu quả; vì vậy, chúng tôi quyết định đơn giản hóa thủ tục.|试点反馈良好，____，团队决定扩大试验。|有鉴于此|总而言之|不妨
8|固然……但……|A 固然 + 判断，但 + 转折|先承认 A 有道理，再突出更重要的另一面。|Thừa nhận A có lý rồi nhấn mạnh một khía cạnh khác.|速度固然重要，但质量更关键。|Sùdù gùrán zhòngyào, dàn zhìliàng gèng guānjiàn.|Tốc độ dĩ nhiên quan trọng, nhưng chất lượng còn then chốt hơn.|成本____需要考虑，但不能只看成本。|固然|未免|何尝
8|尚且……何况……|A 尚且 + 判断，何况 + B|从较不可能成立的一项推及更容易成立的一项。|Lấy trường hợp ít có khả năng hơn để suy ra trường hợp rõ ràng hơn.|老手尚且会出错，何况新手。|Lǎoshǒu shàngqiě huì chūcuò, hékuàng xīnshǒu.|Người có kinh nghiệm còn mắc lỗi, huống chi người mới.|短途步行尚且不易，____要负重爬山。|何况|即便|与其
9|不无|不无 + 道理/可能/遗憾|委婉肯定某种道理或一定程度的感觉。|Cách khẳng định uyển chuyển rằng một điều có lý, có thể xảy ra hoặc có phần đáng tiếc.|他的提醒不无道理。|Tā de tíxǐng bùwú dàolǐ.|Lời nhắc của anh ấy không phải là không có lý.|这项尝试没有完全成功，____遗憾。|不无|不曾|无需
9|与其说……不如说……|与其说 + 表述 A，不如说 + 表述 B|修正定性：B 比 A 更准确，不是比较行动方案。|Điều chỉnh cách định tính: cách diễn đạt B chính xác hơn A.|与其说这是失败，不如说它是一次试验。|Yǔqí shuō zhè shì shībài, bùrú shuō tā shì yí cì shìyàn.|Thay vì gọi đây là thất bại, đúng hơn nên gọi nó là một lần thử nghiệm.|与其说他反对变化，____他是在提醒大家留意风险。|不如说|以至于|也就是说`.split('\n').map((line,i) => {const [level,title,pattern,zh,vi,ex,p,translation,prompt,answer,a,b] = line.split('|'); return {id:i+1,level,title,pattern,zh,vi,ex,p,translation,prompt,answer,options:[answer,a,b]};});
  const passages = `1|listen|我叫小明。我今天上午去学校，下午去商店。|小明上午去哪儿？|学校|商店|医院|他说「上午去学校」。|小明下午去哪儿？|商店|学校|车站|「下午去商店」说明去商店的时间。
1|read|王丽家有三个人。爸爸是医生，妈妈是老师。王丽是学生。|王丽家有几个人？|三个|两个|四个|第一句直接说「三个人」。|王丽的妈妈做什么工作？|老师|医生|学生|「妈妈是老师」。
2|listen|今天下雨，我们不去公园了。下午三点，我们在李老师家见面，一起看电影。|为什么不去公园？|下雨了|老师很忙|店关门了|开头说今天下雨。|他们几点见面？|下午三点|上午三点|下午五点|注意「下午三点」。
2|read|图书馆周一关门，周二到周日每天九点开门。想借书的人要带学生证。|星期一能去图书馆借书吗？|不能，图书馆关门|能，九点开门|能，要先打电话|第一句明确说周一关门。|借书要带什么？|学生证|车票|照片|最后一句说明要带学生证。
3|listen|我们原来约好七点吃饭，可是我下班后还要去取快递。你能不能把座位改到七点半？餐厅不用换。|说话人想改什么？|吃饭时间|餐厅地址|菜的种类|原定七点，想改到七点半。|他下班后要先做什么？|取快递|去超市|去接朋友|原文说「还要去取快递」。
3|read|小林每天骑车上班，路上需要半小时。下雨的时候，他改坐地铁，虽然多花十分钟，但不用担心衣服淋湿。|平时小林怎样上班？|骑车|坐地铁|走路|首句说明平时骑车。|下雨时为什么改坐地铁？|不怕衣服淋湿|能节省十分钟|地铁不收费|「但不用担心衣服淋湿」给出原因。
4|listen|这次露营的集合地点不变，仍在学校东门。气温可能比预报低，请大家多带一件外套。晚上没有热水供应，建议带一个保温杯。|哪件事没有变化？|集合地点|天气预报|热水供应|「地点不变，仍在学校东门」。|为什么建议带保温杯？|晚上没有热水|早上要做运动|外套容易弄湿|最后一句把建议和热水供应连在一起。
4|read|以前小陈总在考试前一天集中复习，结果第二天容易忘。现在她把内容分成若干组，每天复习一组，遇到不会的词还会单独记下来。|小陈主要改变了什么？|复习的安排|上课地点|考试科目|由集中复习改为每天分组复习。|她怎么处理不会的词？|单独记下来|留到考完再看|全部删掉|最后一句直接给出做法。
5|listen|我们原以为顾客更在意价格，但问卷显示，维修是否方便影响了更多人的选择。所以新产品发布后，我们会先增加维修网点，再考虑调整价格。|调查发现什么更影响选择？|维修便利程度|包装颜色|广告数量|「维修是否方便影响了更多人的选择」。|公司准备先做什么？|增加维修网点|下调所有价格|暂停发布|注意「先……再……」的顺序。
5|read|社区把一间闲置房改为共享书屋。最初，管理者希望居民把书都捐出来，但居民更愿意交换。于是书屋增加了交换架，并把每本书的状态记在借阅卡上。|书屋为何增加交换架？|居民更愿意交换|捐来的书太多|房间面积扩大|改动是为了顺应居民的偏好。|借阅卡有什么用途？|记录图书状态|替代门票|统计房间大小|末句说明借阅卡的用途。
6|listen|为了缓解办事大厅拥挤，馆方试行了分时预约。上午人数确实减少了，可不少老年人不会用手机预约。下个月，馆方将保留预约制度，同时加设现场登记窗口。|试行有什么效果？|上午人数减少|各时段人数增加|办理完全取消|「确实」引出已观察到的效果。|增加现场窗口是为了什么？|照顾不便使用手机的人|取消线上预约|减少打印费用|后续措施对应老年人不会手机预约的问题。
6|read|有些企业把员工参加培训的时长作为唯一指标。观察发现，培训时间越长，并不一定意味着工作能力提高。与其只统计时长，不如设置真实任务，看看学员能否用所学知识解决问题。|作者质疑什么？|只靠时长评价培训效果|使用真实任务考核|培训需要时间|关键词是「唯一指标」与「并不一定」。|作者更赞成怎样评价？|观察能否用所学解决问题|只记录签到次数|延长所有课程|末句说明以真实任务检验应用能力。
7|listen|某图书馆曾把闭馆时间推迟两小时，但实际来访人数增加并不明显。调查发现，许多上班族缺的不是晚上可用的时间，而是想读的书经常借不到。图书馆决定先增加热门书的副本，并保留延时服务一个月，再评估效果。|调查发现真正的障碍是什么？|热门书常借不到|下班族没有晚间空闲|续借费用过高|「不是……而是……」揭示主要障碍。|最后采取什么做法？|补充热书并继续观察|立刻取消延时|只增加开放时间|两项措施并行，随后再评估。
7|read|为了降低暑期能耗，一所学校尝试在走廊增加遮阳板。新措施使楼道降温明显，但一些教室采光不足。研究人员建议保留试点，按教室朝向调整板的角度，而不是在全校统一安装。|方案出现了什么副作用？|部分教室采光不足|走廊温度升高|室外噪音增加|「但」后说明采光问题。|建议体现了什么做法？|根据实际条件调整|否定所有遮阳措施|用同一角度安装|按朝向调整，意味着不一刀切。
8|listen|一项调查显示，家附近有公园的人更常运动。但调查对象是自行报名的，而且爱运动的人也可能更愿意选择住在公园附近。研究小组打算在几个新公园开放前后追踪同一批居民，以减少原调查的局限。|现有调查能直接证明什么？|公园距离与运动频率相关|建公园必然让每个人多运动|居民只因租金选房|只能说明相关，不能断言因果。|后续研究有何设计？|比较同一批居民在开放前后|只邀请职业运动员|只调查没有公园的街区|原文强调开放前后及同一批居民。
8|read|团队用“页面停留时间”衡量网上课程是否易懂。试验发现，停留时间短可能意味着理解得快，也可能意味着用户放弃了。团队因此加入课后小测及回访，以区分两种解释。|仅凭停留短，无法区分什么？|理解快还是放弃|页面左栏还是右栏|讲师是否换了设备|同一观测现象有不同解释。|增加小测和回访主要为了什么？|用其他证据解释同一数据|提高停留时长|取消网页课程|目的是结合不同信号，而非单纯延长时间。
9|listen|某机构上线自助服务后，线上办结率提高，报告据此认定服务更公平。不过，未能进入系统的人并未被统计。分析员建议补查线下需求及未完成案例，并用匿名访谈了解不同用户遇到的障碍，再判断服务是否改善。|办结率据以统计的人群缺了哪部分？|未能进入系统的人|完成线上业务的人|所有接受访谈的人|没进入系统的人不在该指标覆盖范围。|分析员的建议主要针对什么？|现有证据不足以判断公平|线上办结率的算术错误|线上办理应全部停止|补查与访谈用于验证指标之外的差异。
9|read|一片古街改造之后商户收入总体上升。但汇总数据掩盖了结构变化：原本服务居民的修理铺陆续退出，高租金商铺更多面向游客。研究者并不否定旅游带来的收益，而是提醒评估时要把便利性和社区功能也算进去。|作者为何提到修理铺退出？|说明总体收入无法反映社区变化|证明游客都不受欢迎|说明修理需求已完全消失|这个例子揭示汇总指标遗漏了结构变化。|作者主张怎样评估？|兼顾收益及居民生活功能|只看租金与利润|只统计游客的人数|末句明确主张把便利性和社区功能纳入评估。`.split('\n').map(line => {const [level,type,text,...rest] = line.split('|');return {level,type,text,questions:[rest.slice(0,5),rest.slice(5,10)]};});
  const production = {
    '3':{write:['用「把」写两句整理书桌的话。','Viết hai câu dùng 把 về việc dọn bàn học.','我把书放在书架上。我把不用的纸扔掉了。'],speak:['用三句话介绍今天的安排。','Nói ba câu về kế hoạch hôm nay.','今天上午我去学校。下午我跟朋友一起吃饭。晚上我打算复习中文。']},
    '4':{write:['用「虽然……但是……」写一段关于旅行的短文。','Viết một đoạn về chuyến đi, dùng 虽然……但是…….','虽然下了雨，但是旅行很顺利。我们先参观了博物馆，下午又尝了当地的小吃。'],speak:['说说你怎样解决过一个小问题。','Kể cách bạn đã giải quyết một vấn đề nhỏ.','我曾经忘了带书。下课后我向同学借了一本，并把重点记了下来。']},
    '5':{write:['写一段话，比较线上学习与课堂学习，各写一个优点。','So sánh học trực tuyến và học trên lớp; nêu một ưu điểm của mỗi cách.','线上学习时间灵活，而课堂学习更方便当面交流。选哪种方式，要看学习目标。'],speak:['谈谈一次改变学习方法的经历。','Kể một lần bạn thay đổi phương pháp học.','以前我只背词，不用它造句。后来我每天写几句，慢慢就能把词用到对话里了。']},
    '6':{write:['写一段建议，说明学校如何鼓励学生多阅读。','Viết một đoạn đề xuất cách nhà trường khuyến khích học sinh đọc sách.','学校可以设置自由阅读时段，并按兴趣推荐书目。比起规定统一的阅读量，这样更容易让学生逐渐养成习惯。'],speak:['介绍一种你认可的时间管理方法，给出理由。','Trình bày một cách quản lý thời gian và nêu lý do.','我先按重要程度分组，再给每项任务设定时限。这样既能抓住重点，也能减少反复切换。']},
    '7':{write:['概述共享书屋对社区的两种价值，并指出一个管理难点。','Tóm tắt hai lợi ích của thư viện cộng đồng và nêu một khó khăn quản lý.','共享书屋让居民更方便借阅，也能促进邻里交流。不过，书籍的归还和维护需要持续管理。'],translate:['将越南语译成中文。','Giải pháp tốt cần phù hợp với điều kiện của từng địa phương.','好的方案要因地制宜。'],speak:['谈谈图书馆延长开放时间的利弊。','Nêu lợi và hại của việc kéo dài giờ mở cửa thư viện.','延时开放能方便上班族，但也会增加人力成本。可以先选用量最大的时段试点。']},
    '8':{write:['讨论人工安排和自动预约如何互补，提出兼顾两者的建议。','Thảo luận cách đặt lịch thủ công và tự động có thể bổ trợ cho nhau.','自动预约便于分流，却可能让不熟悉手机的人遇到困难。保留人工登记，并定期比较两种渠道的等待时间，能兼顾效率和可及性。'],translate:['将越南语译成中文。','Hai phương pháp này không loại trừ nhau mà có thể bổ trợ lẫn nhau.','这两种方法并不互相排斥，反而可以相辅相成。'],speak:['为什么不能只用点击量评价一门课？请提出替代指标。','Vì sao không nên chỉ dựa vào lượt nhấp để đánh giá khóa học?','点击量主要反映兴趣，不直接反映理解程度。可参考小测表现，以及学习者解决实际问题的能力。']},
    '9':{write:['以「一个指标能否代表整体成效」为题，说明局限并提出改进方法。','Bàn về giới hạn của việc dùng một chỉ số để đại diện cho hiệu quả tổng thể.','单项指标便于比较，却可能掩盖不同群体的差异。与其只看总体均值，不如分组分析，再辅以访谈和真实任务的表现。'],translate:['将越南语译成中文，注意语体。','Hiệu quả tăng lên không đồng nghĩa với việc mọi nhóm người đều được hưởng lợi.','效率提高并不意味着所有群体都从中受益。'],speak:['用两个例子说明效率和公平为什么需要分别评估。','Dùng hai ví dụ giải thích vì sao cần đánh giá riêng hiệu quả và công bằng.','线上预约可以缩短平均等待，但可能增加老年人的办理难度。热门课程上线可以扩大覆盖，但偏远地区学生可能缺乏稳定网络。']}
  };
  window.HSK_STUDY={words,contrasts,grammar,passages,production};
})();
