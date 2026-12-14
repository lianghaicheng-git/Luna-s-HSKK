window.HSKK = {
  "levels": {
    "primary": {
      "zh": "初级",
      "vi": "Sơ cấp"
    },
    "intermediate": {
      "zh": "中级",
      "vi": "Trung cấp"
    },
    "advanced": {
      "zh": "高级",
      "vi": "Cao cấp"
    }
  },
  "sections": [
    {
      "level": "primary",
      "type": "repeat",
      "order": 1,
      "title": {
        "zh": "听后重复",
        "vi": "Nghe rồi nhắc lại"
      },
      "desc": {
        "zh": "听一句中文，模仿语音语调复述出来。",
        "vi": "Nghe một câu tiếng Trung rồi bắt chước ngữ điệu nhắc lại."
      },
      "items": [
        {
          "kind": "repeat",
          "zh": "你好，我叫小明。",
          "p": "Nǐ hǎo, wǒ jiào Xiǎomíng.",
          "vi": "Chào bạn, tôi tên là Tiểu Minh.",
          "prompt": {
            "zh": "请用同样的语气重复这句话。",
            "vi": "Hãy nhắc lại câu này với ngữ điệu tương tự."
          }
        },
        {
          "kind": "repeat",
          "zh": "今天天气很好。",
          "p": "Jīntiān tiānqì hěn hǎo.",
          "vi": "Hôm nay thời tiết rất đẹp.",
          "prompt": {
            "zh": "注意「天气」的声调，请重复。",
            "vi": "Chú ý thanh điệu của \"tiānqì\", hãy nhắc lại."
          }
        },
        {
          "kind": "repeat",
          "zh": "我喜欢吃中国菜。",
          "p": "Wǒ xǐhuan chī Zhōngguó cài.",
          "vi": "Tôi thích ăn món Trung Quốc.",
          "prompt": {
            "zh": "请完整、清晰地重复。",
            "vi": "Hãy nhắc lại một cách đầy đủ và rõ ràng."
          }
        },
        {
          "kind": "repeat",
          "zh": "请问，火车站怎么走？",
          "p": "Qǐngwèn, huǒchēzhàn zěnme zǒu?",
          "vi": "Cho hỏi, đi đến ga tàu thế nào?",
          "prompt": {
            "zh": "注意疑问句的上扬语调。",
            "vi": "Chú ý ngữ điệu lên cao của câu hỏi."
          }
        },
        {
          "kind": "repeat",
          "zh": "祝你生日快乐！",
          "p": "Zhù nǐ shēngrì kuàilè!",
          "vi": "Chúc bạn sinh nhật vui vẻ!",
          "prompt": {
            "zh": "用热情、真诚的语气重复。",
            "vi": "Nhắc lại với giọng nhiệt tình, chân thành."
          }
        },
        {
          "kind": "repeat",
          "zh": "我每天早上七点起床。",
          "p": "Wǒ měitiān zǎoshang qī diǎn qǐchuáng.",
          "vi": "Mỗi sáng tôi thức dậy lúc bảy giờ.",
          "prompt": {
            "zh": "注意「起床」的声调，请重复。",
            "vi": "Chú ý thanh điệu của \"qǐchuáng\", hãy nhắc lại."
          }
        },
        {
          "kind": "repeat",
          "zh": "谢谢你的帮助！",
          "p": "Xièxie nǐ de bāngzhù!",
          "vi": "Cảm ơn sự giúp đỡ của bạn!",
          "prompt": {
            "zh": "用真诚感谢的语气重复。",
            "vi": "Nhắc lại với giọng cảm ơn chân thành."
          }
        },
        {
          "kind": "repeat",
          "zh": "我去学校学习汉语。",
          "p": "Wǒ qù xuéxiào xuéxí Hànyǔ.",
          "vi": "Tôi đến trường học tiếng Trung.",
          "prompt": {
            "zh": "注意「学习」的发音，请重复。",
            "vi": "Chú ý phát âm của \"xuéxí\", hãy nhắc lại."
          }
        }
      ]
    },
    {
      "level": "primary",
      "type": "answer",
      "order": 2,
      "title": {
        "zh": "回答问题",
        "vi": "Trả lời câu hỏi"
      },
      "desc": {
        "zh": "听问题，用一句完整的话回答。",
        "vi": "Nghe câu hỏi và trả lời bằng một câu hoàn chỉnh."
      },
      "items": [
        {
          "kind": "answer",
          "zh": "你叫什么名字？",
          "p": "Nǐ jiào shénme míngzi?",
          "vi": "Bạn tên là gì?",
          "ref": {
            "zh": "我叫……",
            "vi": "Tôi tên là..."
          },
          "prompt": {
            "zh": "请用完整句子回答你的名字。",
            "vi": "Hãy trả lời tên của bạn bằng một câu hoàn chỉnh."
          }
        },
        {
          "kind": "answer",
          "zh": "你家有几口人？",
          "p": "Nǐ jiā yǒu jǐ kǒu rén?",
          "vi": "Gia đình bạn có mấy người?",
          "ref": {
            "zh": "我家有……口人。",
            "vi": "Gia đình tôi có ... người."
          },
          "prompt": {
            "zh": "说出你家的人数。",
            "vi": "Nói số người trong gia đình bạn."
          }
        },
        {
          "kind": "answer",
          "zh": "你喜欢吃什么水果？",
          "p": "Nǐ xǐhuan chī shénme shuǐguǒ?",
          "vi": "Bạn thích ăn hoa quả gì?",
          "ref": {
            "zh": "我喜欢吃……",
            "vi": "Tôi thích ăn..."
          },
          "prompt": {
            "zh": "说一种你最喜欢的水果。",
            "vi": "Nói một loại hoa quả bạn thích nhất."
          }
        },
        {
          "kind": "answer",
          "zh": "你每天几点起床？",
          "p": "Nǐ měitiān jǐ diǎn qǐchuáng?",
          "vi": "Mỗi ngày bạn thức dậy lúc mấy giờ?",
          "ref": {
            "zh": "我每天……点起床。",
            "vi": "Mỗi ngày tôi thức dậy lúc ... giờ."
          },
          "prompt": {
            "zh": "说出你的起床时间。",
            "vi": "Nói giờ thức dậy của bạn."
          }
        }
      ]
    },
    {
      "level": "primary",
      "type": "video",
      "order": 3,
      "title": {
        "zh": "视频理解（初级）",
        "vi": "Hiểu video (sơ cấp)"
      },
      "desc": {
        "zh": "看一段带字幕的短视频，根据内容回答问题。",
        "vi": "Xem một video ngắn có phụ đề rồi trả lời câu hỏi theo nội dung."
      },
      "items": [
        {
          "kind": "video",
          "video": "assets/video-greeting.mp4",
          "zh": "你好！早上好！",
          "p": "Nǐ hǎo! Zǎoshang hǎo!",
          "vi": "Chào bạn! Chào buổi sáng!",
          "q": {
            "zh": "视频里的人是怎么打招呼的？",
            "vi": "Người trong video chào hỏi như thế nào?"
          },
          "ref": {
            "zh": "他说「你好，早上好」。",
            "vi": "Anh ấy nói \"Chào bạn, chào buổi sáng\"."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-colors.mp4",
          "zh": "苹果是红色的。香蕉是黄色的。",
          "p": "Píngguǒ shì hóngsè de. Xiāngjiāo shì huángsè de.",
          "vi": "Táo màu đỏ. Chuối màu vàng.",
          "q": {
            "zh": "视频里提到了哪两种水果和颜色？",
            "vi": "Trong video nhắc đến hai loại quả và màu nào?"
          },
          "ref": {
            "zh": "苹果是红色，香蕉是黄色。",
            "vi": "Táo màu đỏ, chuối màu vàng."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-greatwall.mp4",
          "zh": "这是中国的长城。长城又长又高，像一条巨龙盘在山岭上。",
          "p": "Zhè shì Zhōngguó de Chángchéng. Chángchéng yòu cháng yòu gāo, xiàng yì tiáo jùlóng pán zài shānlǐng shang.",
          "vi": "Đây là Vạn Lý Trường Thành của Trung Quốc. Trường Thành vừa dài vừa cao, như một con rồng lớn uốn lượn trên núi.",
          "q": {
            "zh": "视频里看到的是什么？它像什么？",
            "vi": "Trong video bạn thấy gì? Nó giống cái gì?"
          },
          "ref": {
            "zh": "是长城，像一条巨龙。",
            "vi": "Là Vạn Lý Trường Thành, giống một con rồng lớn."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-qianmen.mp4",
          "zh": "这是北京的商业街，很多人在这里逛街、买东西。",
          "p": "Zhè shì Běijīng de shāngyè jiē, hěn duō rén zài zhèlǐ guàng jiē, mǎi dōngxi.",
          "vi": "Đây là phố thương mại ở Bắc Kinh, rất nhiều người đến đây dạo phố, mua sắm.",
          "q": {
            "zh": "视频里的人在做什么？",
            "vi": "Người trong video đang làm gì?"
          },
          "ref": {
            "zh": "人们在逛街、买东西。",
            "vi": "Mọi người đang dạo phố, mua sắm."
          }
        }
      ]
    },
    {
      "level": "intermediate",
      "type": "repeat",
      "order": 1,
      "title": {
        "zh": "听后重复（中级）",
        "vi": "Nghe rồi nhắc lại (trung cấp)"
      },
      "desc": {
        "zh": "听较长、较复杂的句子并复述。",
        "vi": "Nghe những câu dài và phức tạp hơn rồi nhắc lại."
      },
      "items": [
        {
          "kind": "repeat",
          "zh": "虽然今天下雨，但是我还是想去公园散步。",
          "p": "Suīrán jīntiān xià yǔ, dànshì wǒ háishi xiǎng qù gōngyuán sànbù.",
          "vi": "Dù hôm nay trời mưa, nhưng tôi vẫn muốn đi dạo công viên.",
          "prompt": {
            "zh": "注意「虽然……但是……」的转折语气。",
            "vi": "Chú ý ngữ điệu chuyển ý của \"tuy... nhưng...\"."
          }
        },
        {
          "kind": "repeat",
          "zh": "这个菜看起来不错，味道怎么样？",
          "p": "Zhège cài kàn qǐlai búcuò, wèidào zěnme yàng?",
          "vi": "Món này nhìn ngon đấy, vị thế nào?",
          "prompt": {
            "zh": "用自然、询问的语气重复。",
            "vi": "Nhắc lại với giọng hỏi tự nhiên."
          }
        },
        {
          "kind": "repeat",
          "zh": "他不但会唱歌，而且会弹钢琴。",
          "p": "Tā búdàn huì chànggē, érqiě huì tán gāngqín.",
          "vi": "Anh ấy không chỉ biết hát mà còn biết chơi piano.",
          "prompt": {
            "zh": "突出「不但……而且……」的递进。",
            "vi": "Nhấn mạnh sự tăng tiến của \"không chỉ... mà còn...\"."
          }
        },
        {
          "kind": "repeat",
          "zh": "请问，去市中心应该坐几路车？",
          "p": "Qǐngwèn, qù shìzhōngxīn yīnggāi zuò jǐ lù chē?",
          "vi": "Cho hỏi, đi trung tâm thành phố nên bắt xe số mấy?",
          "prompt": {
            "zh": "把问路的重音放在「几路车」。",
            "vi": "Nhấn trọng âm vào \"xe số mấy\"."
          }
        },
        {
          "kind": "repeat",
          "zh": "我觉得学习汉语很有意思，也很实用。",
          "p": "Wǒ juéde xuéxí Hànyǔ hěn yǒu yìsi, yě hěn shíyòng.",
          "vi": "Tôi thấy học tiếng Trung rất thú vị, cũng rất thiết thực.",
          "prompt": {
            "zh": "读出「觉得」的肯定语气。",
            "vi": "Đọc với giọng khẳng định của \"juéde\"."
          }
        },
        {
          "kind": "repeat",
          "zh": "如果有时间，我想去中国旅行。",
          "p": "Rúguǒ yǒu shíjiān, wǒ xiǎng qù Zhōngguó lǚxíng.",
          "vi": "Nếu có thời gian, tôi muốn đi du lịch Trung Quốc.",
          "prompt": {
            "zh": "注意「如果……就……」的假设语气。",
            "vi": "Chú ý ngữ điệu giả định của \"nếu... thì...\"."
          }
        },
        {
          "kind": "repeat",
          "zh": "这本书我已经看了两遍了，非常喜欢。",
          "p": "Zhè běn shū wǒ yǐjīng kàn le liǎng biàn le, fēicháng xǐhuan.",
          "vi": "Cuốn sách này tôi đã đọc hai lần, rất thích.",
          "prompt": {
            "zh": "突出「已经……了」的完成语气。",
            "vi": "Nhấn mạnh ý hoàn thành của \"đã... rồi\"."
          }
        }
      ]
    },
    {
      "level": "intermediate",
      "type": "describe",
      "order": 2,
      "title": {
        "zh": "看图说话",
        "vi": "Nhìn tranh nói"
      },
      "desc": {
        "zh": "根据图片描述，说出画面里的人和事。",
        "vi": "Quan sát tranh và mô tả người cùng sự việc trong tranh."
      },
      "items": [
        {
          "kind": "describe",
          "img": "assets/describe-park.png",
          "zh": "公园里，一个男孩在放风筝。",
          "p": "Gōngyuán li, yí gè nánhái zài fàng fēngzheng.",
          "vi": "Trong công viên, một cậu bé đang thả diều.",
          "prompt": {
            "zh": "请描述这幅图：谁？在哪儿？做什么？",
            "vi": "Hãy mô tả bức tranh: ai? ở đâu? đang làm gì?"
          },
          "tip": {
            "zh": "提示：公园、男孩、风筝、草地",
            "vi": "Gợi ý: công viên, cậu bé, con diều, bãi cỏ"
          }
        },
        {
          "kind": "describe",
          "img": "assets/describe-family.png",
          "zh": "一家人围坐在一起吃晚饭。",
          "p": "Yì jiā rén wéi zuò zài yìqǐ chī wǎnfàn.",
          "vi": "Cả gia đình quây quần ăn bữa tối.",
          "prompt": {
            "zh": "请描述这幅图：几个人？在做什么？",
            "vi": "Hãy mô tả: mấy người? đang làm gì?"
          },
          "tip": {
            "zh": "提示：家庭、餐桌、晚饭、聊天",
            "vi": "Gợi ý: gia đình, bàn ăn, bữa tối, trò chuyện"
          }
        }
      ]
    },
    {
      "level": "intermediate",
      "type": "video",
      "order": 3,
      "title": {
        "zh": "视频理解（中级）",
        "vi": "Hiểu video (trung cấp)"
      },
      "desc": {
        "zh": "看带字幕的对话视频，理解大意后回答。",
        "vi": "Xem video hội thoại có phụ đề, nắm ý chính rồi trả lời."
      },
      "items": [
        {
          "kind": "video",
          "video": "assets/video-restaurant.mp4",
          "zh": "服务员：您好，请问几位？客人：两位。服务员：这边请。",
          "p": "Fúwùyuán: Nín hǎo, qǐngwèn jǐ wèi? Kèrén: Liǎng wèi. Fúwùyuán: Zhèbiān qǐng.",
          "vi": "Phục vụ: Chào quý khách, cho hỏi mấy người? Khách: Hai người. Phục vụ: Mời đi lối này.",
          "q": {
            "zh": "客人和服务员一共说了什么？",
            "vi": "Khách và nhân viên phục vụ đã nói gì?"
          },
          "ref": {
            "zh": "服务员问几位，客人说两位，然后请客人入座。",
            "vi": "Phục vụ hỏi mấy người, khách nói hai người, rồi mời khách vào chỗ ngồi."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-weather.mp4",
          "zh": "今天天气晴朗，气温二十度，适合去郊游。",
          "p": "Jīntiān tiānqì qínglǎng, qìwēn èrshí dù, shìhé qù jiāoyóu.",
          "vi": "Hôm nay trời nắng đẹp, nhiệt độ 20 độ, thích hợp đi dã ngoại.",
          "q": {
            "zh": "视频里建议今天适合做什么？",
            "vi": "Video gợi ý hôm nay thích hợp làm gì?"
          },
          "ref": {
            "zh": "适合去郊游。",
            "vi": "Thích hợp đi dã ngoại."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-shanghai.mp4",
          "zh": "这是上海的城市风光。高楼大厦非常多，到了晚上灯光闪烁，非常漂亮。",
          "p": "Zhè shì Shànghǎi de chéngshì fēngguāng. Gāolóu dàshà fēicháng duō, dào le wǎnshang dēngguāng shǎnshuò, fēicháng piàoliang.",
          "vi": "Đây là cảnh quan thành phố Thượng Hải. Nhà cao tầng rất nhiều, đến tối đèn sáng lung linh, rất đẹp.",
          "q": {
            "zh": "请描述视频里的城市，并说说它的特点。",
            "vi": "Hãy mô tả thành phố trong video và nêu đặc điểm của nó."
          },
          "ref": {
            "zh": "上海高楼多，夜景很漂亮。",
            "vi": "Thượng Hải nhiều nhà cao tầng, cảnh đêm rất đẹp."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-beijing.mp4",
          "zh": "这是北京的商务区。很多公司在这里办公，每天都有很多上班族来来往往。",
          "p": "Zhè shì Běijīng de shāngwù qū. Hěn duō gōngsī zài zhèlǐ bàngōng, měitiān dōu yǒu hěn duō shàngbānzú láilái wǎngwǎng.",
          "vi": "Đây là khu thương mại ở Bắc Kinh. Nhiều công ty đặt văn phòng tại đây, mỗi ngày có rất nhiều người đi làm qua lại.",
          "q": {
            "zh": "视频里是什么地方？这里有什么特点？",
            "vi": "Trong video là nơi nào? Nơi này có đặc điểm gì?"
          },
          "ref": {
            "zh": "是北京商务区，有很多公司、很多上班族。",
            "vi": "Là khu thương mại Bắc Kinh, nhiều công ty, nhiều người đi làm."
          }
        }
      ]
    },
    {
      "level": "advanced",
      "type": "read",
      "order": 1,
      "title": {
        "zh": "朗读短文",
        "vi": "Đọc đoạn văn"
      },
      "desc": {
        "zh": "流利、有感情地朗读一段短文。",
        "vi": "Đọc lưu loát, có cảm xúc một đoạn văn."
      },
      "items": [
        {
          "kind": "read",
          "zh": "生活就像一面镜子。你对它微笑，它也会对你微笑。所以，无论遇到什么困难，都要保持乐观的心态。",
          "p": "Shēnghuó jiù xiàng yí miàn jìngzi. Nǐ duì tā wēixiào, tā yě huì duì nǐ wēixiào. Suǒyǐ, wúlùn yùdào shénme kùnnan, dōu yào bǎochí lèguān de xīntài.",
          "vi": "Cuộc sống giống như một tấm gương. Bạn mỉm cười với nó, nó cũng sẽ mỉm cười với bạn. Vì vậy, dù gặp khó khăn gì, hãy luôn giữ thái độ lạc quan.",
          "prompt": {
            "zh": "朗读时注意停顿和节奏，语速平稳。",
            "vi": "Chú ý ngắt nghỉ và nhịp điệu, tốc độ đều."
          }
        },
        {
          "kind": "read",
          "zh": "朋友是人生中宝贵的财富。真正的朋友，会在你难过的时候陪伴你，在你成功的时候为你高兴。",
          "p": "Péngyou shì rénshēng zhōng bǎoguì de cáifù. Zhēnzhèng de péngyou, huì zài nǐ nánguò de shíhou péibàn nǐ, zài nǐ chénggōng de shíhou wèi nǐ gāoxìng.",
          "vi": "Bạn bè là tài sản quý giá trong đời. Người bạn thật sự sẽ ở bên bạn lúc buồn, vui cùng bạn lúc thành công.",
          "prompt": {
            "zh": "读出对友谊的珍视之情。",
            "vi": "Đọc với sự trân trọng tình bạn."
          }
        }
      ]
    },
    {
      "level": "advanced",
      "type": "answer",
      "order": 2,
      "title": {
        "zh": "观点表达",
        "vi": "Trình bày quan điểm"
      },
      "desc": {
        "zh": "针对话题，用两三句话表达自己的观点。",
        "vi": "Nêu quan điểm của mình về chủ đề bằng hai ba câu."
      },
      "items": [
        {
          "kind": "answer",
          "zh": "你认为手机对生活有哪些影响？",
          "p": "Nǐ rènwéi shǒujī duì shēnghuó yǒu nǎxiē yǐngxiǎng?",
          "vi": "Bạn nghĩ điện thoại có những ảnh hưởng gì đến cuộc sống?",
          "ref": {
            "zh": "手机让沟通更方便，但也可能让人沉迷。",
            "vi": "Điện thoại giúp liên lạc thuận tiện hơn, nhưng cũng có thể khiến người ta nghiện."
          },
          "prompt": {
            "zh": "请说出至少一个优点和一个缺点。",
            "vi": "Hãy nêu ít nhất một ưu điểm và một nhược điểm."
          }
        },
        {
          "kind": "answer",
          "zh": "为什么学习外语很重要？",
          "p": "Wèishénme xuéxí wàiyǔ hěn zhòngyào?",
          "vi": "Vì sao học ngoại ngữ rất quan trọng?",
          "ref": {
            "zh": "学习外语可以了解不同文化，也有更多机会。",
            "vi": "Học ngoại ngữ giúp hiểu văn hóa khác và có nhiều cơ hội hơn."
          },
          "prompt": {
            "zh": "请说出至少两个理由。",
            "vi": "Hãy nêu ít nhất hai lý do."
          }
        }
      ]
    },
    {
      "level": "advanced",
      "type": "video",
      "order": 3,
      "title": {
        "zh": "视频理解（高级）",
        "vi": "Hiểu video (cao cấp)"
      },
      "desc": {
        "zh": "看内容较深的视频，总结并表达看法。",
        "vi": "Xem video có nội dung sâu hơn, tóm tắt và nêu cảm nghĩ."
      },
      "items": [
        {
          "kind": "video",
          "video": "assets/video-silkroad.mp4",
          "zh": "丝绸之路连接了东方和西方，不仅运送丝绸，也传播了文明。",
          "p": "Sīchóu zhī lù liánjiē le dōngfāng hé xīfāng, bùjǐn yùnsòng sīchóu, yě chuánbō le wénmíng.",
          "vi": "Con đường tơ lụa nối Đông và Tây, không chỉ chở tơ lụa mà còn truyền bá văn minh.",
          "q": {
            "zh": "请用自己的话总结视频内容，并说说你的看法。",
            "vi": "Hãy tóm tắt nội dung video bằng lời của bạn và nêu cảm nghĩ."
          },
          "ref": {
            "zh": "丝绸之路是东西方交流的桥梁。",
            "vi": "Con đường tơ lụa là cầu nối giao lưu Đông Tây."
          }
        },
        {
          "kind": "video",
          "video": "assets/video-forbiddencity.mp4",
          "zh": "这是北京的故宫，也叫紫禁城。它是中国古代的皇宫，已经有六百多年的历史，现在是世界上最大的古代宫殿建筑群。",
          "p": "Zhè shì Běijīng de Gùgōng, yě jiào Zǐjìnchéng. Tā shì Zhōngguó gǔdài de huánggōng, yǐjīng yǒu liùbǎi duō nián de lìshǐ, xiànzài shì shìjiè shang zuì dà de gǔdài gōngdiàn jiànzhù qún.",
          "vi": "Đây là Cố Cung ở Bắc Kinh, còn gọi là Tử Cấm Thành. Đó là cung điện cổ của Trung Quốc, đã có hơn sáu trăm năm lịch sử, nay là quần thể cung điện cổ lớn nhất thế giới.",
          "q": {
            "zh": "请介绍故宫，并说说你对古代建筑的理解。",
            "vi": "Hãy giới thiệu Cố Cung và nêu hiểu biết của bạn về kiến trúc cổ."
          },
          "ref": {
            "zh": "故宫是古代皇宫，有六百多年历史，是世界最大古代宫殿群。",
            "vi": "Cố Cung là cung điện cổ, hơn 600 năm lịch sử, quần thể cung điện cổ lớn nhất thế giới."
          }
        }
      ]
    }
  ]
};
